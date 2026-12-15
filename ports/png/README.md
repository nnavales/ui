# PNG port: social post templates

One format for every network: a 1024x576 canvas (16:9) exported at
2048x1152, the size X/Twitter, LinkedIn and WhatsApp previews display
without cropping, so a single image works everywhere. Charts and code
blocks are the same components as on the web; only the frame
changes (`post.css` scales `--u` for feed legibility and keeps posts
flat: one background for the whole canvas, no borders, shadows or
component surfaces. Series keep the theme palette by default; a chart
can force one colour with its `palette` option). Three templates are
exceptions: `map.html` is vertical (768x1152, exported 1536x2304) with
the ranking and legend fused into a single list, `quadrant.html` is
square (1024x1024, exported 2048x2048) so all four quadrants get the
same space, and `open-graph.html` is 1200x630 (export with `--scale 1`
for the exact size). Hero-style templates (`thread-cover`, `kpi`,
`market-quote`, `breaking-news`, `open-graph`) mount the
`AmbientBackground` component directly (shader + grid layers created
in each template's script; `post.css` only places it full-bleed).

Full documentation lives in [docs/PNG.md](../../docs/PNG.md).

## Templates

| Template | For |
|---|---|
| `code.html` | Code snippets |
| `chart.html` | Charts (edit `preset`/`data` at the bottom; use `bar-horizontal-stacked` with `{ name, description }` labels for horizontal bars) |
| `map.html` | Argentina choropleth posts (vertical; edit the title, the `regions` names and the fused rank + colour list, keeping each name's colour in sync with `palette`) |
| `quadrant.html` | Quadrant charts (square; edit the title, the `items` and the four axis-end names) |
| `kpi.html` | KPI / milestone, big number (ambient) |
| `quote.html` | Quote / testimony |
| `table.html` | Comparison table |
| `timeline.html` | Timeline |
| `thread-cover.html` | Thread cover (ambient) |
| `diagram.html` | Box-and-arrow diagrams (Mermaid flowchart source) |
| `ranking.html` | Ranking (big position numbers, no bars) |
| `tierlist.html` | Tier list (square tiles: image or text per item) |
| `poll.html` | Poll results (percentage bars) |
| `myth-vs-reality.html` | Myth vs. reality |
| `open-graph.html` | Open Graph card 1200x630 (ambient) |
| `breaking-news.html` | Breaking news (ambient, red accent) |
| `hemicycle.html` | Parliament hemicycle (edit `PARTIES` in the script) |
| `market-quote.html` | Market quote with line chart (ambient) |
| `fact-check.html` | Fact-check verdict |
| `pictogram.html` | Pictogram / unit chart (edit `FILLED`/`TOTAL` in the script) |
| `agenda.html` | Weekly agenda |

To make a post, copy a template inside this directory and edit the parts
marked `EDIT:` (title, content, footer handle). Keep copies in this
directory so the relative paths to `system/dist/` and `post.css` hold.

Fixed layout: the order of elements inside every template is fixed
(listed in each file's header comment) and must not be rearranged.
The only things that may change are the `EDIT:` texts/data, data
colours, and sizes — and sizes only when something overflows or ends
up too small.

Templates never include peer tags: `ui-library.js` locates itself and
injects `echarts.js` / `prism.js` from its own folder
(`system/dist/`) the first time a chart or code block mounts, so
documents without charts never download ECharts.

## Export

```bash
npm run png -- --template code              # both themes
npm run png -- --template chart --data ports/png/my-post.json --out ports/png/out/my-post.png
npm run png -- --template chart --theme dark
npm run png -- --input ports/png/mi-post.html --out ports/png/out/mi-post.png
npm run png -- --template map --width 768 --height 1152   # vertical map canvas
npm run png -- --template quadrant --width 1024 --height 1024   # square quadrant canvas
npm run png -- --template open-graph --width 1200 --height 630 --scale 1   # exact OG size
```

Templates require `--data` (JSON; examples in `examples/`). Unknown
or missing required fields fail the export with the field names.

`--theme both` (the default) writes `-dark.png` and `-light.png` next to
the output. The canvas renders at 2x by default, so files come out at
2048x1152. Output defaults to `ports/png/out/<template>.png`.

Without `--input`/`--template` the export keeps its previous behaviour
(screenshot of the built catalog), which is what `npm run export` uses.
