/**
 * Company: EonHive Inc. | Title: Browser DOCX Conversion Tests
 * Purpose: Verify Node parity, safe Word source excerpts and bounded hostile inputs without host APIs.
 * Author: Stan Nesi | Created: 2026-12-07 | Updated: 2026-12-07
 * Notes: Vibe coded with Codex.
 */
import { Buffer as NodeBuffer } from "node:buffer";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { zipSync } from "fflate";
import { afterEach, describe, expect, it, vi } from "vitest";
import { readPrdArchive } from "@eonhive/prd-validator/container";
import { validatePackageFiles } from "@eonhive/prd-validator";
import { convertInBrowser, convertMarkdownInBrowser, previewDocxSource } from "./browser.js";
import { convertDocument } from "./index.js";

const sourcePath = resolve("examples/conversion-docx/source.docx");
const original = new Uint8Array(readFileSync(sourcePath));
const source = () => ({ name: "source.docx", bytes: new Uint8Array(original) });
const text = (value: string) => new TextEncoder().encode(value);
const decode = (value: Uint8Array) => new TextDecoder().decode(value);
function edited(change: (files: Record<string, Uint8Array>) => void) {
  const files = readPrdArchive(original);
  change(files);
  return { name: "source.docx", bytes: zipSync(files) };
}
afterEach(() => vi.unstubAllGlobals());

describe("browser Word conversion", () => {
  it.each(["zip", "prd"] as const)("matches Node logical files and reports in %s transport", async container => {
    const result = await convertInBrowser({ source: source(), container });
    const node = await convertDocument({ sourcePath, container });
    expect(result.document).toEqual(node.document);
    expect(result.report).toEqual(node.report);
    const files = readPrdArchive(result.archive);
    const expected = readPrdArchive(node.archive);
    expect(Object.keys(files).sort()).toEqual(Object.keys(expected).sort());
    for (const path of Object.keys(expected)) expect(NodeBuffer.from(files[path]!).equals(NodeBuffer.from(expected[path]!)), path).toBe(true);
    expect(validatePackageFiles(files).valid).toBe(true);
    expect(result.report).toMatchObject({ sourceFormat: "docx", profile: "general-document", nodeCount: 12, resourceCount: 1 });
  });

  it("converts and extracts source text without source network retrieval", async () => {
    const selected = source();
    const fetch = vi.fn(() => { throw new Error("Unexpected source fetch"); });
    vi.stubGlobal("fetch", fetch);
    const result = await convertInBrowser({ source: selected, preserveSource: false, title: "Word in browser", id: "urn:test:browser-word" });
    expect(result.document.title).toBe("Word in browser");
    expect(result.report.sourcePreserved).toBe(false);
    expect(readPrdArchive(result.archive)["attachments/source.docx"]).toBeUndefined();
    const preview = await previewDocxSource({ source: selected });
    expect(preview.text.length).toBeGreaterThan(100);
    expect(preview.text).not.toContain("<w:");
    expect(preview.truncated).toBe(false);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("bounds the source excerpt while converting the complete supported text", async () => {
    const body = "word ".repeat(15000).trim();
    const selected = edited(files => {
      files["word/document.xml"] = text(decode(files["word/document.xml"]!).replace(/<w:body>[\s\S]*<\/w:body>/u, `<w:body><w:p><w:r><w:t>${body}</w:t></w:r></w:p></w:body>`));
    });
    const preview = await previewDocxSource({ source: selected });
    expect(preview).toEqual({ text: body.slice(0, 64 * 1024), truncated: true });
    const result = await convertInBrowser({ source: selected });
    expect(JSON.stringify(result.document)).toContain(body);
  });

  it("uses the existing visible-text rules for hidden runs and revisions", async () => {
    const selected = edited(files => {
      files["word/document.xml"] = text(decode(files["word/document.xml"]!).replace(/<w:body>[\s\S]*<\/w:body>/u,
        '<w:body><w:p><w:r><w:t>Visible</w:t></w:r><w:r><w:rPr><w:vanish/></w:rPr><w:t>Hidden</w:t></w:r><w:del><w:r><w:delText>Deleted</w:delText></w:r></w:del></w:p></w:body>'));
    });
    expect((await previewDocxSource({ source: selected })).text).toBe("Visible");
    const result = await convertInBrowser({ source: selected });
    expect(result.report.warnings.some(value => value.code === "docx-hidden-run")).toBe(true);
    expect(result.report.warnings.some(value => value.code === "docx-revisions")).toBe(true);
  });

  it("snapshots source bytes before asynchronous parser loading", async () => {
    const selected = source();
    const pending = previewDocxSource({ source: selected });
    selected.bytes.fill(0);
    expect((await pending).text.length).toBeGreaterThan(100);
  });

  it("rejects supporting images, legacy Word and PDF while retaining the Markdown-only boundary", async () => {
    await expect(convertInBrowser({ source: source(), resources: [{ name: "extra.png", bytes: new Uint8Array() }] })).rejects.toThrow("do not select supporting images");
    await expect(convertMarkdownInBrowser({ source: source() })).rejects.toThrow();
    await expect(convertInBrowser({ source: { name: "legacy.doc", bytes: original } })).rejects.toThrow();
    await expect(convertInBrowser({ source: { name: "source.pdf", bytes: new Uint8Array(readFileSync("examples/conversion-pdf/source.pdf")) } })).rejects.toThrow();
  });

  it.each(["missing", "traversal", "macro", "dtd", "xml-base"])("rejects unsafe Word input: %s", async kind => {
    const selected = edited(files => {
      if (kind === "missing") delete files["_rels/.rels"];
      if (kind === "traversal") files["../escape.xml"] = text("unsafe");
      if (kind === "macro") files["word/vbaProject.bin"] = text("unsupported");
      if (kind === "dtd") files["word/document.xml"] = text(decode(files["word/document.xml"]!).replace("<w:document", '<!DOCTYPE document [<!ENTITY unsafe "value">]><w:document'));
      if (kind === "xml-base") files["word/document.xml"] = text(decode(files["word/document.xml"]!).replace("<w:document", '<w:document xml:base="https://unsafe.invalid/"'));
    });
    await expect(convertInBrowser({ source: selected })).rejects.toThrow();
    await expect(previewDocxSource({ source: selected })).rejects.toThrow();
  });

  it("enforces source names, archive/XML budgets and browser limit ceilings for conversion and preview", async () => {
    for (const limits of [{ maxInputBytes: 1 }, { maxResourceBytes: 1 }, { maxTotalResourceBytes: 1 }, { maxResources: 1 }, { maxNodes: 1 }, { maxInputBytes: 5 * 1024 * 1024 }]) {
      await expect(convertInBrowser({ source: source(), limits })).rejects.toThrow();
      await expect(previewDocxSource({ source: source(), limits })).rejects.toThrow();
    }
    await expect(previewDocxSource({ source: { ...source(), name: "../source.docx" } })).rejects.toThrow("plain filename");
    await expect(previewDocxSource({ source: { name: "source.docx", bytes: text("not a Word archive") } })).rejects.toThrow();
  });
});
