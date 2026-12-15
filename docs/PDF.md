# PDF documents — `Doc`

```html
<link rel="stylesheet" href="ui-library/pdf.css" />
<script src="ui-library/pdf.js"></script>
<div id="doc"></div>
```

```js
UI.Doc.mount(document.getElementById("doc"), {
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

ESM: `import { Doc } from "ui-library"`, same call.
`Doc.render(doc)` returns the `<main class="page">` element instead
of appending it.

## Page format

Fixed by the library: A4, full-bleed unnumbered cover, page-number
footer on content pages. Opt out of the footer only:

```css
:root { --page-footer: none; }
```

## Model

- `sections[]`: `{ id?, title?, children[] }`, nestable without limit.
  Sections without `id` get a generated anchor (`sec-2-1`, by position)
  so internal links always resolve.

### Metadata

| Field | Type | Notes |
| --- | --- | --- |
| `title` | `string` (required) | Cover title, primary color |
| `titleSecondary?` | `string` | Continues the title, secondary color, joined with `": "` |
| `brand?` | `string` | Text mark, shown only when `logo` is absent |
| `logo?` | `string` (src) | Image mark; replaces `brand` entirely |
| `authors?` | `{ name: string; role?: string }[]` | Stacked, one per line |
| `publishedAt?` | `string` | Free-form date text |
| `extra?` | `Record<string, string>` | Additional key-values shown in the web copy metadata panel, in order |
| `accent?` | `string` (hex) | Cover ambient color; default is the theme accent |

### Header

Optional block after the cover, outside the sections:

| Field | Type | Notes |
| --- | --- | --- |
| `eyebrow?` | `string` | Small caps kicker above the title |
| `title` | `string` (required) | Block title |
| `intro?` | `string` | Opening paragraph |
| `badges?` | `string[]` | Pill badges under the intro |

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

## Exporting

- CLI (installed package): `ui pdf <doc.json|page.html> --out <doc.pdf> --html`.
  `ui pdf init --out doc.json` writes a template with every field to
  fill in. `playwright-core` ships as a dependency; a Chromium binary
  is auto-detected in common locations (`CHROMIUM_PATH` overrides).
  There is no theme flag: the PDF always renders in light mode, and
  the web copy starts light with its own on-page toggle.
- Browser: print the page.
- Headless: emulate print media, set the viewport to the full sheet
  (794×1123), wait for any `.mermaid[data-rendered="true"] svg`, then
  `page.pdf({ preferCSSPageSize: true, printBackground: true })`.
  Serve over http (or launch Chromium with file-access flags) so the
  lazy Pele chunk next to the classic bundle loads.
  Working recipe: `ports/pdf/export.mjs` in this repository.
- From JSON: `export.mjs --input <doc.json> --out <doc.pdf> --html`
  renders a DocDocument (`{ metadata, sections[] }`, optional
  top-level `lang`) through a temporary page next to the JSON, so
  relative assets resolve from the JSON's directory.
- Static web copy: `export.mjs --html` also writes a single-file
  HTML copy next to the PDF, serialized from the rendered page
  (charts, code and diagrams already painted, fonts inlined) with
  the print layout applied on screen, plus a fixed header (brand
  left, contents and theme buttons right; the contents button
  reveals the current-section bar, expandable to every section;
  wide screens also get a mini contents list and the cover metadata
  at the sides).
  The cover page is omitted from the web copy; after the document
  title sits its first image, or an ambient visual when it has none.
  Nothing else needs to load at view time. One run produces both
  outputs.
