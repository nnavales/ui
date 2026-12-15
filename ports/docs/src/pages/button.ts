import { API, accessibilitySection, apiSection, tokensSection } from "../api-section.ts";
import { previewFigure } from "../preview.ts";
import type { PageResult } from "./types.ts";

const checkSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg>`;
const searchSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"></circle><path d="m21 21-4.3-4.3"></path></svg>`;

const VARIANTS = [
  { label: "Default", cls: "" },
  { label: "Ghost", cls: "btn-ghost" },
  { label: "Destructive", cls: "btn-destructive" },
  { label: "Action", cls: "btn-action" },
  { label: "Link", cls: "btn-link" },
] as const;

const buttonCell = (variant: (typeof VARIANTS)[number], state: string): string => {
  const cls = variant.cls ? ` ${variant.cls}` : "";
  const label = variant.label;
  switch (state) {
    case "Disabled":
      return `<button type="button" class="btn${cls}" disabled>${label}</button>`;
    case "Hover":
      return `<button type="button" class="btn${cls}" data-state="hover">${label}</button>`;
    case "With icon":
      return `<button type="button" class="btn${cls}">${checkSvg}<span>${label}</span></button>`;
    case "Icon only":
      return `<button type="button" class="btn btn-icon${cls}" aria-label="Search">${searchSvg}</button>`;
    default:
      return `<button type="button" class="btn${cls}">${label}</button>`;
  }
};

const STATES = ["Default", "Disabled", "Hover", "With icon", "Icon only"] as const;

const overviewMatrix = `
<div class="table-scroll" tabindex="0" role="region" aria-label="Button variants">
  <table class="table">
    <thead class="table-header">
      <tr class="table-row">
        <th class="table-head" scope="col" aria-label="Variant"></th>
        ${STATES.map((state) => `<th class="table-head" scope="col">${state}</th>`).join("")}
      </tr>
    </thead>
    <tbody>
      ${VARIANTS.map(
        (variant) => `<tr class="table-row"><th class="table-head" scope="row">${variant.label}</th>${STATES.map((state) => `<td class="table-cell">${buttonCell(variant, state)}</td>`).join("")}</tr>`,
      ).join("")}
    </tbody>
  </table>
</div>`;

const EXAMPLES = [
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
    { id: "accessibility", label: "Accessibility" },
    { id: "tokens-used", label: "Tokens used" },
  ],
  html: `
<header class="stack">
  <p class="caption">Base</p>
  <div class="cluster">
    <h1 class="heading-1">Button</h1>
    <span class="badge badge-success">Stable</span>
    <span class="badge">v${API.version}</span>
  </div>
  <p class="body">Triggers an action. Five variants, three sizes, always keyboard accessible.</p>
  <div class="cluster">
    <code class="code-inline">class="btn"</code>
    <button type="button" class="btn btn-ghost btn-icon" data-copy="class=&quot;btn&quot;" aria-label="Copy class">${checkSvg}</button>
  </div>
</header>

<section class="stack" id="overview">
  <h2 class="heading-2">Overview</h2>
  <p class="detail">Every variant in every state. Hover is forced with data-state.</p>
  ${overviewMatrix}
</section>

<section class="stack" id="examples">
  <h2 class="heading-2">Examples</h2>
  <p class="detail">Real markup from examples/. What you see is what you copy.</p>
  <div class="stack stack-lg">
  ${EXAMPLES.map(
    (example) => `
  <div class="stack">
    <div class="cluster">
      <h3 class="heading-3">${example.title}</h3>
      <span class="spacer"></span>
      <code class="code-inline">${example.path}</code>
    </div>
    ${previewFigure({ code: example.code, bodyHtml: example.bodyHtml })}
  </div>`,
  ).join("")}
  </div>
</section>

<section class="stack">
  ${apiSection("Button")}
</section>

<section class="stack">
  ${accessibilitySection([
    "Renders a native button. Enter and Space activate it.",
    "Icon-only buttons require aria-label.",
    "The focus ring follows the theme tokens and is never removed.",
  ])}
</section>

<section class="stack">
  ${tokensSection("Button")}
</section>
`,
});
