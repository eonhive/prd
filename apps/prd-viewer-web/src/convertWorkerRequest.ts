/**
 * Company: EonHive Inc. | Title: Convert Worker Request
 * Purpose: Complete canonical conversion and the bounded Word source excerpt before publishing a result.
 * Author: Stan Nesi | Created: 2026-12-07 | Updated: 2026-12-07
 * Notes: Vibe coded with Codex. Shared with integration tests; worker transport stays separate.
 */
import { convertInBrowser, previewDocxSource, type BrowserConvertOptions } from "@eonhive/prd-converter/browser";

export async function convertWorkerRequest(request: BrowserConvertOptions) {
  const result = await convertInBrowser(request);
  if (result.report.sourceFormat !== "docx") return { result };
  const source = await previewDocxSource(request);
  return { result, sourcePreview: source.text, previewTruncated: source.truncated };
}
