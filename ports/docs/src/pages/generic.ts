import { API, accessibilitySection, apiSection, tokensSection } from "../api-section.ts";
import { escapeHtml } from "../preview.ts";
import { groupOf, slugify } from "../groups.ts";
import { INLINE_EXAMPLES, STORY_FILES, storyLabel } from "../stories.ts";
import type { PageResult } from "./types.ts";

export const genericPage = (component: string): PageResult => {
  const entry = API.components[component];
  const group = groupOf(component);
  const category = group.label.replace(/^\d+\s*·\s*/, "");
  const description =
    entry?.description ||
    `${component} from UI Library. See the API table below for its exact surface.`;
  const copySvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>`;
  const hasEngine = Boolean(entry?.jsApi.length);
  const rootClass = entry?.cssClasses[0] ?? "";
  const slug = slugify(component);
  const hasExample = Boolean(STORY_FILES[slug] || INLINE_EXAMPLES[slug]);

  return {
    toc: [
      ...(hasExample ? [{ id: "examples", label: "Examples" }] : []),
      { id: "api", label: "API" },
      { id: "accessibility", label: "Accessibility" },
      { id: "tokens-used", label: "Tokens used" },
    ],
    html: `
<header class="stack">
  <p class="caption">${escapeHtml(category)}</p>
  <div class="cluster">
    <h1 class="heading-1">${escapeHtml(component)}</h1>
    <span class="badge badge-success">Stable</span>
    <span class="badge">v${API.version}</span>
  </div>
  <p class="body">${escapeHtml(description)}</p>
  <div class="cluster">
    ${
      hasEngine
        ? `<code class="code-inline">import { ${escapeHtml(component)} } from "ui-library";</code><button type="button" class="btn btn-ghost btn-icon" data-copy="import { ${escapeHtml(component)} } from &quot;ui-library&quot;;" aria-label="Copy import">${copySvg}</button>`
        : `<code class="code-inline">class="${escapeHtml(rootClass)}"</code><button type="button" class="btn btn-ghost btn-icon" data-copy="class=&quot;${escapeHtml(rootClass)}&quot;" aria-label="Copy class">${copySvg}</button>`
    }
  </div>
</header>

${
  hasExample
    ? `
<section class="stack" id="examples">
  <h2 class="heading-2">Examples</h2>
  <p class="detail">Live markup rendered from the component story. The code is the same markup with demo styles removed.</p>
  <div class="stack">
    <div class="cluster">
      <h3 class="heading-3">${escapeHtml(component)} example</h3>
      <span class="spacer"></span>
      ${storyLabel(slug) ? `<code class="code-inline">${escapeHtml(storyLabel(slug))}</code>` : ""}
    </div>
    <figure class="preview">
      <div class="preview-stage">
        <div id="generic-example" class="stack"><span class="caption">Loading example...</span></div>
      </div>
      <details class="preview-code">
        <summary class="preview-code-toggle">Code<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></summary>
        <div class="preview-code-body"><div id="generic-example-code"><span class="caption">Loading code...</span></div></div>
      </details>
    </figure>
  </div>
</section>
`
    : ""
}

<section class="stack">
  ${apiSection(component)}
</section>

<section class="stack">
  ${accessibilitySection([
    "Interactive components manage focus and aria states from the engine.",
    "Check the API table for the exact events and data attributes.",
  ])}
</section>

<section class="stack">
  ${tokensSection(component)}
</section>
`,
  };
};
