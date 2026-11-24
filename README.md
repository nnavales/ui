# UI Library

A dependency-free component library built with vanilla JavaScript, CSS and HTML.
It provides a centralized design system, light and dark themes, responsive
layout primitives, and accessible interactive components.

No framework, no CSS framework, no TypeScript, no runtime dependencies.

## Installation

```sh
npm install ui-library
```

The package ships plain files. A bundler with CSS support (Vite, webpack,
Rollup, Parcel) is required for the combined JavaScript entry point because it
imports CSS. There is no build step in the library itself.

## Import strategy

Everything from one entry point:

```js
import { Modal, Toast, Select, Calendar } from "ui-library";
import "ui-library/styles.css"; // optional: index.js already imports it
```

### Flat bundles (optional)

For fewer requests, run `npm run build` to generate `styles/bundle.css` (all 74
`@import`s inlined) and `dist/ui-library.js` (all component scripts concatenated
in their canonical order). They are exported as `ui-library/bundle.css` and
`ui-library/bundle.js`. The source files remain canonical; the bundles are
generated artifacts. `npm run build` needs only Node, no dependencies.

The CSS entry point is `index.css`, also exported as `ui-library/styles.css`.
It imports the global foundation (tokens, themes, fonts, base styles) and every
component stylesheet.

For styles only (no JavaScript):

```css
@import "ui-library/styles.css";
```

Or, in HTML:

```html
<link rel="stylesheet" href="path/to/ui-library/index.css" />
<script type="module" src="path/to/ui-library/index.js"></script>
```

> The JavaScript is browser-only. Component scripts use `document`/`window` at
> import time, so the entry point is not safe in Node/SSR without a DOM shim.

## Project structure

```
index.js                 Public JS entry (exports component APIs)
index.css                Public CSS entry (foundation + all components)
styles/
  tokens/                Primitive and semantic design tokens
  themes/                Light and dark theme definitions
  fonts.css              @font-face declarations
  fonts/                 Bundled WOFF2 fonts
  global.css             Reset, defaults, focus and reduced-motion rules
  layout.css             Page-width layout rules
  utilities.css          Small set of utilities
components/<name>/       One directory per component (.css and optional .js)
tests/                   Headless-Chromium behavior and visual tests
```

Every component, including the composition primitives, lives in `components/`.

## Global styles

Importing `index.css` (or `index.js`) establishes:

- `box-sizing: border-box` on everything.
- Document background/foreground from `--bg` / `--foreground`.
- Base typography from `--font-sans`, `--text-sm` (the body `font-size`, being
  restored in `styles/global.css`) and `--leading-normal`.
- Reset margins for common block elements and form controls.
- A visible `:focus-visible` outline using `--focus-ring`.
- `::selection` colors.
- `prefers-reduced-motion` support: all animations and transitions are reduced
  and smooth scrolling is disabled.

The reset is intentionally narrow. It does not restyle arbitrary consumer
elements beyond the document defaults listed above.

## Design tokens

All tokens are CSS custom properties defined in `styles/tokens/` and
`styles/themes/`. Categories: colors, typography, spacing, sizing, layout,
radius, shadows, z-index and motion.

Tokens can be overridden at any scope:

```css
:root {
  --font-sans: "My Sans", system-ui, sans-serif;
  --font-mono: "My Mono", monospace;
  --primary: #4f46e5;
  --primary-foreground: #ffffff;
  --page-width: 1280px;
  --page-padding: 24px;
}

.dashboard {
  --surface-2: #f4f5f7;
}
```

`--surface`, `--bg` and `--surface-2` are the three background levels, ordered
from darkest to lightest in both themes.

## Themes

Dark is the default (`:root`). Light is opt-in:

```html
<html data-theme="light"> ... </html>
```

Any container can opt in too:

```html
<section data-theme="light"> ... </section>
```

Themes only redefine semantic color tokens. Component styles never branch on
the theme, so CSS-styled components update automatically, including ones already
open when the theme changes. Chart is the exception: it reads its design tokens
into JavaScript at load, so call `Chart.refreshTokens()` after a theme change to
refresh its series colors. Custom themes are just another set of token overrides:

```css
[data-theme="brand"] {
  --bg: #0b1020;
  --foreground: #e8ecf8;
  --surface: #131a30;
  --accent: #8b5cf6;
  --focus-ring: #a78bfa;
}
```

## Typography and fonts

`--font-sans` and `--font-mono` are the public font tokens. Inter Variable and
Ioskeley Mono are bundled as optional defaults in `styles/fonts/` and registered
in `styles/fonts.css` with `font-display: swap`. Override either token to use
your own fonts; the library never downloads fonts at runtime.

The type scale (`--text-xs` … `--text-3xl`), weights, line heights and letter
spacing are centralized in `styles/tokens/typography.css`.

## Page configuration

Use `.page` for the global content width. It respects the viewport and parent
layout, and it is independent of internal container widths.

```html
<body>
  <main class="page page-xl">
    <div class="container">...</div>
  </main>
</body>
```

| Class | Maximum width |
|---|---:|
| `.page-xs` | 480px |
| `.page-sm` | 640px |
| `.page-md` | 768px |
| `.page-lg` | 1024px (default) |
| `.page-xl` | 1280px |
| `.page-2xl` | 1536px |
| `.page-full` | none |

Override `--page-width` and `--page-padding` directly for custom values;
`--page-padding-block` adds vertical padding when needed. The library provides
the capability, not a required page structure.

## Composition

Composition is explicit. Five primitives cover it, and they are ordinary
components in `components/` that consume the same tokens:

| Primitive | Class | Purpose | Gap |
|---|---|---|---|
| Stack | `.stack` | Vertical composition | `--spacing-2` |
| Group | `.group` | Horizontal composition; wraps | `--spacing-2` |
| Grid | `.grid` | Intrinsic responsive columns | `--spacing-4` |
| Container | `.container` | Constrain width and center horizontally | — |
| Separator | `.separator` | Explicit visual separation | — |

Stack, Group and Grid each use one fixed gap; no primitive has size variants.
Spacing between independent blocks is the consumer's decision: compose with
these primitives rather than adding margins or relying on an inherited custom
property.

`.container` is layout only. It sets `width: 100%`,
`max-inline-size: var(--container-width, 100%)`, `margin-inline: auto` and
`min-width: 0`. It has no surface and no slots; use `.card` for a surface with
header/content/footer slots. Container width is independent of the global page
width (`.page`).

```html
<script type="module">import "ui-library/styles.css";</script>
<div class="container">
  <div class="stack">
    <div class="group">
      <span class="badge">Draft</span>
      <button class="btn" type="button">Edit</button>
    </div>
    <div class="grid">
      <div class="card"><div class="card-header"><h3 class="card-title">One</h3></div></div>
      <div class="card"><div class="card-header"><h3 class="card-title">Two</h3></div></div>
    </div>
    <hr class="separator" />
    <p>Footer note.</p>
  </div>
</div>
```

`hr.separator` is a standalone rule; `.separator-vertical` switches the axis.

## Components

Each component lives in `components/<name>/` with its stylesheet and, when it
needs behavior, a script. Those files are the reference for classes, `data-*`
attributes and the JavaScript API.

Most components are CSS-only: add the documented classes and `data-*`
attributes. JavaScript-backed components are also exported from the package
entry point (for example `Modal`, `Select`, `Toast`, `Calendar`, `Chart`,
`AmbientBackground`).
Components initialize automatically on `DOMContentLoaded` and guard against
repeated initialization.

### JavaScript conventions

- Initialization: automatic on `DOMContentLoaded`, or `Component.init(root)`
  for newly inserted DOM.
- State: stored in `data-*` attributes on the host element.
- Events: bubbling `CustomEvent`s named `<component><action|change>`, with
  details in `event.detail` (for example `modalclose`, `selectchange`,
  `dropdownaction`).
- Cleanup: `Chart.destroy(el)`, the controllers returned by `Chart.mount()` and
  `Chart.render()` (also exposed as `ChartCard.render()` for compatibility), and
  `host._scrollArea.destroy()`. Components that hold
  global state or observers also expose `Modal.destroy(host)`,
  `Menubar.destroy(host)`, `DropdownMenu.destroy(host)`,
  `ContextMenu.destroy(host)`, `Textarea.destroy(host)` and
  `AmbientBackground.destroy(host)` (also returned as `handle.destroy()`).
  Call these when unmounting in an SPA. Most purely presentational components
  need no teardown.

### Ambient background

`AmbientBackground` is the provided hero verbatim: the same CSS rules, the same
GLSL (including `u_loop4`), the same captured uniforms (`U`), loop phases
(`L1`, `L2`, `PHI3`), `SPEED`, `R` and 2D grid. No library or runtime dependency.
The only adaptations are wrapping it in an IIFE with a small API, looking up the
canvases inside the host element instead of `document.getElementById`, and
omitting the global `html, body` reset so it cannot override the library themes.

```html
<section class="hero ambient-background" data-ambient-background>
  <div class="layer" id="shader"><canvas id="shaderCanvas" aria-hidden="true"></canvas></div>
  <div class="layer" id="grid"><canvas id="gridCanvas" aria-hidden="true"></canvas></div>
  <div class="content"><h1>Tu contenido aquí</h1></div>
</section>
```

`AmbientBackground.init(root)` mounts hosts automatically on `DOMContentLoaded`;
`render(el)`, `create()` and `destroy(el)` are also available, and the handle
exposes `ready` and `canvas`. The exact sources and values are exposed as
`AmbientBackground.shader`, `.uniforms` and `.loops`.

The `.hero--fullscreen` class covers the viewport (used by the preview button).
Add a trigger with `data-ambient-fullscreen="<host id>"` to toggle it; an exit
control is injected in the host and Escape also closes it. It can be driven
from JavaScript with `AmbientBackground.fullscreen(el, true|false)`.

## Accessibility

- Native elements and semantics are used wherever possible.
- Interactive components implement WAI-ARIA patterns: roles, states, roving
  tabindex, arrow-key navigation, Escape handling, focus traps and focus
  restoration where appropriate.
- Every interactive element has a visible `:focus-visible` indicator driven by
  `--focus-ring`.
- Touch targets are at least 24px.
- `prefers-reduced-motion` is respected globally and per component.
- Status and error messages use appropriate live regions (`role="status"`,
  `role="alert"`).

## Responsive behavior

The library prefers intrinsic layouts (`flex-wrap`, `grid` with
`minmax(min(...), 1fr)`, `min()`, `clamp()`) so most components adapt without
breakpoints. Only two narrow-screen breakpoints exist, for the date picker and
chart card. The showcase is verified at 320, 375, 768, 1024, 1366 and 1920px.

## Component preview

`npm run preview:build` generates a multi-page preview from `index.html` into
`preview/`. Open `preview/index.html` in a browser: a grouped sidebar links to
one standalone page per section, each with every documented variant and state,
an "On this page" index, collapsible source markup for every specimen and a
class/attribute reference read from the component's own CSS and JS. The header
toggles dark/light themes and `/` focuses the sidebar filter.

The single-page `index.html` showcase remains the source of truth for demo
markup; everything under `preview/` except `assets/site.css` and
`assets/site.js` is regenerated by `scripts/build-site.mjs`.

## Testing

```sh
npm test              # static integration + behavior harness + visual crawl
npm run test:behavior # DOM behavior assertions
npm run test:visual   # preview load, console errors, overflow at 6 widths
npm run test:consumer # isolated npm install + esbuild bundle + browser check
```

Tests run in headless Chromium and require `chromium` on `PATH`.
`test:consumer` additionally requires network access: it packs the library,
installs the tarball into a temporary project, installs esbuild there (never in
this repository), bundles a consumer entry point and verifies exports, font
assets and theme overrides in a browser.

## License

**Awaiting owner approval.** `package.json` declares `UNLICENSED` and no `LICENSE`
file exists yet. Third-party license texts are included under `licenses/`.
Do not publish until a project license has been chosen and added.
