/**
 * @vitest-environment jsdom
 * Company: EonHive Inc. | Title: Conversion Comparison Tests
 * Purpose: Verify exact-package rendering, inert source, responsive controls and asset ownership.
 * Author: Stan Nesi | Created: 2026-12-07 | Updated: 2026-12-07
 * Notes: Vibe coded with Codex. Simulated DOM tests do not establish browser visual acceptance.
 */
import { Blob as NodeBlob, Buffer } from "node:buffer";
import { readFileSync } from "node:fs";
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readPrdArchive } from "@eonhive/prd-validator/container";
import type { PrdGeneralDocumentRoot } from "@eonhive/prd-types";
import { ConvertReview } from "./ConvertReview.js";
import type { WebConversion } from "./convertJob.js";
import * as opening from "./viewerPackageVerification.js";
import { previewDocxSource } from "@eonhive/prd-converter/browser";

let host: HTMLDivElement;
let root: Root;
let urls: Map<string, NodeBlob>;
let revoked: ReturnType<typeof vi.fn>;
let narrow: boolean;
let resize: (() => void) | undefined;
let removeMediaListener: ReturnType<typeof vi.fn>;

beforeEach(() => {
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  urls = new Map();
  narrow = false;
  resize = undefined;
  removeMediaListener = vi.fn();
  let sequence = 0;
  const createUrl = vi.fn((blob: unknown) => {
    if (!(blob instanceof NodeBlob)) throw new Error("Expected a local Blob.");
    const url = `blob:comparison-${++sequence}`;
    urls.set(url, blob);
    return url;
  });
  revoked = vi.fn((url: string) => urls.delete(url));
  class TestURL extends URL {
    static createObjectURL = createUrl;
    static revokeObjectURL = revoked;
  }
  vi.stubGlobal("URL", TestURL);
  vi.stubGlobal("Blob", NodeBlob);
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal("matchMedia", () => ({
    get matches() { return narrow; },
    addEventListener(_name: string, callback: () => void) { resize = callback; },
    removeEventListener: removeMediaListener,
  }));
});

afterEach(async () => {
  await act(async () => root.unmount());
  expect(urls.size).toBe(0);
  host.remove();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function completed(format: "html" | "markdown" = "html"): WebConversion {
  const directory = format === "html" ? "examples/conversion-web/html" : "examples/conversion-web";
  const archive = new Uint8Array(readFileSync(`${directory}/converted.prd`));
  const files = readPrdArchive(archive);
  return {
    result: {
      archive,
      document: JSON.parse(new TextDecoder().decode(files["content/root.json"])),
      report: JSON.parse(new TextDecoder().decode(files["attachments/conversion-quality.json"])),
    },
    sourceName: `source.${format === "html" ? "html" : "md"}`,
    sourcePreview: readFileSync(format === "html" ? "examples/conversion-html/source.html" : "examples/conversion-markdown/source.md", "utf8"),
    previewTruncated: false,
  };
}

async function render(value: WebConversion | null, onPreview = vi.fn()): Promise<void> {
  await act(async () => root.render(createElement(ConvertReview, {
    completed: value, busy: false, onPreview,
  })));
}

function element<T extends HTMLElement>(selector: string): T {
  const found = host.querySelector<T>(selector);
  if (!found) throw new Error(`Missing comparison element: ${selector}`);
  return found;
}

function button(name: string): HTMLButtonElement {
  const found = [...host.querySelectorAll("button")].find(item => item.textContent?.trim() === name);
  if (!found) throw new Error(`Missing comparison action: ${name}`);
  return found;
}

async function click(target: HTMLElement): Promise<void> {
  await act(async () => target.click());
}

describe("source and generated PRD comparison", () => {
  it.each([false, true])("shows clearly labelled Word source text, the packaged result and warnings, narrow %s", async mobile => {
    narrow = mobile;
    const archive = new Uint8Array(readFileSync("examples/conversion-docx/converted.prd"));
    const files = readPrdArchive(archive);
    const source = await previewDocxSource({ source: { name: "source.docx", bytes: new Uint8Array(readFileSync("examples/conversion-docx/source.docx")) } });
    const value: WebConversion = {
      result: { archive, document: JSON.parse(new TextDecoder().decode(files["content/root.json"])),
        report: JSON.parse(new TextDecoder().decode(files["attachments/conversion-quality.json"])) },
      sourceName: "source.docx", sourcePreview: source.text, previewTruncated: source.truncated,
    };
    await render(value);
    if (mobile) await click(button("Source"));
    expect(host.textContent).toContain("Extracted Word source text");
    expect(host.textContent).toContain("Word page layout is not shown");
    expect(element("pre").textContent).toBe(source.text);
    expect(element(".convert-diagnostics").closest("[hidden]")).toBeNull();
    expect(host.textContent).toContain("docx-subset");
    if (mobile) await click(button("PRD preview"));
    expect(element(".structured-document-title").textContent).toBe(value.result.document.title);
    expect(element<HTMLImageElement>(".structured-document img").src).toMatch(/^blob:/);
  });

  it.each(["html", "markdown"] as const)("renders %s from the exact archive with local images and complete report downloads", async format => {
    const value = completed(format);
    const archiveBefore = Buffer.from(value.result.archive);
    const preview = vi.fn();
    await render(value, preview);
    const article = element(".convert-comparison .structured-document");
    expect(article.querySelector("h1")?.textContent).toBe(value.result.document.title);
    expect(element("pre").textContent).toBe(value.sourcePreview);
    const image = element<HTMLImageElement>(".convert-comparison img");
    const expected = readPrdArchive(value.result.archive)["assets/images/import-image-1.png"]!;
    expect(Buffer.from(await urls.get(image.src)!.arrayBuffer()).equals(Buffer.from(expected))).toBe(true);
    const download = element<HTMLAnchorElement>("a[download='converted.prd']");
    expect(Buffer.from(await urls.get(download.href)!.arrayBuffer()).equals(archiveBefore)).toBe(true);
    const report = element<HTMLAnchorElement>("a[download='conversion-quality.json']");
    expect(JSON.parse(await urls.get(report.href)!.text())).toEqual(value.result.report);
    await click(button("Preview in Viewer"));
    expect(preview).toHaveBeenCalledWith(value);
    expect(Buffer.from(value.result.archive).equals(archiveBefore)).toBe(true);
  });

  it("uses packaged content instead of trusting a different document prop", async () => {
    const value = completed();
    value.result.document = { ...value.result.document, title: "Unpackaged title" };
    await render(value);
    expect(element(".structured-document-title").textContent).not.toBe("Unpackaged title");
  });

  it("shows source as inert text and bounds the excerpt without changing the converted package", async () => {
    const value = completed();
    const source = '<script>window.UNSAFE = true</script><img src="https://unsafe.invalid/track">';
    value.sourcePreview = source + "x".repeat(70 * 1024);
    await render(value);
    expect(element("pre").textContent).toBe(value.sourcePreview.slice(0, 64 * 1024));
    expect(host.querySelector("pre script, pre img, iframe")).toBeNull();
    expect(host.textContent).toContain("The full source was converted");
    expect(element<HTMLImageElement>(".structured-document img").src).toMatch(/^blob:/);
  });

  it("keeps warnings visible across the narrow-screen toggle and Assets review", async () => {
    narrow = true;
    const value = completed();
    await render(value);
    const archiveUrl = element<HTMLAnchorElement>("a[download='converted.prd']").href;
    const imageUrl = element<HTMLImageElement>(".structured-document img").src;
    const urlCount = urls.size;
    const panes = host.querySelectorAll<HTMLElement>(".convert-comparison-pane");
    expect(panes[0]?.hidden).toBe(true);
    expect(panes[1]?.hidden).toBe(false);
    expect(button("PRD preview").getAttribute("aria-pressed")).toBe("true");
    await click(button("Source"));
    expect(panes[0]?.hidden).toBe(false);
    expect(panes[1]?.hidden).toBe(true);
    expect(button("Source").getAttribute("aria-controls")).toBe(panes[0]?.id);
    await click(button("Assets"));
    expect(element(".convert-diagnostics").closest("[hidden]")).toBeNull();
    expect(element(".convert-diagnostics").textContent).toContain(value.result.report.warnings[0]!.code);
    await click(button("PRD preview"));
    expect(panes[1]?.hidden).toBe(false);
    narrow = false;
    await act(async () => resize?.());
    expect(panes[0]?.hidden).toBe(false);
    expect(panes[1]?.hidden).toBe(false);
    expect(element(".convert-comparison-toggle").hidden).toBe(true);
    expect(element<HTMLAnchorElement>("a[download='converted.prd']").href).toBe(archiveUrl);
    expect(element<HTMLImageElement>(".structured-document img").src).toBe(imageUrl);
    expect(urls.size).toBe(urlCount);
  });

  it("preserves internal link targets from the existing renderer", async () => {
    await render(completed());
    const links = [...host.querySelectorAll<HTMLAnchorElement>(".structured-document a[href^='#']")];
    expect(links.length).toBeGreaterThan(0);
    for (const link of links) {
      expect(link.getAttribute("href")).toMatch(/^#prd-content-/);
      expect(host.querySelector(`[id='${link.hash.slice(1)}']`)).not.toBeNull();
    }
  });

  it("resets the mobile pane and replaces asset URLs when the completed archive changes", async () => {
    narrow = true;
    await render(completed());
    const oldImage = element<HTMLImageElement>(".structured-document img").src;
    await click(button("Source"));
    await render(completed("markdown"));
    expect(button("PRD preview").getAttribute("aria-pressed")).toBe("true");
    expect(revoked).toHaveBeenCalledWith(oldImage);
    expect(element<HTMLImageElement>(".structured-document img").src).not.toBe(oldImage);
  });

  it("hides the old document while a replacement archive is opening", async () => {
    await render(completed());
    const oldImage = element<HTMLImageElement>(".structured-document img").src;
    const originalOpen = opening.openViewerPackage;
    let finish!: (value: Awaited<ReturnType<typeof originalOpen>>) => void;
    vi.spyOn(opening, "openViewerPackage").mockImplementationOnce(() => new Promise(resolve => { finish = resolve; }));
    const next = completed("markdown");
    await render(next);
    expect(host.querySelector(".structured-document")).toBeNull();
    expect(element(".convert-comparison-result").getAttribute("aria-busy")).toBe("true");
    expect(revoked).toHaveBeenCalledWith(oldImage);
    const replacement = await originalOpen(readPrdArchive(next.result.archive));
    await act(async () => finish(replacement));
    expect(element(".structured-document-title").textContent).toBe(next.result.document.title);
  });

  it("clears the preview and releases URLs and media listeners when the result is removed", async () => {
    await render(completed());
    expect(urls.size).toBeGreaterThan(2);
    await render(null);
    expect(host.querySelector(".convert-comparison")).toBeNull();
    expect(urls.size).toBe(0);
    expect(removeMediaListener).toHaveBeenCalledOnce();
  });

  it("reports an unreadable archive without rendering stale or unvalidated content", async () => {
    await render(completed());
    const value = completed("markdown");
    value.result.archive = new Uint8Array([1, 2, 3]);
    await render(value);
    expect(element("[role='alert']").textContent).toContain("Preview unavailable");
    expect(host.querySelector(".structured-document")).toBeNull();
  });

  it("ignores a late opening result after replacement without allocating obsolete asset URLs", async () => {
    const originalOpen = opening.openViewerPackage;
    let finish!: (value: Awaited<ReturnType<typeof originalOpen>>) => void;
    vi.spyOn(opening, "openViewerPackage").mockImplementationOnce(() => new Promise(resolve => { finish = resolve; }));
    const first = completed();
    await render(first);
    expect(element(".convert-comparison-result").getAttribute("aria-busy")).toBe("true");
    const next = completed("markdown");
    await render(next);
    const currentImage = element<HTMLImageElement>(".structured-document img").src;
    const count = urls.size;
    const late = await originalOpen(readPrdArchive(first.result.archive));
    await act(async () => finish(late));
    expect(element(".structured-document-title").textContent).toBe((next.result.document as PrdGeneralDocumentRoot).title);
    expect(element<HTMLImageElement>(".structured-document img").src).toBe(currentImage);
    expect(urls.size).toBe(count);
  });

  it("keeps CBZ on its existing review path without mounting a text comparison", async () => {
    const value = completed();
    value.result.report = { ...value.result.report, sourceFormat: "cbz" };
    await render(value);
    expect(host.querySelector(".convert-comparison")).toBeNull();
    expect(button("Original source")).toBeTruthy();
  });
});
