import { forwardRef, useMemo, useRef } from "react";
import type { HTMLAttributes } from "react";
import { Preview as PreviewEngine } from "../../../system/dist/esm/components/preview/preview.js";
import type { PreviewController } from "../../../system/dist/esm/components/preview/preview.js";
import type { ElementController } from "../../../system/dist/esm/internal/component.js";
import { CodeBlock } from "./code-block.js";
import { cx, useUiComponent } from "./internal.js";
export type { PreviewController };

export type PreviewProps = Omit<HTMLAttributes<HTMLElement>, "className"> & {
  /** Full HTML document rendered inside the isolated frame. */
  srcDoc: string;
  /** Code shown under the preview, highlighted by CodeBlock. */
  code?: string;
  /** Full stylesheet text injected into the frame document. The host app supplies it, for example the published ui-library.css loaded as raw text by its bundler. */
  stylesheet?: string;
  codeLanguage?: string;
  title?: string;
  height?: number;
  className?: string;
};

/**
 * Isolated example frame that fills its container and mirrors
 * the host theme. Width and theme are owned by the container and
 * the app shell, not by the preview.
 * Pass the library stylesheet text through `stylesheet` so the
 * frame document renders with the design system. The ref exposes
 * the engine controller.
 */
export const Preview = forwardRef<ElementController<PreviewController, HTMLElement>, PreviewProps>(
  function Preview(
    { srcDoc, code, codeLanguage = "html", title = "Preview", height, stylesheet, className, ...rest },
    ref,
  ) {
    const hostRef = useRef<HTMLElement | null>(null);

    useUiComponent(hostRef, PreviewEngine, { controllerRef: ref ?? undefined });

    const documentHtml = useMemo(
      () =>
        `<!doctype html><html lang="en"><head><meta charset="utf-8"><style>${stylesheet ?? ""}html,body{margin:0;background:transparent}body{display:grid;place-items:center;min-height:100dvh;padding:var(--spacing-4)}</style></head><body>${srcDoc}</body></html>`,
      [srcDoc, stylesheet],
    );

    return (
      <figure ref={hostRef} className={cx("preview", className)} {...rest}>
        <div className="preview-stage">
          <iframe
            className="preview-frame"
            title={title}
            srcDoc={documentHtml}
            style={height !== undefined ? { height } : undefined}
          />
        </div>
        {code ? (
          <details className="preview-code">
            <summary className="preview-code-toggle">
              Code
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
            </summary>
            <div className="preview-code-body">
              <CodeBlock code={code} language={codeLanguage} header={false} copy={false} />
            </div>
          </details>
        ) : null}
      </figure>
    );
  },
);
