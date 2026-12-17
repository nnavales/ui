import { API, apiSection } from "../api-section.ts";
import { escapeHtml } from "../preview.ts";
import { groupOf, slugify } from "../groups.ts";
import { INLINE_EXAMPLES, STORY_FILES } from "../stories.ts";
import type { PageResult } from "./types.ts";

export const genericPage = (component: string): PageResult => {
  const entry = API.components[component];
  const group = groupOf(component);
  const category = group.label.replace(/^\d+\s*·\s*/, "");
  const description =
    entry?.description ||
    `${component} from UI Library. See the API table below for its exact surface.`;
  const slug = slugify(component);
  const hasExample = Boolean(STORY_FILES[slug] || INLINE_EXAMPLES[slug]);

  return {
    toc: [
      ...(hasExample
        ? [
            { id: "overview", label: "Overview" },
            { id: "api", label: "API" },
            { id: "examples", label: "Examples" },
          ]
        : [{ id: "api", label: "API" }]),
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

<section class="stack">
  ${apiSection(component)}
</section>

<section class="stack" id="examples">
  <div class="cluster">
    <h2 class="heading-2">Examples</h2>
    <span class="spacer"></span>
    <div id="generic-example-picker"></div>
  </div>
  <div id="generic-example-preview" class="stack" style="gap: var(--spacing-8)"><span class="caption">Loading example...</span></div>
</section>
`
    : `
<section class="stack">
  ${apiSection(component)}
</section>
`
}
`,
  };
};
