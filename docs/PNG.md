# PNG posts — templates

```bash
cp ports/png/examples/chart.json ports/png/my-post.json   # then edit the fields
npm run png -- --template chart --data ports/png/my-post.json --out ports/png/out/my-post.png
```

Each template ships an example data file in `ports/png/examples/`.
Copy it, fill in the fields, export: file → PNG, direct. There is
nothing to install and no script tags to add: charts, code
highlighting and diagrams load on their own when the post needs
them. Templates are shells — they render only what the data file
provides.

## Canvas format

Most templates are `1024x576` (16:9), exported at 2048x1152 — the size
previews display without cropping. Three exceptions:

| Template | Canvas | Export |
| --- | --- | --- |
| `map` | `768x1152` (vertical) | `--width 768 --height 1152` → 1536x2304 |
| `quadrant` | `1024x1024` (square) | `--width 1024 --height 1024` → 2048x2048 |
| `open-graph` | `1200x630` | `--width 1200 --height 630 --scale 1` → 1200x630 |

## Templates

| Template | Canvas | For / what to edit |
| --- | --- | --- |
| `chart` | 16:9 | Any chart preset; horizontal bars via `bar-horizontal-stacked` with `{ name, description }` labels |
| `code` | 16:9 | Code snippets |
| `map` | vertical | Argentina choropleth; edit the title, `regions` and the fused rank + colour `list` (generated for you) |
| `quadrant` | square | Crossed axes, equal quadrants; edit `items` and the four axis-end names; an item may carry an `image` instead of the circle |
| `kpi` | 16:9 | Big number + variation (ambient background) |
| `quote` | 16:9 | Quote / testimony |
| `table` | 16:9 | Comparison table, one highlighted column |
| `timeline` | 16:9 | Horizontal milestones |
| `thread-cover` | 16:9 | Thread cover (ambient background) |
| `diagram` | 16:9 | Box-and-arrow diagrams (Mermaid flowchart source) |
| `ranking` | 16:9 | Big position numbers, no bars |
| `tierlist` | 16:9 | Square tiles per item: image or text |
| `poll` | 16:9 | Percentage bars; fill width = option percentage |
| `myth-vs-reality` | 16:9 | Two columns, VS badge on the divider |
| `open-graph` | 1200x630 | Social card (ambient background) |
| `breaking-news` | 16:9 | Breaking news (ambient background, red accent) |
| `hemicycle` | 16:9 | Parliament semicircle; edit `PARTIES` in the script |
| `market-quote` | 16:9 | Price + stats + line chart (ambient background) |
| `fact-check` | 16:9 | Verdict stamp (edit its text and accent colour) + claim + evidence |
| `pictogram` | 16:9 | Unit chart; edit `FILLED`/`TOTAL` in the script |
| `agenda` | 16:9 | Weekly grid, Monday → Sunday |

## Making a post

1. Copy the template's example from `ports/png/examples/` and give
   the copy a name (`my-post.json`).
2. Edit only the fields in that file — title, content, data and
   footer. Field names say where each thing goes; lists (ranking
   rows, poll options, agenda days, parties, map legend) are
   generated from the data, so nothing needs syncing by hand. The
   element order is fixed in every template: do not rearrange
   blocks. Colours come from the theme
   accents (`--accent-*`); change sizes only if something overflows
   or ends up too small.
3. Export (below) and check the result in `ports/png/out/`.

Templates default to `lang="es"`. Change the `lang` attribute on
`<html>` if the post is in another language.

The ambient templates above carry their background in the page
script: set `"ambient": false` in the data file for a flat
background instead.

## Exporting

```bash
npm run png -- --template chart --data ports/png/my-post.json --out ports/png/out/my-post.png
npm run png -- --template chart                 # template by name, both themes
npm run png -- --input ports/png/my-post.html --data ports/png/my-post.json --out ports/png/out/my-post.png
npm run png -- --template map --width 768 --height 1152
npm run png -- --template open-graph --width 1200 --height 630 --scale 1
```

- `--theme dark|light|both` — `both` is the default and writes
  `-dark.png` and `-light.png` next to the output.
- `--data <path>` — JSON data file for the template (see
  `ports/png/examples/`). Required for templates: without it the
  exporter exits with an error, and unknown or missing required
  fields are reported by name.
- `--scale` defaults to `2` (the 2048px exports); pass `--scale 1`
  for exact-size cards such as Open Graph.
- Output defaults to `ports/png/out/<template>.png` and is a plain
  static image: ready to publish as-is, no scripts or fonts needed
  downstream.
