# PDF documents — `Doc`

```bash
ui pdf create --out my-doc.json   # scaffold the example data file
# edit my-doc.json fields...
ui pdf --data my-doc.json --out my-doc.pdf --html
```

Copy the template data file, fill in the fields, export: file → PDF
(plus the static web copy with `--html`), direct. There is nothing
to install beyond the CLI (see Install below) and no script tags to
add for file export: charts, code highlighting and diagrams load on
their own when the document needs them.

Run commands from the repository root (after a one-time
`npm install`) when working from a clone; the global `ui` command
works from any directory.

## Install

Globally, from GitHub: `npm install -g github:nnavales/ui` provides
the `ui` command (`ui pdf …`) from any directory — templates ship
inside the package, so there is nothing to clone. `--data` and
`--out` paths resolve relative to where you run it. The exporter
drives a system Chromium or Chrome binary through `playwright-core`,
which installs automatically with the CLI. The binary must already
exist on the machine (`CHROMIUM_PATH` overrides the search; on
macOS point it at the app binary, for example
`/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`).
From a clone, `npm run pdf` works the same.

`ui pdf create [--out <file.json>] [--force]` writes (or prints) the
example data file with every field to fill in.

## Page format

Fixed by the library: A4, full-bleed unnumbered cover, page-number
footer on content pages. Opt out of the footer only:

```css
:root { --page-footer: none; }
```

## Data fields

A data file is one DocDocument: `{ header, sections[], metadata? }`
plus the shared fields below. `header` (with its `title`) and
`sections` are required on every document. `metadata` is optional:
without it the cover shows only the header title. Unknown fields and
missing required fields fail the export with the field names,
including fields inside sections and blocks — fix the JSON and
re-run.

- `sections[]`: `{ id?, title?, children[] }`, nestable without limit.
  Sections without `id` get a generated anchor (`sec-2-1`, by position)
  so internal links always resolve.

### Shared fields

| Field | Type | Notes |
| --- | --- | --- |
| `lang` | `string` | Document language (BCP 47, e.g. `"es"`, `"pt-BR"`). Default `"en"`. |

### Colours

`metadata.accent` accepts a hex colour (`"#236da3"`) or a theme
accent token, written as a string: `"var(--accent-sky)"`. Tokens
resolve from the theme at render time; hex stays fixed.

`--accent-red`, `--accent-orange`, `--accent-yellow`, `--accent-green`,
`--accent-cyan`, `--accent-sky`, `--accent-blue`, `--accent-lilac`,
`--accent-rose`

### Metadata

Optional. Cover extras only: brand or logo, subtitle, authors, date,
web panel extras, accent, and the web copy hero image. The document
title itself lives in `header.title`, and the print cover takes its
title from there, so nothing repeats.

| Field | Type | Notes |
| --- | --- | --- |
| `subtitle?` | `string` | Continues the header title on the print cover, secondary color, joined with `": "` |
| `brand?` | `string` | Text mark, shown only when `logo` is absent |
| `logo?` | `string` (src) | Image mark; replaces `brand` entirely |
| `cover?` | `string` (src) | Cover image for the web copy hero. Body images are never reused as hero; without `cover` the hero is the ambient visual |
| `authors?` | `{ name: string; role?: string }[]` | Stacked, one line per author |
| `publishedAt?` | `string` | Free-form date text |
| `extra?` | `Record<string, string>` | Additional key-values shown in the web copy metadata panel, in order |
| `accent?` | `string` | Cover ambient color (hex or `var(--accent-*)` token); default is the theme accent |

### Header

Required opening block after the cover, outside the sections. Its
title is the document title everywhere: print cover, web copy
heading, and browser tab.

| Field | Type | Notes |
| --- | --- | --- |
| `kicker?` | `string` | Small caps label above the title |
| `title` | `string` (required) | Document title. Also rendered as the print cover title |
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
  `palette` series colours (`colors` is also accepted), `card`,
  `className`, `controls`.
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

```bash
ui pdf --data my-doc.json --out my-doc.pdf --html
npm run pdf -- --data ports/pdf/template.json --out ports/pdf/out/doc.pdf --html
```

- `--data <path>` — JSON DocDocument for the export (see the
  scaffold from `ui pdf create`). Unknown or missing required fields
  are reported by name, including inside sections and blocks. Keep
  the JSON valid (quoted keys and strings, no trailing commas);
  syntax errors are reported before rendering. The data can also be
  passed directly: `--data '{...}'` (inline JSON), `--data -`
  (stdin), or a positional file (`ui pdf my-doc.json`).
- `--input <doc.json|page.html>` renders an existing HTML page
  instead of JSON data. `--data` and `--input` cannot be combined.
- `--out <file.pdf>` defaults to `ports/pdf/out/web.pdf`. `--html`
  also writes a single-file web copy next to the PDF
  (`<name>.html`): serialized from the rendered page (charts, code
  and diagrams already painted, fonts inlined) with the print layout
  applied on screen, plus a fixed header (brand left, contents and
  theme buttons right; the contents button reveals the current-section
  bar, expandable to every section; wide screens also get a mini
  contents list and the cover metadata at the sides). The cover page
  is omitted from the web copy; after the document title sits its
  first image, or an ambient visual when it has none. Nothing else
  needs to load at view time. One run produces both outputs.
- There is no theme flag: the PDF always renders in light mode, and
  the web copy starts light with its own on-page toggle.
- Browser: print the page. Headless library pages: emulate print
  media, set the viewport to the full sheet (794×1123), wait for any
  `.mermaid[data-rendered="true"] svg`, then
  `page.pdf({ preferCSSPageSize: true, printBackground: true })`.
  Serve over http (or launch Chromium with file-access flags) so the
  lazy Pele chunk next to the classic bundle loads. Working recipe:
  `ports/pdf/export.mjs` in this repository.
- Relative assets in a JSON document resolve from the JSON file's
  directory: the exporter renders it through a temporary page placed
  next to the JSON.

## Library API

```html
<link rel="stylesheet" href="@nnavales/ui/pdf.css" />
<script src="@nnavales/ui/pdf.js"></script>
<div id="doc"></div>
```

```js
UI.Doc.mount(document.getElementById("doc"), {
  metadata: {
    subtitle: "A new measure and early evidence",
    authors: [{ name: "Maxim Massenkoff" }, { name: "Peter McCrory" }],
    publishedAt: "March 5, 2026",
  },
  header: { title: "Labor market impacts of AI" },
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

ESM: `import { Doc } from "@nnavales/ui"`, same call.
`Doc.render(doc)` returns the `<main class="page">` element instead
of appending it.
