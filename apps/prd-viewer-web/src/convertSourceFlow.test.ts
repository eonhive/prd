/**
 * @vitest-environment jsdom
 * Company: EonHive Inc. | Title: Convert Source Journey Tests
 * Purpose: Exercise source selection, real conversion, review and Viewer opening in a simulated DOM.
 * Author: Stan Nesi | Created: 2026-12-07 | Updated: 2026-12-07
 * Notes: Vibe coded with Codex. Worker transport and Blob URLs are test doubles, not browser acceptance.
 */
import { Blob as NodeBlob, Buffer, File as NodeFile } from "node:buffer";
import { webcrypto } from "node:crypto";
import { readFileSync } from "node:fs";
import { act, createElement, useState } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { convertInBrowser, type BrowserConvertOptions } from "@eonhive/prd-converter/browser";
import { readPrdArchive } from "@eonhive/prd-validator/container";
import { validatePackageFiles } from "@eonhive/prd-validator";
import { ConvertWeb } from "./ConvertWeb.js";
import * as jobs from "./convertJob.js";
import type { ConversionWorker, WebConversion } from "./convertJob.js";
import { openViewerPackage } from "./viewerPackageVerification.js";
import { convertWorkerRequest } from "./convertWorkerRequest.js";

let host: HTMLDivElement;
let root: Root;
let current: WebConversion | null;
let urls: Map<string, NodeBlob>;
let preview: ReturnType<typeof vi.fn>;
let jobsFinished: Promise<WebConversion>[];

function convertingWorker(): ConversionWorker {
  const worker: ConversionWorker = {
    onmessage: null, onerror: null, onmessageerror: null,
    terminate() {},
    postMessage(message) {
      void convertWorkerRequest(message as BrowserConvertOptions).then(
        response => worker.onmessage?.({ data: response } as MessageEvent),
        error => worker.onmessage?.({ data: { error: error.message } } as MessageEvent)
      );
    }
  };
  return worker;
}

beforeEach(async () => {
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  current = null;
  preview = vi.fn();
  urls = new Map();
  jobsFinished = [];
  let sequence = 0;
  const createUrl = vi.fn((blob: unknown) => {
    if (!(blob instanceof NodeBlob)) throw new Error("Expected a downloadable Blob.");
    const url = `blob:source-flow-${++sequence}`;
    urls.set(url, blob);
    return url;
  });
  class TestURL extends URL {
    static createObjectURL = createUrl;
    static revokeObjectURL(url: string): void { urls.delete(url); }
  }
  vi.stubGlobal("URL", TestURL);
  vi.stubGlobal("Blob", NodeBlob);
  vi.stubGlobal("crypto", webcrypto);
  // jsdom and Node's encoder use different typed-array realms. Browsers use one realm.
  const NativeEncoder = TextEncoder;
  vi.stubGlobal("TextEncoder", class extends NativeEncoder {
    encode(input?: string): Uint8Array<ArrayBuffer> {
      return new Uint8Array(super.encode(input));
    }
  });
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const start = jobs.startConversionJob;
  vi.spyOn(jobs, "startConversionJob").mockImplementation((source, images, settings) => {
    const job = start(source, images, settings, convertingWorker);
    jobsFinished.push(job.promise);
    return job;
  });
  // Review uses the same real lifecycle and converter, with only worker transport replaced.
  const review = jobs.startComicReviewJob;
  vi.spyOn(jobs, "startComicReviewJob").mockImplementation((completed, draft) => {
    const job = review(completed, draft, convertingWorker);
    jobsFinished.push(job.promise);
    return job;
  });
  function Flow() {
    const [completed, setCompleted] = useState<WebConversion | null>(null);
    return createElement(ConvertWeb, {
      completed, onPreview: preview,
      onComplete(next) { current = next; setCompleted(next); }
    });
  }
  await act(async () => root.render(createElement(Flow)));
});

afterEach(async () => {
  await act(async () => root.unmount());
  expect(urls.size).toBe(0);
  host.remove();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function element<T extends HTMLElement>(selector: string): T {
  const found = host.querySelector<T>(selector);
  if (!found) throw new Error(`Missing journey control: ${selector}`);
  return found;
}

function button(name: string): HTMLButtonElement {
  const found = [...host.querySelectorAll("button")].find(item => item.textContent?.trim().startsWith(name));
  if (!found) throw new Error(`Missing journey button: ${name}`);
  return found;
}

async function choose(label: string, files: NodeFile[]): Promise<void> {
  const input = element<HTMLInputElement>(`input[aria-label='${label}']`);
  Object.defineProperty(input, "files", { configurable: true, value: files });
  await act(async () => input.dispatchEvent(new Event("change", { bubbles: true })));
  expect(input.value).toBe("");
}

async function click(target: HTMLElement): Promise<void> {
  await act(async () => target.click());
}

async function fill(target: HTMLInputElement | HTMLTextAreaElement, value: string): Promise<void> {
  const prototype = target instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  await act(async () => {
    Object.getOwnPropertyDescriptor(prototype, "value")!.set!.call(target, value);
    target.dispatchEvent(new Event("input", { bubbles: true }));
  });
}

async function run(name: string): Promise<WebConversion> {
  const before = jobsFinished.length;
  await act(async () => {
    button(name).click();
    expect(jobsFinished).toHaveLength(before + 1);
    await jobsFinished.at(-1);
  });
  if (!current) throw new Error("Conversion did not produce a completed result.");
  return current;
}

async function downloadedResult(): Promise<WebConversion> {
  const result = current!;
  const archiveUrl = element<HTMLAnchorElement>("a[download='converted.prd']").href;
  const archive = new Uint8Array(await urls.get(archiveUrl)!.arrayBuffer());
  expect(Buffer.from(archive).equals(Buffer.from(result.result.archive))).toBe(true);
  const files = readPrdArchive(archive);
  expect(Object.keys(files)).toContain("manifest.json");
  const validation = validatePackageFiles(files);
  expect(validation.errors).toEqual([]);
  expect(validation.valid).toBe(true);
  const { opened } = await openViewerPackage(files);
  expect(opened?.supportState).toBe("fully-supported");
  expect(opened?.comicDocument ?? opened?.entryDocument).toEqual(result.result.document);
  const reportUrl = element<HTMLAnchorElement>("a[download='conversion-quality.json']").href;
  expect(JSON.parse(await urls.get(reportUrl)!.text())).toEqual(result.result.report);
  await click(button("Preview in Viewer"));
  expect(preview).toHaveBeenLastCalledWith(result);
  return result;
}

function comicSource(): NodeFile {
  return new NodeFile([readFileSync("examples/conversion-cbz/sample-comic.cbz")], "sample-comic.cbz");
}

describe("selected source to converted artifact", () => {
  it("converts selected DOCX with embedded images, split source preview and persistent warnings", async () => {
    await choose("Supporting images", [new NodeFile(["unused"], "unused.png")]);
    await choose("Source document", [new NodeFile([readFileSync("examples/conversion-docx/source.docx")], "source.docx")]);
    expect(host.querySelector("input[aria-label='Supporting images']")).toBeNull();
    expect(host.textContent).toContain("Word DOCX document");
    expect(host.textContent).toContain("Embedded images come from this Word file");
    await click(element("input[type='checkbox']"));
    const output = await run("Convert to PRD");
    expect(output.result.report.sourceFormat).toBe("docx");
    expect(output.result.report.sourcePreserved).toBe(false);
    expect(host.textContent).toContain("Extracted Word source text");
    expect(element("pre").textContent).toBe(output.sourcePreview);
    expect(element(".structured-document-title").textContent).toBe(output.result.document.title);
    expect(element<HTMLImageElement>(".structured-document img").src).toMatch(/^blob:/);
    await click(button("Assets"));
    expect(element(".convert-diagnostics").closest("[hidden]")).toBeNull();
    expect(host.textContent).toContain("docx-subset");
    await downloadedResult();
  });

  it("recovers from malformed DOCX and keeps PDF outside browser selection", async () => {
    await choose("Source document", [new NodeFile(["not a Word archive"], "source.docx")]);
    await act(async () => {
      button("Convert to PRD").click();
      await expect(jobsFinished.at(-1)).rejects.toThrow();
    });
    expect(host.querySelector("a[download]")).toBeNull();
    expect(element("[role='alert']").textContent).toBeTruthy();
    await choose("Source document", [new NodeFile([readFileSync("examples/conversion-docx/source.docx")], "source.docx")]);
    await run("Convert to PRD");
    await downloadedResult();
    await choose("Source document", [new NodeFile(["PDF"], "source.pdf")]);
    expect(element("[role='alert']").textContent).toContain("PDF and other formats currently use the CLI");
    expect(button("Convert to PRD").disabled).toBe(true);
  });

  it("converts selected HTML and its image, honors options and hands the exact archive to Viewer", async () => {
    await choose("Source document", [new NodeFile([
      '<h1>Selected article</h1><p>Readable text.</p><img src="flow.png" alt="Flow"><script>unsafe()</script>'
    ], "article.html")]);
    await choose("Supporting images", [new NodeFile([readFileSync("examples/conversion-html/flow.png")], "flow.png")]);
    await fill(element("input[type='text']"), "Reviewed article");
    await click(element("input[type='checkbox']"));
    const output = await run("Convert to PRD");
    expect(output.result.document.title).toBe("Reviewed article");
    expect(output.result.report.sourceFormat).toBe("html");
    expect(output.result.report.sourcePreserved).toBe(false);
    expect(output.result.report.resourceMap).toHaveLength(1);
    expect(JSON.stringify(output.result.document)).not.toContain("unsafe()");
    expect(output.sourcePreview).toContain("<script>");
    await downloadedResult();
  });

  it("clears separate images for CBZ and re-applies order and descriptions without retaining source in downloads", async () => {
    await choose("Supporting images", [new NodeFile(["unused"], "unused.png")]);
    const source = comicSource();
    await choose("Source document", [source]);
    expect(host.querySelector("input[aria-label='Supporting images']")).toBeNull();
    const order = element<HTMLSelectElement>("select");
    expect(order.value).toBe("auto");
    const sequence = host.querySelectorAll("select")[1]!;
    await act(async () => {
      sequence.value = "reverse";
      sequence.dispatchEvent(new Event("change", { bubbles: true }));
    });
    await click(element("input[type='checkbox']"));
    const original = await run("Convert to PRD");
    expect(original.result.report.sourcePreserved).toBe(false);
    expect(original.sourceFile).toBe(source);
    expect(original.result.report.warnings.some(issue => issue.code === "comic-page-order-reversed")).toBe(true);
    const originalBytes = new Uint8Array(original.result.archive);
    await fill(element("textarea"), "A reader follows the final illustrated scene.");
    await click(element(".convert-page-list li button[aria-label$='later']"));
    const reviewed = await run("Apply review");
    expect(reviewed.result.document).not.toEqual(original.result.document);
    const reviewedBytes = new Uint8Array(reviewed.result.archive);
    await click(element(".convert-page-list li button[aria-label$='later']"));
    const repeated = await run("Apply review");
    expect(repeated.sourceFile).toBe(source);
    expect(repeated.result.report.sourcePreserved).toBe(false);
    expect(readPrdArchive(repeated.result.archive)["attachments/source.cbz"]).toBeUndefined();
    expect(JSON.stringify(repeated.result.document)).toContain("A reader follows the final illustrated scene.");
    expect(Buffer.from(original.result.archive).equals(Buffer.from(originalBytes))).toBe(true);
    expect(Buffer.from(reviewed.result.archive).equals(Buffer.from(reviewedBytes))).toBe(true);
    await downloadedResult();
  });

  it("recovers from malformed CBZ without publishing a successful artifact", async () => {
    await choose("Source document", [new NodeFile(["not a ZIP archive"], "broken.cbz")]);
    await act(async () => {
      button("Convert to PRD").click();
      await expect(jobsFinished.at(-1)).rejects.toThrow();
    });
    expect(element("[role='alert']").textContent).toBeTruthy();
    expect(current).toBeNull();
    expect(host.querySelector("a[download]")).toBeNull();
    expect(button("Convert to PRD").disabled).toBe(false);
    await choose("Source document", [comicSource()]);
    await run("Convert to PRD");
    expect(host.querySelector("[role='alert']")).toBeNull();
    await downloadedResult();
  });

  it("cancels a pending source read and retries the same selected Markdown file", async () => {
    const source = new NodeFile(["# Retry\n\nRetained source."], "retry.md");
    const read = source.arrayBuffer.bind(source);
    let finishRead!: (bytes: ArrayBuffer) => void;
    vi.spyOn(source, "arrayBuffer").mockImplementationOnce(() => new Promise(resolve => { finishRead = resolve; }));
    await choose("Source document", [source]);
    await click(button("Convert to PRD"));
    expect(button("Converting…").disabled).toBe(true);
    const rejected = expect(jobsFinished.at(-1)).rejects.toThrow("canceled");
    await click(button("Cancel conversion"));
    await rejected;
    expect(host.textContent).toContain("retry.md");
    expect(current).toBeNull();
    expect(host.querySelector("a[download]")).toBeNull();
    await act(async () => finishRead(await read()));
    await run("Convert to PRD");
    expect(host.querySelector("[role='alert']")).toBeNull();
    await downloadedResult();
  });
});
