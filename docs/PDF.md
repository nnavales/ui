# PDF documents — `Paper`

Documents are built from one model and rendered by `Paper`. There is no
markup to hand-write: the consumer supplies content only, and the library
owns the page format, the cover, the rhythm between blocks and every
page-break decision.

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
`Paper.render(doc)` returns the `<main class="page">` element instead of
appending it. Rendering initializes code highlighting and diagram
rendering for you; call `CodeBlock.init` / `Mermaid.init` yourself only
if you add blocks to the page later by hand.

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
| `titleSecondary?` | Continuation of the cover title in the secondary color, inside the same `h1`, joined with `": "` unless the title already ends with a colon. You decide the split. |
| `brand?` / `logo?` | Mutually exclusive. A logo replaces the text mark entirely; with no logo, `brand` renders as the bold wordmark. |
| `authors?` | `{ name, role? }[]`, rendered stacked, one per line, at the right of the cover meta row. |
| `publishedAt?` | Free-form date text at the left of the meta row. The labels ("Publicado"/"Published", "Autores"/"Authors") localize from the document language. |
| `accent?` | Cover ambient background color (any hex the ambient component accepts). Defaults to the theme accent. Recolor live afterwards with `AmbientBackground.setAccent(el, hex \| null)` on the `.pdf-cover-ambient` element. |

### Document header

`header` is an optional opening block rendered after the cover and
outside the sections:

```ts
type PaperHeader = {
  eyebrow?: string;    // small caps kicker above the title
  title: string;        // heading-2, enlarged on paper
  intro?: string;       // opening paragraph (detail style)
  badges?: string[];    // pill badges under the intro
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
| `table` | `headers[]`, `rows[][]`, `align?`, `caption?` | table; `align[i]` right-aligns column `i`; caption below, centered on paper |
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

## The cover

Every document opens with `.pdf-cover`, generated from `metadata`:

- Always a full-bleed page of its own (the library's named `cover`
  page), always excluded from page numbering.
- Content sits in a 72%-wide column indented 16% from the sheet edge;
  the title starts at 27% of the page height, at `text-xl × 1.1` in
  medium weight, followed by the rule at 70% of the page width, then
  the meta row (date left, authors stacked right).
- The ambient background (shader + grid) comes included; its color is
  `metadata.accent` or the theme accent, and it prints as its last
  animated frame.

## Page format (library-owned)

Consumers never define page size or margins. The print layer ships:

- **A4 portrait**, margins 20mm top/bottom (6.7%) and 9% sides.
- **Footer:** the page number centered in the bottom margin
  (`--page-footer`, default `counter(page)`; the cover page resets
  the counter and carries no footer). Opt out with
  `--page-footer: none` in your own CSS.
- **Content column:** top-level sections and the document header sit
  at 72% of the sheet width starting at 16% (nested sections inherit
  their parent's column).
- **Type:** cover title at `text-xl × 1.1` in medium weight, section
  and subsection titles enlarged one step on the section scale,
  body text at the table size, code and table text stepped down to
  85% on paper, captions small and muted. Paper forces the light
  token set, `--u: 1mm`, no ligatures (clean text extraction), real
  borders where surfaces need edges — charts and code blocks print
  with no contour border, and code is distinguished only by its
  surface-tinted background.
- **Rhythm inside sections** is pairwise, in points: paragraph →
  paragraph 6pt, title → description-less paragraph 8pt, title to a
  following level-3 heading 20pt, paragraph → list 12pt, list →
  paragraph 8pt, paragraph → visual 28pt, visual → next element 28pt,
  media → caption 4pt, caption → next 14pt folded into the visual
  rule above, new top-level section 36pt, new subsection 28pt.
- **Breaking:** only text may break across pages. Charts, tables,
  code blocks, figures, images and diagrams always move whole to the
  next page when they do not fit; headings never orphan at a page
  bottom. Interactive chrome (toasts, tooltips, expand buttons, the
  code copy button and filename header) never prints.

There is intentionally no contents tree, no backmatter concept, no
section description, and no quote/callout/figure block: references
are a final section like any other, and captions live on the media
blocks themselves.

## Exporting

Print from the browser, or rasterize headlessly. The repository's
`ports/pdf/export.mjs` shows the working recipe: emulate print
media, set the viewport to the full A4 sheet (794×1123) so
viewport-sized sections and JS-sized artifacts (charts, diagrams)
resolve to their paginated boxes, wait for any `.mermaid` SVG to
render, then `page.pdf({ preferCSSPageSize: true, printBackground: true })`.
Serve the page over http (or launch Chromium with file-access flags)
so the lazy Pele chunk next to the classic bundle
(`./pele-esm/lazy.js`) is allowed to load.
