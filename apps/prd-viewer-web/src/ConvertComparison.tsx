/**
 * Company: EonHive Inc. | Title: Conversion Source and PRD Preview
 * Purpose: Compare inert source text with the exact generated package using the shared Viewer.
 * Author: Stan Nesi | Created: 2026-12-07 | Updated: 2026-12-07
 * Notes: Vibe coded with Codex. Preview state and asset URLs remain local to this session.
 */
import { useEffect, useId, useState } from "react";
import type { PrdGeneralDocumentRoot } from "@eonhive/prd-types";
import { validatePackageFiles } from "@eonhive/prd-validator";
import { readPrdArchive } from "@eonhive/prd-validator/container";
import type { WebConversion } from "./convertJob.js";
import { openViewerPackage } from "./viewerPackageVerification.js";
import { createAssetUrlMap, type AssetUrlMap } from "./viewerAssetUrls.js";
import { StructuredDocumentView } from "./StructuredDocumentView.js";

const NARROW_PREVIEW = "(max-width: 700px)";
const MAX_SOURCE_PREVIEW = 64 * 1024;

type PreviewState = {
  archive: Uint8Array;
} & ({ document: PrdGeneralDocumentRoot; assetUrls: AssetUrlMap } | { error: string });

function useNarrowPreview(): boolean {
  const [narrow, setNarrow] = useState(() =>
    typeof window !== "undefined" && typeof window.matchMedia === "function"
      ? window.matchMedia(NARROW_PREVIEW).matches
      : false
  );
  useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const media = window.matchMedia(NARROW_PREVIEW);
    const update = () => setNarrow(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  return narrow;
}

export function ConvertComparison({ completed }: { completed: WebConversion }) {
  const id = useId();
  const narrow = useNarrowPreview();
  const [pane, setPane] = useState<"source" | "prd">("prd");
  const [prepared, setPrepared] = useState<PreviewState>();
  const archive = completed.result.archive;
  const preview = prepared?.archive === archive ? prepared : undefined;
  const source = completed.sourcePreview.slice(0, MAX_SOURCE_PREVIEW);
  const truncated = completed.previewTruncated || source.length < completed.sourcePreview.length;
  const wordSource = completed.result.report.sourceFormat === "docx";

  useEffect(() => {
    let active = true;
    const objectUrls: string[] = [];
    const releaseUrls = () => {
      for (const url of objectUrls.splice(0)) URL.revokeObjectURL(url);
    };
    void (async () => {
      try {
        const files = readPrdArchive(archive);
        if (!validatePackageFiles(files).valid) throw new Error("The generated archive did not pass package validation.");
        const { opened } = await openViewerPackage(files);
        if (!active) return;
        if (opened?.supportState !== "fully-supported" || !opened.entryDocument) {
          throw new Error("The generated package has no supported structured document preview.");
        }
        const assetUrls = createAssetUrlMap(opened.manifest.assets, files, objectUrls);
        setPrepared({ archive, document: opened.entryDocument, assetUrls });
      } catch (error) {
        releaseUrls();
        if (active) setPrepared({ archive, error: error instanceof Error ? error.message : "The package preview could not be opened." });
      }
    })();
    return () => {
      active = false;
      releaseUrls();
    };
  }, [archive]);

  // A different completed archive starts on its result pane; source text never changes the package.
  useEffect(() => setPane("prd"), [archive]);

  return (
    <section className="convert-comparison" aria-labelledby={`${id}-title`}>
      <h3 id={`${id}-title`}>Compare source and PRD</h3>
      <p className="convert-hint">Review the source text beside the responsive result. Check the warnings below before sharing.</p>
      <div className="convert-comparison-toggle" role="group" aria-label="Preview pane" hidden={!narrow}>
        {(["source", "prd"] as const).map(value => (
          <button key={value} type="button" aria-pressed={pane === value}
            aria-controls={`${id}-${value}`} onClick={() => setPane(value)}>
            {value === "source" ? "Source" : "PRD preview"}
          </button>
        ))}
      </div>
      <div className="convert-comparison-grid">
        <section id={`${id}-source`} className="convert-comparison-pane" hidden={narrow && pane !== "source"}
          aria-labelledby={`${id}-source-title`}>
          <header>
            <h4 id={`${id}-source-title`}>{wordSource ? "Extracted Word source text" : `Original ${completed.result.report.sourceFormat === "html" ? "HTML" : "Markdown"} source`}</h4>
            <p>{completed.sourceName} · {wordSource ? "Supported body text only. Word page layout is not shown; check warnings for omissions." : "Text only; markup and scripts are not executed."}</p>
            {truncated && <p>Showing the first 64 Ki characters. The full {wordSource ? "supported Word body" : "source"} was converted.</p>}
          </header>
          <pre className="convert-comparison-source" tabIndex={0} aria-label="Original source text">{source}</pre>
        </section>
        <section id={`${id}-prd`} className="convert-comparison-pane" hidden={narrow && pane !== "prd"}
          aria-labelledby={`${id}-prd-title`}>
          <header>
            <h4 id={`${id}-prd-title`}>Converted PRD</h4>
            <p>Rendered from the current downloadable package.</p>
          </header>
          <div className="convert-comparison-result" tabIndex={0} aria-label="Converted PRD preview" aria-busy={!preview}>
            {!preview ? <p role="status">Opening the generated PRD…</p>
              : "error" in preview ? <p className="convert-error" role="alert">Preview unavailable: {preview.error}</p>
              : <StructuredDocumentView document={preview.document} assetUrls={preview.assetUrls} />}
          </div>
        </section>
      </div>
    </section>
  );
}
