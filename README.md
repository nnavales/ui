# ui-library

Accessible, responsive vanilla JavaScript and CSS component library with a
centralized design system. No runtime dependencies. Node `>=20` is only
needed to build.

## Install

```bash
npm install ui-library
```

## Use

Import the CSS once, then the components you need.

```html
<link rel="stylesheet" href="node_modules/ui-library/styles.css">
```

```js
import { Select, Modal, Toast } from "ui-library";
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
- `pdf.css`: the PDF bundle. Foundation plus document components only
  (tables, cards, charts, code blocks, figures), with the print layer
  applied last: white paper, physical `--u` scale, page-break rules.
  Use it alone when generating documents, no screen-only CSS ships.
  It also carries the optional `pdf-cover` utility: brand or logo, title,
  authors, publish date and acknowledgments, every slot optional.

Themes are scopes, not builds. Dark is the default. Light is opt-in:

```html
<html data-theme="light">
```

Sizes are per control: `sm` / `lg` classes such as `.btn-sm`, `.input-lg`,
`.select-sm`. Default is `md`, with no class.

## Optional peers

Three components delegate to a vendored engine. Each is optional: if it
cannot load, the component degrades instead of breaking.

| Component | Engine | Without it |
|---|---|---|
| `CodeBlock` | Prism, classic script `ui-library/prism.js` | Source stays visible, unhighlighted |
| `Chart` | ECharts, classic script `ui-library/echarts.js` | Card shows a render error state |
| `Mermaid` | Pele, lazy ESM inside the package | Diagram source stays visible as text |

Prism and ECharts load as classic scripts before the module that
initializes the component:

```html
<script src="node_modules/ui-library/echarts.js"></script>
<script type="module">
  import { Chart } from "ui-library";
  Chart.init(document);
</script>
```

Mermaid needs no extra script. The component imports Pele's lazy entry,
so each diagram type loads on demand. Without it, the definition stays
visible as text. `bundle.js` is the classic-script build (`window.UI`)
for pages that do not use modules.

## Develop

```bash
npm run dev      # catalog with hot reload
npm run check    # token contract, locale and types
npm test         # rebuild, check-web, then the browser suite
npm run build    # every artifact plus browser assertions
npm run export   # PDF and PNG from the built catalog
```

Design rules, architecture and responsive guidance live in `docs/`.
