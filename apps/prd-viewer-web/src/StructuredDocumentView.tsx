/**
 * Company: EonHive Inc. | Title: Shared Structured Document View
 * Purpose: Reuse the reference Viewer renderer in reading and conversion review.
 * Author: Stan Nesi | Created: 2026-12-07 | Updated: 2026-12-07
 * Notes: Vibe coded with Codex. Renderer behavior is preserved from App.tsx.
 */
import type { ReactNode } from "react";
import { getProfileDisplayLabel, type PrdGeneralDocumentNode, type PrdGeneralDocumentRoot, type PrdGeneralDocumentSectionNode } from "@eonhive/prd-types";
import type { AssetUrlMap } from "./viewerAssetUrls.js";
import { getViewerContentLinkHref, getViewerContentTargetId } from "./viewerDocumentTargets.js";

export function hasInlineSectionChildren(
  node: PrdGeneralDocumentSectionNode
): node is PrdGeneralDocumentSectionNode & {
  children: PrdGeneralDocumentNode[];
} {
  return "children" in node && Array.isArray(node.children);
}

function getStructuredLinkAnchorProps(href: string, documentId: string): {
  href: string;
  target?: "_blank";
  rel?: "noreferrer";
} {
  if (href.startsWith("http://") || href.startsWith("https://")) {
    return {
      href,
      target: "_blank",
      rel: "noreferrer"
    };
  }

  return { href: getViewerContentLinkHref(href, documentId) };
}

function getTableAlignClass(align?: "left" | "center" | "right"): string {
  return `structured-table-align-${align ?? "left"}`;
}

function formatChartValue(value: number): string {
  return Number.isInteger(value) ? value.toString() : value.toFixed(2);
}

function renderHeading(
  level: number,
  text: string,
  key: string,
  id?: string
): ReactNode {
  switch (Math.min(Math.max(level, 1), 6)) {
    case 1:
      return (
        <h1 key={key} id={id} className="structured-heading structured-heading-1">
          {text}
        </h1>
      );
    case 2:
      return (
        <h2 key={key} id={id} className="structured-heading structured-heading-2">
          {text}
        </h2>
      );
    case 3:
      return (
        <h3 key={key} id={id} className="structured-heading structured-heading-3">
          {text}
        </h3>
      );
    case 4:
      return (
        <h4 key={key} id={id} className="structured-heading structured-heading-4">
          {text}
        </h4>
      );
    case 5:
      return (
        <h5 key={key} id={id} className="structured-heading structured-heading-5">
          {text}
        </h5>
      );
    default:
      return (
        <h6 key={key} id={id} className="structured-heading structured-heading-6">
          {text}
        </h6>
      );
  }
}

export function renderGeneralDocumentNode(
  node: PrdGeneralDocumentNode,
  assetUrls: AssetUrlMap,
  key: string,
  documentId: string
): ReactNode {
  const targetId = node.id ? getViewerContentTargetId("node", node.id) : undefined;
  switch (node.type) {
    case "section":
      return (
        <section key={key} id={targetId} className="structured-section">
          <h2 className="structured-section-title">{node.title}</h2>
          <div className="structured-section-body">
            {hasInlineSectionChildren(node)
              ? node.children.map((child, index) =>
                  renderGeneralDocumentNode(child, assetUrls, `${key}-${index}`, documentId)
                )
              : null}
          </div>
        </section>
      );

    case "heading":
      return renderHeading(node.level, node.text, key, targetId);

    case "paragraph":
      return (
        <p key={key} id={targetId} className="structured-paragraph">
          {node.text}
        </p>
      );

    case "list":
      return node.style === "ordered" ? (
        <ol key={key} id={targetId} className="structured-list">
          {node.items.map((item, index) => (
            <li key={`${key}-${index}`}>{item}</li>
          ))}
        </ol>
      ) : (
        <ul key={key} id={targetId} className="structured-list">
          {node.items.map((item, index) => (
            <li key={`${key}-${index}`}>{item}</li>
          ))}
        </ul>
      );

    case "links":
      return node.style === "list" ? (
        <ul key={key} id={targetId} className="structured-links structured-links-list">
          {node.items.map((item, index) => (
            <li key={`${key}-${index}`}>
              <a
                className="structured-link"
                {...getStructuredLinkAnchorProps(item.href, documentId)}
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <p key={key} id={targetId} className="structured-links structured-links-inline">
          {node.items.map((item, index) => (
            <a
              key={`${key}-${index}`}
              className="structured-link"
              {...getStructuredLinkAnchorProps(item.href, documentId)}
            >
              {item.label}
            </a>
          ))}
        </p>
      );

    case "table":
      return (
        <div key={key} id={targetId} className="structured-table-wrap">
          <table className="structured-table">
            {node.caption && <caption>{node.caption}</caption>}
            <thead>
              <tr>
                {node.columns.map((column) => (
                  <th
                    key={`${key}-${column.id}`}
                    className={getTableAlignClass(column.align)}
                    scope="col"
                  >
                    {column.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {node.rows.map((row, rowIndex) => (
                <tr key={`${key}-row-${rowIndex}`}>
                  {node.columns.map((column) => (
                    <td
                      key={`${key}-row-${rowIndex}-${column.id}`}
                      className={getTableAlignClass(column.align)}
                    >
                      {row[column.id] ?? ""}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );

    case "chart": {
      const maxValue =
        Math.max(0, ...node.series.flatMap((series) => series.values)) || 1;

      return (
        <figure key={key} id={targetId} className="structured-chart">
          {(node.title || node.caption) && (
            <figcaption className="structured-chart-header">
              {node.title && <strong>{node.title}</strong>}
              {node.caption && <span>{node.caption}</span>}
            </figcaption>
          )}

          <div className="structured-chart-legend" aria-label="Chart series">
            {node.series.map((series, seriesIndex) => (
              <span key={`${key}-legend-${seriesIndex}`} className="structured-chart-legend-item">
                <span className="structured-chart-swatch" data-series={seriesIndex} />
                {series.name}
              </span>
            ))}
          </div>

          <div className="structured-chart-body">
            {node.categories.map((category, categoryIndex) => (
              <div key={`${key}-category-${categoryIndex}`} className="structured-chart-row">
                <div className="structured-chart-category">{category}</div>
                <div className="structured-chart-bars">
                  {node.series.map((series, seriesIndex) => {
                    const value = series.values[categoryIndex] ?? 0;
                    const width = `${(value / maxValue) * 100}%`;

                    return (
                      <div
                        key={`${key}-series-${seriesIndex}-value-${categoryIndex}`}
                        className="structured-chart-bar-group"
                      >
                        <div className="structured-chart-bar-track">
                          <span
                            className="structured-chart-bar"
                            data-series={seriesIndex}
                            style={{ width }}
                          />
                        </div>
                        <span className="structured-chart-value">
                          {formatChartValue(value)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </figure>
      );
    }

    case "media": {
      const src = assetUrls[node.asset];
      const posterUrl = node.poster ? assetUrls[node.poster] : undefined;

      return (
        <figure key={key} id={targetId} className="structured-media">
          {src ? (
            node.mediaType === "audio" ? (
              <audio className="structured-media-player" controls preload="metadata" src={src} />
            ) : (
              <video
                className="structured-media-player structured-media-video"
                controls
                preload="metadata"
                src={src}
                poster={posterUrl}
              />
            )
          ) : (
            <div className="structured-missing-asset">
              Missing declared asset: <code>{node.asset}</code>
            </div>
          )}
          {node.caption && <figcaption>{node.caption}</figcaption>}
        </figure>
      );
    }

    case "image": {
      const src = assetUrls[node.asset];
      return (
        <figure key={key} id={targetId} className="structured-figure">
          {src ? (
            <img src={src} alt={node.alt} />
          ) : (
            <div className="structured-missing-asset">
              Missing declared asset: <code>{node.asset}</code>
            </div>
          )}
          {node.caption && <figcaption>{node.caption}</figcaption>}
        </figure>
      );
    }

    case "quote":
      return (
        <blockquote key={key} id={targetId} className="structured-quote">
          <p>{node.text}</p>
          {node.attribution && <footer>{node.attribution}</footer>}
        </blockquote>
      );
  }
}

export function StructuredDocumentView({
  document,
  assetUrls
}: {
  document: PrdGeneralDocumentRoot;
  assetUrls: AssetUrlMap;
}) {
  return (
    <article id={getViewerContentTargetId("document", document.id)} className="structured-document" lang={document.lang}>
      <header className="structured-document-header">
        <p className="structured-kicker">Structured {getProfileDisplayLabel(document.profile)}</p>
        <h1 className="structured-document-title">{document.title}</h1>
        {document.subtitle && (
          <p className="structured-document-subtitle">{document.subtitle}</p>
        )}
        {document.summary && (
          <p className="structured-document-summary">{document.summary}</p>
        )}
      </header>

      <div className="structured-document-body">
        {document.children.map((node, index) =>
          renderGeneralDocumentNode(node, assetUrls, `root-${index}`, document.id)
        )}
      </div>
    </article>
  );
}
