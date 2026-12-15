import uiCss from "../../../system/dist/ui-library.css?raw";
import interUrl from "../../../system/dist/fonts/InterVariable.woff2?url";
import interItalicUrl from "../../../system/dist/fonts/InterVariable-Italic.woff2?url";
import monoUrl from "../../../system/dist/fonts/IoskeleyMono-Regular.woff2?url";

// The stylesheet references ./fonts/* relative to system/dist. Inside
// an iframe srcDoc those URLs would resolve against the host page, so
// point them at the bundled font assets instead.
const previewCss = uiCss
  .replaceAll("./fonts/InterVariable-Italic.woff2", interItalicUrl)
  .replaceAll("./fonts/InterVariable.woff2", interUrl)
  .replaceAll("./fonts/IoskeleyMono-Regular.woff2", monoUrl);

export const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

const escapeAttr = (value: string): string => escapeHtml(value).replace(/"/g, "&quot;");

export const codeBlockMarkup = (code: string, language = "html"): string => `
<div class="code-block">
  <pre class="code-block-content"><code class="language-${language}">${escapeHtml(code)}</code></pre>
</div>`;

export const previewDocument = (bodyHtml: string): string =>
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><style>${previewCss}html,body{margin:0;background:transparent}body{display:grid;place-items:center;min-height:100dvh;padding:var(--spacing-4)}</style></head><body>${bodyHtml}</body></html>`;

/** Preview figure markup built only from library classes. */
export const previewFigure = ({
  code,
  bodyHtml,
  language = "html",
}: {
  code: string;
  bodyHtml: string;
  language?: string;
}): string => `
<figure class="preview">
  <div class="preview-stage">
    <iframe class="preview-frame" title="Preview" srcdoc="${escapeAttr(previewDocument(bodyHtml))}"></iframe>
  </div>
  <details class="preview-code">
    <summary class="preview-code-toggle">Code<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></summary>
    <div class="preview-code-body">
      ${codeBlockMarkup(code, language)}
    </div>
  </details>
</figure>`;
