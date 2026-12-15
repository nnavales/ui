# PNG posts — templates

```bash
ui png create chart --out my-post.json   # scaffold the example data file
# edit my-post.json fields...
ui png --data my-post.json --out my-post.png
```

Each template ships an example data file in `ports/png/examples/`.
Copy it, fill in the fields, export: file → PNG, direct. There is
nothing to install beyond the CLI (see Install below) and no script
tags to add: charts, code highlighting and diagrams load on their
own when the post needs them. Templates are shells — they render
only what the data file provides.

Run commands from the repository root (after a one-time
`npm install`) when working from a clone; the global `ui` command
works from any directory.

## Install

Globally, from GitHub: `npm install -g github:nnavales/ui` provides
the `ui` command (`ui png …`) from any directory — templates ship
inside the package, so there is nothing to clone. `--data` and
`--out` paths resolve relative to where you run it. The exporter
drives a system Chromium or Chrome binary through `playwright-core`,
which installs automatically with the CLI. The binary must already
exist on the machine (`CHROMIUM_PATH` overrides the search; on
macOS point it at the app binary, for example
`/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`).
From a clone, `npm run png` works the same.

`ui png list` shows the available templates. `ui png create <template>
[--out <file.json>] [--force]` writes (or prints) the example data
file for a template.

## Canvas format

Most templates are `1024x576` (16:9), exported at 2048x1152 — the size
previews display without cropping. Three exceptions carry their own
canvas size, applied by default so no size flags are needed:

| Template | Canvas | Export |
| --- | --- | --- |
| `map` | `768x1152` (vertical) | 1536x2304 |
| `quadrant` | `1024x1024` (square) | 2048x2048 |
| `open-graph` | `1200x630` | 1200x630 (at scale 1) |

Pass `--width`, `--height`, or `--scale` only to override a default.

Layout is fixed: the element order in every template must not
change. Only the fields in your data file change.

## Templates

| Template | Canvas | For |
| --- | --- | --- |
| `chart` | 16:9 | Any chart preset |
| `code` | 16:9 | Code snippets |
| `map` | vertical | Argentina choropleth by province |
| `quadrant` | square | 2x2 quadrant chart |
| `kpi` | 16:9 | Big number + variation (ambient background) |
| `quote` | 16:9 | Quote / testimony |
| `table` | 16:9 | Comparison table, one highlighted column |
| `timeline` | 16:9 | Horizontal milestones |
| `thread-cover` | 16:9 | Thread cover (ambient background) |
| `diagram` | 16:9 | Box-and-arrow diagrams (Mermaid flowchart source) |
| `ranking` | 16:9 | Ranked list, big position numbers |
| `tierlist` | 16:9 | Tier list; square tiles per item (image or text) |
| `poll` | 16:9 | Poll results, percentage bars |
| `myth-vs-reality` | 16:9 | Myth vs. reality, two columns |
| `open-graph` | 1200x630 | Social card (ambient background) |
| `breaking-news` | 16:9 | Breaking news (ambient background, red accent) |
| `hemicycle` | 16:9 | Parliament seat semicircle |
| `market-quote` | 16:9 | Price + stats + line chart (ambient background) |
| `fact-check` | 16:9 | Verdict stamp + claim + evidence |
| `pictogram` | 16:9 | People pictogram / unit chart |
| `agenda` | 16:9 | Weekly grid, Monday → Sunday |

## Making a post

1. Scaffold the data file:
   `ui png create <template> --out my-post.json`
   (or copy `ports/png/examples/<template>.json` by hand).
2. Edit only the fields in that file. Field names say where each
   thing goes; lists (ranking rows, poll options, agenda days,
   parties, map legend) are generated from the data.
3. Export (below) and check the result.

Templates default to `lang="en"`. Set `"lang"` in the data file
(e.g. `"es"`, `"pt-BR"`) if the post is in another language — the
content language is whatever you write in the fields. Colours come
from the theme accents
(see Colours below); change sizes only if something overflows.

## Data fields

Every data file may carry the shared fields below (only where the
template has that slot). Per-template fields follow. Unknown fields
and missing required fields fail the export with the field names,
including fields inside lists (agenda days, poll options, map
regions, and so on) and range checks such as `filled <= total` in
pictogram or `pct` between 0 and 100 in poll. Fix the JSON and
re-run.

### Shared fields

| Field | Type | Notes |
| --- | --- | --- |
| `template` | `string` | Template slug this file is for (`"chart"`, `"kpi"`, …). Required when `--template` is not passed; if both are given they must match. |
| `kicker` | `string` | Small mono label above the title |
| `title` | `string` | Post title |
| `subtitle` | `string` | Optional line under the title |
| `footer` | `[string, string]` | Exactly two entries: handle, source |
| `ambient` | `boolean` (default `true`) | Ambient background on/off. Only for `kpi`, `thread-cover`, `market-quote`, `breaking-news`, `open-graph`. |
| `lang` | `string` | Document language for this post (BCP 47, e.g. `"es"`, `"pt-BR"`). Default `"en"`. |

### Colours

Any CSS colour works wherever a colour is accepted (`#rrggbb`,
`rgb(…)`, `hsl(…)`), but theme accents adapt to dark/light
automatically. Use them by token name:

`--accent-red`, `--accent-orange`, `--accent-yellow`, `--accent-green`,
`--accent-cyan`, `--accent-sky`, `--accent-blue`, `--accent-lilac`,
`--accent-rose`

In JSON, write them as strings: `"color": "var(--accent-sky)"`.
Hex values stay fixed in both themes.

### `chart`

| Field | Type | Notes |
| --- | --- | --- |
| `preset` | `string` | Chart preset id (default `"bar"`). See Presets below. |
| `data` | `object` (required) | Preset data. For most presets: `{ labels: string[], series: [{ name, data: number[], color? }] }`. |
| `palette` | `string[]` | Series colours, in order. Omit for the theme palette. `colors` is accepted as an alias. |
| `labels` | `boolean` | Show data labels (default `true`). |
| `barWidth` | `number \| string` | Bar thickness: logical px of the 1024-wide canvas, or a percentage like `"35%"`. |

Presets usable here: `line`, `area`, `area-stacked`, `bar`,
`bar-grouped`, `bar-stacked`, `bar-horizontal-stacked`, `waterfall`,
`scatter`, `bubble`, `histogram`, `boxplot`, `quadrant`, `regression`,
`pie`, `treemap`, `sankey`, `funnel`, `heatmap-cartesian`,
`correlation-matrix`, `scatter-matrix`, `radar`, `candlestick`,
`gauge`, `map-argentina`. Horizontal bars use
`bar-horizontal-stacked` (one series = simple bars; labels may be
`{ name, description }` objects, description under the name). The
`quadrant` and `map-argentina` presets also render here, but their
own templates below fix the layouts (square canvas, vertical map),
so prefer those for posts.

When the preset has two or more series, the legend renders in the
post header, top right and aligned with the subtitle, one swatch per
series colour. Single-series charts and category presets (`pie`,
`funnel`, `treemap`, `sankey`, `gauge`, `candlestick`, and similar)
show no legend: their own labels carry the names.

### `code`

| Field | Type | Notes |
| --- | --- | --- |
| `code` | `string` (required) | Source text (multiline). |
| `language` | `string` | Prism grammar id, e.g. `"javascript"` (default), `"typescript"`, `"python"`. |

### `map`

| Field | Type | Notes |
| --- | --- | --- |
| `regions` | `{ name, value }[]` (required) | One entry per province; `name` is the province (accents optional), `value` is the winning name. |
| `list` | `{ name, color }[]` (required) | Fused ranking + legend, in rank order. `color` should be the colour `palette` assigns that name (see below). |
| `heading` | `string` | List heading (default `"TOP 10 NACIONAL"`). |
| `palette` | `string[]` | One colour per distinct name, **in first-appearance order in `regions`** — this order decides the map fills. |

Template-owned (not data): map placement and size.

### `quadrant`

`data` (required) is an object:

| Field | Type | Notes |
| --- | --- | --- |
| `data.items` | `{ name, x, y, size?, src?, hideLabel? }[]` (required) | `x`/`y` signs place the item in a quadrant. `size` is the circle diameter in logical px. `src` (URL or data URI) replaces the circle; relative paths resolve against the data file's folder. `hideLabel: true` hides the name. |
| `data.xAxis` | `{ left?, right?, min?, max? }` | End labels and optional range. |
| `data.yAxis` | `{ top?, bottom?, min?, max? }` | End labels and optional range. |
| `labels` | `boolean` | Show item names (default `true`). |

Without `min`/`max`, ranges are computed symmetric from the items.
The plot area is always square, so quadrants share space equally.

### `kpi`

| Field | Type | Notes |
| --- | --- | --- |
| `label` | `string` (required) | Metric name above the number. |
| `value` | `string \| number` (required) | The big number, formatted as text. |
| `support` | `string` | Line under the number. |
| `delta` | `string` | Variation chip text. |
| `deltaTone` | `"up" \| "down"` | Chip colour (green/red). Default `"up"`. |

### `quote`

| Field | Type | Notes |
| --- | --- | --- |
| `quote` | `string` (required) | The quote text. |
| `name` | `string` (required) | Attribution name. |
| `role` | `string` | Role/organisation line. |
| `initials` | `string` | Avatar monogram (e.g. `"AB"`). |

### `table`

| Field | Type | Notes |
| --- | --- | --- |
| `headers` | `string[]` (required) | Column titles. The second column renders highlighted. |
| `rows` | `string[][]` (required) | One array per row, one cell per header. First cell is the row label. |
| `note` | `string` | Footnote under the table. |

### `timeline`

| Field | Type | Notes |
| --- | --- | --- |
| `items` | `{ date, title, text, color? }[]` (required) | Left to right. `color` is the dot colour; omitted cycles red/sky/lilac/yellow. |

### `thread-cover`

| Field | Type | Notes |
| --- | --- | --- |
| `title` | `string` (required) | Cover headline. |
| `pill` | `string` | Kicker pill above the title. |
| `support` | `string` | Line under the title. |
| `handle` | `string` | Bottom-left handle (mono). |
| `cta` | `string` | Bottom-right call to action, e.g. `"Swipe →"`. |

### `diagram`

| Field | Type | Notes |
| --- | --- | --- |
| `code` | `string` (required) | Mermaid flowchart code. `flowchart LR` goes left→right, `TD` goes top→down. |

### `ranking`

| Field | Type | Notes |
| --- | --- | --- |
| `rows` | `{ name, value }[]` (required) | Rendered in array order as positions 1…n. `value` is text shown at the right. |

### `tierlist`

| Field | Type | Notes |
| --- | --- | --- |
| `rows` | `{ tier, color, tiles }[]` (required) | Top to bottom as given. `tier` is the row label letter, `color` its background (CSS colour). |
| `rows[].tiles` | `{ text } \| { src }` | `src` wins when both are present. Relative `src` paths resolve against the data file's folder; absolute URLs and data URIs work as-is. |

### `poll`

| Field | Type | Notes |
| --- | --- | --- |
| `options` | `{ label, pct, color? }[]` (required) | `pct` is a number 0–100; bar width follows it. `color` omitted cycles red/sky/lilac/yellow. |
| `note` | `string` | Technical note (sample, date, …). |

### `myth-vs-reality`

| Field | Type | Notes |
| --- | --- | --- |
| `mito` | `{ statement, support?, color? }` (required) | Left column. `color` recolours its tag and top rule (default red). |
| `realidad` | `{ statement, support?, color? }` (required) | Right column (default green). |

### `open-graph`

| Field | Type | Notes |
| --- | --- | --- |
| `title` | `string` (required) | Card headline. |
| `pill` | `string` | Site pill above the title. |
| `description` | `string` | Support line under the title. |
| `media` | `string` | Label inside the image placeholder box (text only — the box is a placeholder, not an image). |
| `handle` | `string` | Footer handle. |
| `site` | `string` | Footer site name. |

### `breaking-news`

| Field | Type | Notes |
| --- | --- | --- |
| `title` | `string` (required) | Headline. |
| `pill` | `string` | Urgency pill (default in example: `ÚLTIMA HORA`). |
| `time` | `string` | Timestamp at the top right. |
| `support` | `string` | Line under the headline. |
| `source` | `string` | Source line above the footer. |

### `hemicycle`

| Field | Type | Notes |
| --- | --- | --- |
| `parties` | `{ name, seats, color }[]` (required) | Left to right. `seats` is a non-negative integer per party; total and row count are computed. `color` is any CSS colour. |

### `market-quote`

| Field | Type | Notes |
| --- | --- | --- |
| `price` | `string` (required) | Big price text, formatted as you want it shown. |
| `chart` | `{ labels, series }` (required) | Line series data (same shape as `chart.data`). The axis minimum is fixed by the template so steps stay even. |
| `delta` | `string` | Variation chip text. |
| `deltaTone` | `"up" \| "down"` | Chip colour. Default `"up"`. |
| `stats` | `string` | Open / high / low line, monospace. |

### `fact-check`

| Field | Type | Notes |
| --- | --- | --- |
| `verdict` | `string` (required) | Stamp text, e.g. `"FALSO"`, `"VERDADERO"`. |
| `claim` | `string` (required) | The claim being checked, verbatim. |
| `verdictColor` | `string` | Stamp and quote-rule colour (default red). Suggestions: `"var(--accent-red)"` false, `"var(--accent-green)"` true, `"var(--accent-yellow)"` unclear. |
| `verdictSub` | `string` | Line under the stamp. |
| `evidence` | `string[]` | Bullet lines under the claim. |
| `source` | `string` | Sources/date line. |

### `pictogram`

| Field | Type | Notes |
| --- | --- | --- |
| `filled` | `number` (required) | How many figures are highlighted. Keep `filled <= total`. |
| `total` | `number` (required) | Total figures in the grid. |
| `cols` | `number` | Columns in the grid (default `12`); rows are `ceil(total / cols)`. |
| `fraction` | `string` | Big fraction text at the left, e.g. `"1 de cada 4"`. |
| `note` | `string` | Line under the grid. |

### `agenda`

| Field | Type | Notes |
| --- | --- | --- |
| `days` | `{ label, number, today?, events }[]` (required) | Monday → Sunday as given. `today: true` highlights that column. |
| `days[].events` | `{ time, text }[]` | Time shown above each event text. Empty array for a free day. |

## Exporting

```bash
ui png --data my-post.json --out my-post.png
npm run png -- --template chart --data ports/png/my-post.json --out ports/png/out/my-post.png
npm run png -- --data ports/png/examples/map.json --out ports/png/out/map.png
```

`map`, `quadrant`, and `open-graph` use their own canvas sizes by
default. No `--width` or `--height` flags are needed for them.

- `--data <path>` — JSON data file for the template (see
  `ports/png/examples/`). Required for templates: without it the
  exporter exits with an error, and unknown or missing required
  fields are reported by name. Keep the JSON valid (quoted keys
  and strings, no trailing commas) — syntax errors are reported
  before rendering. The data can also be passed directly:
  `--data '{...}'` (inline JSON), `--data -` (stdin), or a
  positional `.json` file (`ui png my-post.json`). Its `template`
  field selects the template; `--template` must match it if both
  are given.
- `--input <file.html>` renders a custom template file instead of a
  built-in one; `--selector <css>` defaults to `.post`.
- `--theme dark|light|both` — `both` is the default and writes
  `-dark.png` and `-light.png` next to the output.
- `--scale` defaults to `2` (the 2048px exports); Open Graph
  defaults to `1` for its exact 1200x630 card. Pass `--scale` to
  override either default.
- Output defaults to `ports/png/out/<template>.png` (or `./out/`
  when running the global CLI outside the repo) and is a plain
  static image: ready to publish as-is, no scripts or fonts needed
  downstream.
