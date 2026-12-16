import { API, apiSection } from "../api-section.ts";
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
  const rootClass = entry?.classes.find((c) => c.kind === "Base")?.name ?? entry?.cssClasses[0] ?? "";
  const slug = slugify(component);
  const hasExample = Boolean(STORY_FILES[slug] || INLINE_EXAMPLES[slug]);

  return {
    toc: [
      ...(hasExample ? [{ id: "overview", label: "Overview" }, { id: "examples", label: "Examples" }] : []),
      { id: "api", label: "API" },
    ],
    html: `
<header class="stack">
  <p class="caption">${escapeHtml(category)}</p>
  <div class="cluster">
    <h1 class="heading-1">${escapeHtml(component)}</h1>
    <span class="badge">Stable</span>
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
  <p class="detail">One thing per example, taken from the same story cells. The Overview above shows them all together.</p>
  <div id="generic-example-preview" class="stack stack-lg"><span class="caption">Loading example...</span></div>
</section>

`
    : ""
}

<section class="stack">
  ${apiSection(component)}
</section>
`,
  };
};
