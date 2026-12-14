# PDF documents — `Paper`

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
    publishedAt: "March 5, 2026",
  },
  sections: [
    {
      title: "Key findings",
      children: [
        { type: "paragraph", text: "Executive summary…" },
        { type: "list", ordered: true, items: ["…", "…"] },
      ],
    },
  ],
});
```

ESM: `import { Paper } from "ui-library"`, same call.
`Paper.render(doc)` returns the `<main class="page">` element instead
of appending it.

## Types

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

type PageBreakable = { pageBreakBefore?: boolean };
```

Sections without `id` get a generated anchor (`sec-2-1`, by position).

### Metadata

| Field | Type | Notes |
| --- | --- | --- |
| `title` | `string` (required) | Cover title, primary color |
| `titleSecondary?` | `string` | Continues the title, secondary color, joined with `": "` |
| `brand?` | `string` | Text mark, shown only when `logo` is absent |
| `logo?` | `string` (src) | Image mark; replaces `brand` entirely |
| `authors?` | `{ name: string; role?: string }[]` | Stacked, one per line |
| `publishedAt?` | `string` | Free-form date text |
| `accent?` | `string` (hex) | Cover ambient color; default is the theme accent |

### Header

Optional block after the cover, outside the sections:

```ts
type PaperHeader = {
  eyebrow?: string;
  title: string;
  intro?: string;
  badges?: string[];
};
```

### Blocks

All blocks accept `pageBreakBefore?: boolean`.

| `type` | Fields | Notes |
| --- | --- | --- |
| `heading` | `level: 2 \| 3`, `text` | Loose heading between blocks |
| `paragraph` | `text` |  |
| `list` | `items: string[]`, `ordered?` |  |
| `image` | `src`, `alt`, `caption?` | With caption, grouped in a `figure` |
| `chart` | `config`, `caption?` | See Chart config |
| `code` | `language`, `code`, `filename?`, `caption?` | Filename/copy header never prints |
| `table` | `headers[]`, `rows[][]`, `align?`, `caption?` | `align[i]`: `"left" \| "right"` per column |
| `divider` | — | Horizontal separator |
| `html` | `html` | Raw markup, rendered as given |
| `mermaid` | `code`, `title?`, `caption?` | `title` renders above the diagram |

### Inline links

Text fields (paragraphs, list items, headings, section titles, table
headers/cells, captions, header intro) accept:

```js
{ type: "paragraph", text: "See [the appendix](#appendix) and [the dataset](https://example.com/data)." }
```

Allowed targets: `http(s)://…`, `mailto:…`, `#anchor`. Anything else
stays literal text.

### Chart config

Passed through to `Chart.create`, in either form:

- **Preset:** `{ preset, data, … }` plus common options: `title`,
  `description`, `legend`, `expand`, `labels` (data labels on
  bars/pies), `barWidth` (px number or category percentage),
  `colors`, `palette`, `card`, `className`, `controls`.
- **Raw:** `{ option: { … } }` — a full ECharts option (`grid`,
  `series[].barWidth`, `series[].label`, axes, …).

```js
{ type: "chart", caption: "Figure 1. …", config: {
    preset: "bar",
    data: { labels: ["One", "Two"], series: [{ name: "Value", data: [12, 30] }] },
    title: "Chart title",
    labels: true,
    barWidth: "35%",
    legend: false,
} }
```

## Ambient background

Included with the cover automatically. Recolor it:

```js
const ambient = document.querySelector(".pdf-cover-ambient");
AmbientBackground.setAccent(ambient, "#7c3aed"); // null restores the theme accent
```

## Page format

Fixed by the library: A4, full-bleed unnumbered cover, page-number
footer on content pages. Opt out of the footer only:

```css
:root { --page-footer: none; }
```

## Exporting

- Browser: print the page.
- Headless: emulate print media, set the viewport to the full sheet
  (794×1123), wait for any `.mermaid[data-rendered="true"] svg`, then
  `page.pdf({ preferCSSPageSize: true, printBackground: true })`.
  Serve over http (or launch Chromium with file-access flags) so the
  lazy Pele chunk next to the classic bundle loads.
  Working recipe: `ports/pdf/export.mjs` in this repository.
