# @nnavales/ui

Accessible, responsive vanilla JavaScript and CSS component library with a
centralized design system. No runtime dependencies. Node `>=20` is only
needed to build.

## Install

```bash
npm install @nnavales/ui
```

## Use

Import the CSS once, then the components you need.

```html
<link rel="stylesheet" href="node_modules/@nnavales/ui/styles.css">
```

```js
import { Select, Modal, Toast } from "@nnavales/ui";
Select.init(document);
Modal.init(document);
Toast.show({ title: "Saved" });
```

Components with behavior expose `init` / `of` / `destroy` on their export.
`create` / `mount` are optional helpers where they exist. CSS-only
components (Button, Input, Badge, and similar) need only their classes in
the markup.

Three CSS entry points ship:

- `styles.css`: the full bundle, tokens plus every component.
- `core.css`: tokens, themes and base only. Import it once if you load
  component CSS yourself.
- `pdf.css`: the PDF bundle for documents. Foundation plus the document
  components only (paper, cover, tables, cards, charts, code blocks,
  diagrams), with the print layer last: white paper, the library-owned
  A4 page format, a centered page-number footer, pairwise section
  rhythm and page-break rules. Use it alone when generating documents;
  no screen-only CSS ships. See "PDF documents" below.

Themes are scopes, not builds. Dark is the default. Light and graphite are opt-in:

```html
<html data-theme="light">
<!-- or -->
<html data-theme="graphite">
```

Sizes are per control: `sm` / `lg` classes such as `.btn-sm`, `.input-lg`,
`.select-sm`. Default is `md`, with no class.

## PDF documents

Documents are built from the `Doc` model and rendered with
`pdf.css` — see [docs/PDF.md](docs/PDF.md) for the quickstart, the
full model (metadata, header, sections, blocks, inline links, page
breaks) and the library-owned page format.

## PNG posts

Social post images are HTML templates in `ports/png/`, exported with
`npm run png` — see [docs/PNG.md](docs/PNG.md) for the templates,
canvas sizes, fixed layout and export flags.

## React

The React entry (`@nnavales/ui/react`, requires the `react` peer) wraps the
same engine. Import the CSS once as above, then use components:

```tsx
import { Select, Modal, Toast } from "@nnavales/ui/react";
import "@nnavales/ui/styles.css";

<Select
  placeholder="Pick a fruit"
  items={[{ value: "apple", label: "Apple" }]}
  onValueChange={(detail) => detail.value}
  ref={selectControllerRef}
/>
```

Wrappers consume the component API: refs expose the engine controller
(`open`, `getValue`, `setValue`, and so on), change events arrive as
`onValueChange` / `onAction` / `onOpenChange` callbacks with the same
detail the vanilla events carry, and imperative APIs such as
`Toast.show` are unchanged. `Chart` and `CodeBlock` load their optional
peers (ECharts, Prism) on the client when they mount, so no extra
scripts are needed. Wrappers render their markup on the server and
mount the engine in effects, so server rendering works out of the box.
`Modal` is the unstyled primitive (give its inner content the fixed
panel treatment shown in the stories); `Dialog` is the styled variant.

## Optional peers

Three components delegate to a vendored engine. Each is optional: if it
cannot load, the component degrades instead of breaking.

| Component | Engine | Without it |
|---|---|---|
| `CodeBlock` | Prism, classic script `@nnavales/ui/prism.js` | Source stays visible, unhighlighted |
| `Chart` | ECharts, classic script `@nnavales/ui/echarts.js` | Card shows a render error state |
| `Mermaid` | Pele, lazy ESM inside the package | Diagram source stays visible as text |

Prism and ECharts load as classic scripts before the module that
initializes the component:

```html
<script src="node_modules/@nnavales/ui/echarts.js"></script>
<script type="module">
  import { Chart } from "@nnavales/ui";
  Chart.init(document);
</script>
```

Mermaid needs no extra script. The component imports Pele's lazy entry,
so each diagram type loads on demand. Without it, the definition stays
visible as text. `bundle.js` is the classic-script build (`window.UI`)
for pages that do not use modules.

## Develop

```bash
npm run dev:react # React demo with hot reload
npm run check    # token contract, locale and types
npm run build:api # regenerate the frozen API JSON from sources
npm run api:freeze # check the API fingerprint (pass -- update after reviewing the diff)
npm run build:llms # regenerate llms.txt, component docs, and recipes
npm run llms:check # verify generated LLM docs are up to date
npm test         # rebuild, check the API freeze and LLM docs, then the browser suite
npm run build    # every artifact plus browser assertions
npm run export   # PDF and PNG exports
npm run png -- --template code   # social post PNGs (2048x1152, both themes)
```

Design rules, architecture and responsive guidance live in `docs/`.
