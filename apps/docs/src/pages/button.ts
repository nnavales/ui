import { API, apiSection } from "../api-section.ts";
import { previewFigure } from "../preview.ts";
import type { PageResult } from "./types.ts";

const checkSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg>`;
const copySvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>`;

export const BUTTON_FEATURED_EXAMPLES = [
  {
    title: "With icon",
    path: "examples/button/with-icon",
    code: `<button type="button" class="btn">
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="2" aria-hidden="true">
    <path d="M20 6 9 17l-5-5" />
  </svg>
  Save changes
</button>`,
    bodyHtml: `<button type="button" class="btn">${checkSvg}<span>Save changes</span></button>`,
  },
  {
    title: "Block",
    path: "examples/button/block",
    code: `<button type="button" class="btn btn-block">Continue</button>`,
    bodyHtml: `<div class="preview-demo-block"><button type="button" class="btn btn-block">Continue</button></div>`,
  },
] as const;

export const buttonPage = (): PageResult => ({
  toc: [
    { id: "overview", label: "Overview" },
    { id: "examples", label: "Examples" },
    { id: "api", label: "API" },
  ],
  html: `
<header class="stack">
  <p class="caption">Controls</p>
  <div class="cluster">
    <h1 class="heading-1">Button</h1>
    <span class="badge">Stable</span>
    <span class="badge">v${API.version}</span>
  </div>
  <p class="body">Triggers an action. Five variants, three sizes, always keyboard accessible.</p>
  <div class="cluster">
    <code class="code-inline">class="btn"</code>
    <button type="button" class="btn btn-ghost btn-icon" data-copy="class=&quot;btn&quot;" aria-label="Copy class">${copySvg}</button>
  </div>
</header>

<section class="stack" id="overview">
  <h2 class="heading-2">Overview</h2>
  <figure class="preview">
    <div class="preview-stage">
      <div id="generic-overview" class="stack container"><span class="caption">Loading example...</span></div>
    </div>
  </figure>
</section>

<section class="stack" id="examples">
  <h2 class="heading-2">Examples</h2>
  <p class="detail">Every variant and prop value in the active framework.</p>
  <div id="generic-example-preview" class="stack stack-lg"><span class="caption">Loading example...</span></div>
</section>

<section class="stack">
  ${apiSection("Button")}
</section>
`,
});

export { previewFigure };
