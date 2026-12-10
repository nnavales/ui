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

Two CSS entry points ship:

- `styles.css`: the full bundle, tokens plus every component.
- `core.css`: tokens, themes and base only. Import it once if you load
  component CSS yourself.

Themes are scopes, not builds. Dark is the default. Light is opt-in:

```html
<html data-theme="light">
```

Density and touch are scopes on any container:

```html
<section data-density="compact">
<section data-input="touch">
```

Sizes are per control: `sm` / `lg` classes such as `.btn-sm`, `.input-lg`,
`.select-sm`. Default is `md`, with no class.

## Optional peers

Three components delegate to a vendored peer script. Each is optional: if
the script is not loaded, the component degrades instead of breaking.

| Peer | Loaded by | Used by | Without it |
|---|---|---|---|
| `prism.js` | `ui-library/prism.js` | `CodeBlock` | Source stays visible, unhighlighted |
| `echarts.js` | `ui-library/echarts.js` | `Chart` | Card shows a render error state |
| `pele.js` | `ui-library/pele.js` | `Mermaid` | Diagram source stays visible as text |

Load them as classic scripts before the module that initializes the
component, for example:

```html
<script src="node_modules/ui-library/pele.js"></script>
<script type="module">
  import { Mermaid } from "ui-library";
  Mermaid.init(document);
</script>
```

`pele.js` renders every Mermaid definition a user writes, whatever the
diagram type. `bundle.js` is the classic-script build (`window.UI`) for
pages that do not use modules.

## Develop

```bash
npm run dev      # catalog with hot reload
npm run check    # token contract, locale and types
npm test         # rebuild, check-web, then the browser suite
npm run build    # every artifact plus browser assertions
npm run export   # PDF and PNG from the built catalog
```

Design rules, architecture and responsive guidance live in `docs/`.
