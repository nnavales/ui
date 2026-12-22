import { useId, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { CodeBlock, cx } from "@nnavales/ui/react";
import type { ApiEntry } from "./api-data.ts";

/** Labeled example cell, mirroring the `cell()` helper in the vanilla stories. */
export function Cell({
  label,
  style,
  children,
}: {
  label: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  return (
    <div className="stack" style={{ gap: "var(--spacing-2)", ...style }}>
      <span className="caption">{label}</span>
      {children}
    </div>
  );
}

function ApiTable({ api }: { api: ApiEntry }) {
  const cellStyle: CSSProperties = {
    padding: "var(--spacing-2)",
    borderBlockEnd: "1px solid var(--border)",
    whiteSpace: "nowrap",
  };
  return (
    <div className="stack" style={{ gap: "var(--spacing-3)" }}>
      <p className="detail story-api-heading">API Reference</p>
      <h3 style={{ margin: 0 }}>{api.title}</h3>
      {api.description ? <p style={{ margin: 0 }}>{api.description}</p> : null}
      {api.code ? <CodeBlock code={api.code} language="tsx" header={false} copy={false} /> : null}
      <div style={{ overflow: "auto" }}>
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            fontSize: "var(--text-xs)",
          }}
        >
          <thead>
            <tr>
              <th style={{ ...cellStyle, textAlign: "left" }}>Prop</th>
              <th style={{ ...cellStyle, textAlign: "left" }}>Type</th>
              <th style={{ ...cellStyle, textAlign: "left" }}>Default</th>
            </tr>
          </thead>
          <tbody>
            {api.rows.map((row, index) => (
              <tr key={index}>
                <td style={cellStyle}>
                  <code>{row.prop}</code>
                </td>
                <td style={cellStyle}>
                  <code>{row.type}</code>
                </td>
                <td style={cellStyle}>{row.defaultValue}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/**
 * One story card, mirroring ports/web: header with the export name,
 * an API toggle that reveals the story table, and the body.
 */
export function Story({
  name = "Overview",
  wide = false,
  api,
  children,
}: {
  name?: string;
  wide?: boolean;
  api?: ApiEntry;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const panelId = useId().replace(/[^A-Za-z0-9_-]/g, "");
  const hasApi = api !== undefined && api.rows.length > 0;

  return (
    <article className={cx("story", wide && "story-wide")}>
      <header className="story-header">
        <h4 className="caption story-title">{name}</h4>
        {hasApi ? (
          <button
            type="button"
            className="story-api-toggle"
            aria-expanded={open}
            aria-controls={panelId}
            onClick={() => setOpen((value) => !value)}
          >
            <svg
              className="story-api-icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="m9 18-6-6 6-6" />
              <path d="m15 6 6 6-6 6" />
            </svg>
            <span>API</span>
            <svg
              className="story-api-chevron"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>
        ) : null}
      </header>
      {hasApi ? (
        <div className="story-api-panel" id={panelId} hidden={!open}>
          <ApiTable api={api} />
        </div>
      ) : null}
      <div className="story-body">{children}</div>
    </article>
  );
}
