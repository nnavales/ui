# PDF documents — `Paper`

Documents are built from one model and rendered by `Paper`. You supply
content only; the page format and presentation are owned by the library.

## Quickstart

```html
<link rel="stylesheet" href="ui-library/pdf.css" />
<script src="prism.js"></script>
<script src="echarts.js"></script>
<script src="ui-library.js"></script>
<div id="doc"></div>
```

```js
UI.Paper.mount(document.getElementById("doc"), {
  metadata: {
    title: "Labor market impacts of AI",
    titleSecondary: "A new measure and early evidence",
    authors: [{ name: "Maxim Massenkoff" }, { name: "Peter McCrory" }],
    publishedAt: "5 de marzo de 2026",
  },
  sections: [
    {
      title: "Key findings",
      children: [
        { type: "paragraph", text: "Resumen ejecutivo…" },
        { type: "list", ordered: true, items: ["…", "…"] },
      ],
    },
  ],
});
```

With ESM it is the same call: `import { Paper } from "ui-library"`.
`Paper.render(doc)` returns the `<main class="page">` element instead
of appending it. Rendering initializes code highlighting and diagram
rendering for you; call `CodeBlock.init` / `Mermaid.init` yourself
only if you add blocks to the page later by hand.

## The model

```ts
type PaperDocument = {
  metadata: PaperMetadata;
  header?: PaperHeader;
  sections: PaperSection[];
};

type PaperSection = PageBreakable & {
  id?: string;
  title?: string;
  children: Array<PaperBlock | PaperSection>;
};
```

Sections nest without limit: a top-level section renders an `h2`, any
nested section an `h3`. Sections without an explicit `id` still get a
deterministic generated anchor (`sec-2-1`, by position), so internal
links always resolve; declare `id` explicitly on any section you link
to from other content.

### Metadata

| Field | Meaning |
| --- | --- |
| `title` | Required. The cover title, in the primary color. |
| `titleSecondary?` | Continuation of the cover title in the secondary color, inside the same `h1`, joined with `": "`. You decide the split. |
| `brand?` / `logo?` | Mutually exclusive. A logo replaces the text mark entirely; with no logo, `brand` renders as the wordmark. |
| `authors?` | `{ name, role? }[]`, rendered stacked, one per line. |
| `publishedAt?` | Free-form date text. Labels localize from the document language. |
| `accent?` | Cover ambient background color (any hex the ambient component accepts). Defaults to the theme accent; recolor live with `AmbientBackground.setAccent(el, hex \| null)`. |

### Document header

`header` is an optional opening block rendered after the cover and
outside the sections:

```ts
type PaperHeader = {
  eyebrow?: string;
  title: string;
  intro?: string;
  badges?: string[];
};
```

Authors and date deliberately do **not** live here — they belong only
to `metadata`, so there is a single source for the byline.

### Blocks

Every block renders inside a section's `children`, in the order given,
and every block (like every section) accepts `pageBreakBefore?: boolean`
from `PageBreakable` to start on a fresh page.

| Block | Fields | Renders as |
| --- | --- | --- |
| `heading` | `level: 2 \| 3`, `text` | `h2`/`h3` loose heading between blocks |
| `paragraph` | `text` | body paragraph |
| `list` | `items[]`, `ordered?` | `ul`/`ol` of plain-text items |
| `image` | `src`, `alt`, `caption?` | image; with caption, grouped in a `figure` with the caption below |
| `chart` | `config`, `caption?` | a `Chart` (see below); with caption, grouped in a `figure` |
| `code` | `language`, `code`, `filename?`, `caption?` | code block; the filename/copy header never prints |
| `table` | `headers[]`, `rows[][]`, `align?`, `caption?` | table; `align[i]` right-aligns column `i`; caption below |
| `divider` | — | horizontal separator |
| `html` | `html` | free-form markup, rendered exactly as given inside `.paper-html` |
| `mermaid` | `code`, `title?`, `caption?` | Pele-rendered diagram; `title` renders above it (outside the diagram), caption below |

Text fields (paragraphs, list items, headings, section titles, table
headers/cells, captions, the header intro) accept inline links written
`[label](https://…)`, `[label](mailto:…)` or `[label](#anchor)`; only
those schemes become anchors, everything else stays literal text.
External links print their URL in parentheses on paper.

#### Charts

`config` is passed straight to `Chart.create`, in either of its two
forms:

- **Preset** — `{ preset, data, …common }`. Common options: `title`
  (renders centered on paper), `description`, `legend`, `expand`,
  `labels` (data labels on bars/pies), `barWidth` (px number or
  category percentage), `colors` (token overrides), `palette`
  (replacement colors), `card`, `className`, `controls`.
- **Raw option** — `{ option: { … } }` with a full ECharts option:
  `grid` margins, `series[].barWidth`, `series[].label` (for example
  `position: "inside"` to put values inside the bars), axis styling —
  anything ECharts accepts.

#### Mermaids

`code` is a Mermaid definition. It renders through the `Mermaid`
component and its lazy Pele engine, themed from the design tokens —
including in print, where the export must wait for the rendered SVG
before rasterizing (see Exporting).

## Page format (library-owned)

Consumers never define page size or margins. The library ships a fixed
A4 format: percentage margins, a full-bleed cover page that carries no
footer and does not count for numbering, a centered page-number footer
on content pages, a fixed content column, pairwise section rhythm, and
page-break rules that only ever split text — visual blocks always move
whole to the next page. To opt out of the footer number alone, set
`--page-footer: none` in your own CSS. Presentation tokens can be
overridden the same way in your stylesheet; nothing else needs
touching.

There is intentionally no contents tree, no backmatter concept, no
section description, and no quote/callout/figure block: references are
a final section like any other, and captions live on the media blocks
themselves.

## Exporting

Print from the browser, or rasterize headlessly. The repository's
`ports/pdf/export.mjs` shows the working recipe: emulate print
media, set the viewport to the full A4 sheet so viewport-sized
sections and JS-sized artifacts (charts, diagrams) resolve to their
paginated boxes, wait for any `.mermaid` SVG to render, then
`page.pdf({ preferCSSPageSize: true, printBackground: true })`.
Serve the page over http (or launch Chromium with file-access flags)
so the lazy Pele chunk next to the classic bundle
(`./pele-esm/lazy.js`) is allowed to load.
