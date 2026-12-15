import { API } from "../api-section.ts";
import { codeBlockMarkup, escapeHtml } from "../preview.ts";
import { GROUPS } from "../groups.ts";
import type { PageResult } from "./types.ts";

const header = (category: string, title: string, intro: string): string => `
<header class="stack">
  <p class="caption">${escapeHtml(category)}</p>
  <h1 class="heading-1">${escapeHtml(title)}</h1>
  <p class="body">${escapeHtml(intro)}</p>
</header>`;

export const gettingStartedPage = (): PageResult => ({
  toc: [
    { id: "install", label: "Install" },
    { id: "usage", label: "Usage" },
  ],
  html: `
${header("Guides", "Getting started", "Install the library, import the stylesheet once, and mount the components you need.")}
<section class="stack" id="install">
  <h2 class="heading-2">Install</h2>
  <p class="body">The library has no runtime dependencies. Node 20 or newer is only needed to build.</p>
  ${codeBlockMarkup("npm install ui-library", "bash")}
</section>
<section class="stack" id="usage">
  <h2 class="heading-2">Usage</h2>
  <p class="body">Import the CSS once, then the components you need. Behavioral components expose init, of and destroy.</p>
  ${codeBlockMarkup(`<link rel="stylesheet" href="node_modules/ui-library/styles.css">\n\nimport { Select, Modal, Toast } from "ui-library";\n\nSelect.init(document);\nModal.init(document);\nToast.show({ title: "Saved" });`, "html")}
</section>
`,
});

export const tokensPage = (): PageResult => ({
  toc: [{ id: "tokens", label: "Tokens" }],
  html: `
${header("Guides", "Tokens y escala u", "Every size derives from the single --u scale. Components consume these variables and nothing else.")}
<section class="stack" id="tokens">
  <h2 class="heading-2">Tokens</h2>
  <div class="table-scroll" tabindex="0" role="region" aria-label="Design tokens">
    <table class="table">
      <thead class="table-header"><tr class="table-row"><th class="table-head" scope="col">Token</th><th class="table-head" scope="col">Value</th></tr></thead>
      <tbody>
        ${API.tokens.map((token) => `<tr class="table-row"><td class="table-cell"><code class="code-inline">${escapeHtml(token.name)}</code></td><td class="table-cell"><code class="code-inline">${escapeHtml(token.value)}</code></td></tr>`).join("")}
      </tbody>
    </table>
  </div>
  <p class="body">Read a token as a concrete value with resolveToken(name, property) from ui-library. It applies the variable to a probe element and returns the computed value, so calc() tokens resolve to a usable length.</p>
</section>
`,
});

export const themingPage = (): PageResult => ({
  toc: [{ id: "theming", label: "Theming" }],
  html: `
${header("Guides", "Theming", "Themes are scopes, not builds. Dark is the default; light is opt-in on the root element.")}
<section class="stack" id="theming">
  <h2 class="heading-2">Theming</h2>
  ${codeBlockMarkup(`<html lang="en" data-theme="light">`, "html")}
  <p class="body">Flip the attribute at runtime to switch themes. Components read the same CSS variables either way, so no rebuild is needed.</p>
  ${codeBlockMarkup(`document.documentElement.dataset.theme = "light";`, "js")}
</section>
`,
});

export const accessibilityPage = (): PageResult => ({
  toc: [{ id: "accessibility", label: "Accessibility" }],
  html: `
${header("Guides", "Accesibilidad", "The library aims for native semantics first: real elements, managed focus and aria states owned by the engines.")}
<section class="stack" id="accessibility">
  <h2 class="heading-2">Accessibility</h2>
  <p class="body">Interactive components manage focus, keyboard navigation and aria attributes from their controllers. Icon-only controls always need an accessible name such as aria-label.</p>
  <p class="body">Forced states for documentation matrices use data-state="hover" and data-state="focus", styled by the components themselves.</p>
</section>
`,
});

export const changelogPage = (): PageResult => ({
  toc: [{ id: "changelog", label: "Changelog" }],
  html: `
${header("Guides", "Changelog", "Releases of UI Library.")}
<section class="stack" id="changelog">
  <h2 class="heading-2">v${API.version}</h2>
  <div class="stack">
    <p class="body">React and Svelte ports published as ui-library/react and ui-library/svelte subpaths.</p>
    <p class="body">Documentation site built entirely with the library itself.</p>
    <p class="body">Toc scroll-spy, Preview isolated frames, Callout, Chip and CodeInline added to the core.</p>
  </div>
</section>
`,
});

export const playgroundPage = (): PageResult => ({
  toc: [{ id: "playground", label: "Playground" }],
  html: `
${header("Guides", "Playground", "Generated from api.json. Pick a component to inspect its exact API surface.")}
<section class="stack" id="playground">
  <h2 class="heading-2">Playground</h2>
  <div class="field">
    <label class="label" for="playground-component">Component</label>
    <div class="native-select-wrapper">
      <select id="playground-component" class="native-select">
        ${GROUPS.flatMap((group) =>
          group.components
            .filter((name) => API.components[name])
            .map((name) => `<option value="${escapeHtml(name)}">${escapeHtml(name)}</option>`)
            .join(""),
        )}
      </select>
    </div>
  </div>
  <div id="playground-result" class="stack"></div>
</section>
`,
});

const tokenValue = (name: string): string =>
  API.tokens.find((token) => token.name === name)?.value ?? "";

const tokenTable = (rows: { name: string; use: string }[]): string => `
<div class="table-scroll" tabindex="0" role="region" aria-label="Tokens">
  <table class="table">
    <thead class="table-header"><tr class="table-row"><th class="table-head" scope="col">Token</th><th class="table-head" scope="col">Value</th><th class="table-head" scope="col">Use</th></tr></thead>
    <tbody>
      ${rows.map((row) => `<tr class="table-row"><td class="table-cell"><code class="code-inline">${escapeHtml(row.name)}</code></td><td class="table-cell"><code class="code-inline">${escapeHtml(tokenValue(row.name))}</code></td><td class="table-cell">${escapeHtml(row.use)}</td></tr>`).join("")}
    </tbody>
  </table>
</div>`;

export const introductionPage = (): PageResult => ({
  toc: [
    { id: "library", label: "The library" },
    { id: "api", label: "API" },
  ],
  html: `
${header("Introduction", "Introduction", "UI Library is a vanilla CSS and JavaScript component library. These docs cover the vanilla package only.")}
<section class="stack" id="library">
  <h2 class="heading-2">The library</h2>
  <p class="body">Components are plain markup with library classes. Behavioral components add a small engine that you mount with init and drive through controllers and CustomEvents. There are no runtime dependencies.</p>
  <p class="body">Every size derives from the single --u scale, and themes are scopes on the root element through data-theme. Change --u once and controls, spacing and layout scale together.</p>
  ${codeBlockMarkup(`<link rel="stylesheet" href="node_modules/ui-library/styles.css">

<script type="module">
  import { Select } from "ui-library";

  Select.init(document);
</script>`, "html")}
</section>
<section class="stack" id="api">
  <h2 class="heading-2">API</h2>
  <p class="body">Each component page documents the vanilla surface only, generated from the core CSS and engine sources. Markup classes are the CSS API. Data attributes and CSS variables are the styling hooks. Events are the CustomEvents the engine emits, listed with their detail types. The JS API table lists init, of, destroy and any component methods.</p>
  <p class="body">CSS-only components have no JS API. Their full surface is the markup classes, the data attributes they respond to, and the CSS variables they consume, all listed on their page.</p>
</section>
`,
});

export const sizesPage = (): PageResult => ({
  toc: [{ id: "sizes", label: "Sizes" }],
  html: `
${header("Base", "Sizes", "Control sizes come from three tokens derived from --u. Size modifier classes such as btn-sm and btn-lg consume them, so one scale change resizes every control.")}
<section class="stack" id="sizes">
  <h2 class="heading-2">Control heights</h2>
  ${tokenTable([
    { name: "--control-height-sm", use: "Small controls, such as btn-sm and input-sm." },
    { name: "--control-height-md", use: "Default control height." },
    { name: "--control-height-lg", use: "Large controls, such as btn-lg and input-lg." },
    { name: "--control-height", use: "Alias of the md height. Components consume this token by default." },
  ])}
  <p class="body">Values are read from the token list on the Tokens page, which the generator extracts from the core sources.</p>
</section>
`,
});

export const sizingPage = (): PageResult => ({
  toc: [{ id: "sizing", label: "Sizing" }],
  html: `
${header("Base", "Sizing", "Spacing derives from the same --u scale. Layout primitives and component internals consume these tokens instead of fixed pixel values.")}
<section class="stack" id="sizing">
  <h2 class="heading-2">Spacing scale</h2>
  ${tokenTable([
    { name: "--spacing-1", use: "Tightest gaps inside small controls." },
    { name: "--spacing-2", use: "Default Stack and Cluster gap." },
    { name: "--spacing-3", use: "Cell padding and compact stacks." },
    { name: "--spacing-4", use: "Stack-md gap and card padding." },
    { name: "--spacing-6", use: "Preview stage padding and section rhythm." },
    { name: "--spacing-8", use: "Stack-lg gap, used between examples and API blocks." },
  ])}
</section>
`,
});

export const responsivePage = (): PageResult => ({
  toc: [{ id: "responsive", label: "Responsive" }],
  html: `
${header("Base", "Responsive", "The library adapts at two widths in its layout primitives. Components themselves stay fluid because their sizes derive from --u and from the container they live in.")}
<section class="stack" id="responsive">
  <h2 class="heading-2">Breakpoints</h2>
  <div class="table-scroll" tabindex="0" role="region" aria-label="Breakpoints">
    <table class="table">
      <thead class="table-header"><tr class="table-row"><th class="table-head" scope="col">Max width</th><th class="table-head" scope="col">Behavior</th></tr></thead>
      <tbody>
        <tr class="table-row"><td class="table-cell"><code class="code-inline">1100px</code></td><td class="table-cell">PageLayout drops the right TOC column and uses two columns.</td></tr>
        <tr class="table-row"><td class="table-cell"><code class="code-inline">900px</code></td><td class="table-cell">PageLayout becomes one column with a top bar. The Sidebar switches to an overlay toggled from that bar.</td></tr>
      </tbody>
    </table>
  </div>
  <p class="body">There is no breakpoint token. These widths live in the PageLayout and Sidebar CSS, the two primitives that own navigation chrome.</p>
</section>
`,
});

export const spacerPage = (): PageResult => ({
  toc: [{ id: "spacer", label: "Spacer" }],
  html: `
${header("Base", "Spacer", "Spacer is a flexible empty space for flex layouts. It pushes siblings apart inside a Cluster or a row Stack.")}
<section class="stack" id="spacer">
  <h2 class="heading-2">Example</h2>
  <div class="cluster">
    <button type="button" class="btn">Start</button>
    <span class="spacer"></span>
    <button type="button" class="btn">End</button>
  </div>
  ${codeBlockMarkup(`<div class="cluster">
  <button type="button" class="btn">Start</button>
  <span class="spacer"></span>
  <button type="button" class="btn">End</button>
</div>`)}
</section>
`,
});
