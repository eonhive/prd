/**
 * Company: EonHive Inc. | Title: Viewer Asset URLs
 * Purpose: Share declared-asset Blob URL creation with conversion preview.
 * Author: Stan Nesi | Created: 2026-12-07 | Updated: 2026-12-07
 * Notes: Vibe coded with Codex. The caller owns URL cleanup.
 */
import type { PrdAssetDeclaration } from "@eonhive/prd-types";
import type { PrdFileMap } from "@eonhive/prd-validator";
import { createAssetBlob } from "./assetBlob.js";

export type AssetUrlMap = Record<string, string>;

export function guessMimeType(path: string): string {
  if (path.endsWith(".css")) return "text/css";
  if (path.endsWith(".svg")) return "image/svg+xml";
  if (path.endsWith(".png")) return "image/png";
  if (path.endsWith(".jpg") || path.endsWith(".jpeg")) return "image/jpeg";
  if (path.endsWith(".webp")) return "image/webp";
  if (path.endsWith(".txt")) return "text/plain";
  if (path.endsWith(".pdf")) return "application/pdf";
  if (path.endsWith(".wav")) return "audio/wav";
  if (path.endsWith(".mp3")) return "audio/mpeg";
  if (path.endsWith(".ogg")) return "audio/ogg";
  if (path.endsWith(".mp4")) return "video/mp4";
  if (path.endsWith(".webm")) return "video/webm";
  if (path.endsWith(".html") || path.endsWith(".htm")) return "text/html";
  return "application/octet-stream";
}

export function createObjectUrl(
  file: Uint8Array,
  mimeType: string,
  objectUrls: string[]
): string {
  const url = URL.createObjectURL(
    createAssetBlob(file, mimeType)
  );
  objectUrls.push(url);
  return url;
}

export function createAssetUrlMap(
  assets: PrdAssetDeclaration[] | undefined,
  files: PrdFileMap,
  objectUrls: string[]
): AssetUrlMap {
  const assetUrls: AssetUrlMap = {};

  if (!Array.isArray(assets)) {
    return assetUrls;
  }

  for (const asset of assets) {
    const file = files[asset.href];
    if (!file) {
      continue;
    }

    const url = createObjectUrl(
      file,
      asset.type ?? guessMimeType(asset.href),
      objectUrls
    );

    if (asset.id) {
      assetUrls[asset.id] = url;
    }

    assetUrls[asset.href] = url;
  }

  return assetUrls;
}
