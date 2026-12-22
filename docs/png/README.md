# PNG export catalog

Template catalog for `@nnavales/ui` PNG export. PNG is template/data-driven: pick a template, fill its JSON data, export.

## Pipeline

1. **Discover template**: `ui png list` or this catalog.
2. **Scaffold data**: `ui png create <template> --out <file.json>` (or copy `ports/png/examples/<template>.json`).
3. **Edit data**: change content fields only; keep template structure/order.
4. **Export**: `ui png --data <file.json> --out <file.png>`.
5. **Optional overrides**: theme/scale/size/input selector only when needed.

## Commands

```bash
ui png list
ui png create <template> --out <file.json>
ui png --data <file.json> --out <file.png>
# repo:
npm run png -- --data <file.json> --out <file.png>
# direct:
node ports/png/export.mjs --data <file.json> --out <file.png>
```

## Options / modes

| Option | Notes |
| --- | --- |
| `--data <file.json>` | JSON file, inline JSON, or `-` for stdin. |
| `--template <name>` | Template name (can also come from JSON `template`). |
| `--out <file.png>` | Output path. |
| `--theme dark|light|both` | Theme export mode. |
| `--scale N` | Export scale. |
| `--width N --height N` | Override canvas size. |
| `--input <file.html>` | Render raw HTML instead of template data. |
| `--selector <css>` | Capture selector (default `.post`). |

## Templates (catalog)

| Template | Use | Canvas | Reference |
| --- | --- | --- | --- |
| `agenda` | Weekly agenda grid | 1024x576 (16:9), export 2048x1152 (scale 2) | [templates/agenda.md](templates/agenda.md) |
| `breaking-news` | Breaking news headline | 1024x576 (16:9), export 2048x1152 (scale 2) | [templates/breaking-news.md](templates/breaking-news.md) |
| `chart` | Any chart preset | 1024x576 (16:9), export 2048x1152 (scale 2) | [templates/chart.md](templates/chart.md) |
| `code` | Code snippet | 1024x576 (16:9), export 2048x1152 (scale 2) | [templates/code.md](templates/code.md) |
| `diagram` | Box-and-arrow diagram | 1024x576 (16:9), export 2048x1152 (scale 2) | [templates/diagram.md](templates/diagram.md) |
| `fact-check` | Fact-check verdict | 1024x576 (16:9), export 2048x1152 (scale 2) | [templates/fact-check.md](templates/fact-check.md) |
| `hemicycle-argentina` |  | 1024x576 (16:9), export 2048x1152 (scale 2) | [templates/hemicycle-argentina.md](templates/hemicycle-argentina.md) |
| `hemicycle` | Parliament seat semicircle. Supports manual seat distribution via `rows` (rows sorted by size; each row spans full semicircle, spacing adjusts per row). | 1024x576 (16:9), export 2048x1152 (scale 2) | [templates/hemicycle.md](templates/hemicycle.md) |
| `kpi` | Big number / milestone | 1024x576 (16:9), export 2048x1152 (scale 2) | [templates/kpi.md](templates/kpi.md) |
| `map` | Argentina choropleth by province | 768x1152 (vertical), export 1536x2304 | [templates/map.md](templates/map.md) |
| `market-quote` | Price, variation and line chart | 1024x576 (16:9), export 2048x1152 (scale 2) | [templates/market-quote.md](templates/market-quote.md) |
| `myth-vs-reality` | Myth vs. reality columns | 1024x576 (16:9), export 2048x1152 (scale 2) | [templates/myth-vs-reality.md](templates/myth-vs-reality.md) |
| `open-graph` | Social card (Open Graph) | 1200x630, export 1200x630 (scale 1) | [templates/open-graph.md](templates/open-graph.md) |
| `pictogram` | People pictogram / unit chart | 1024x576 (16:9), export 2048x1152 (scale 2) | [templates/pictogram.md](templates/pictogram.md) |
| `poll` | Poll results bars | 1024x576 (16:9), export 2048x1152 (scale 2) | [templates/poll.md](templates/poll.md) |
| `quadrant` | 2x2 quadrant chart | 1024x1024 (square), export 2048x2048 | [templates/quadrant.md](templates/quadrant.md) |
| `quote` | Quote / testimony | 1024x576 (16:9), export 2048x1152 (scale 2) | [templates/quote.md](templates/quote.md) |
| `ranking` | Ranked list, big numbers | 1024x576 (16:9), export 2048x1152 (scale 2) | [templates/ranking.md](templates/ranking.md) |
| `table` | Comparison table | 1024x576 (16:9), export 2048x1152 (scale 2) | [templates/table.md](templates/table.md) |
| `thread-cover` | Thread cover headline | 1024x576 (16:9), export 2048x1152 (scale 2) | [templates/thread-cover.md](templates/thread-cover.md) |
| `tierlist` | Tier list tiles | 1024x576 (16:9), export 2048x1152 (scale 2) | [templates/tierlist.md](templates/tierlist.md) |
| `timeline` | Horizontal timeline | 1024x576 (16:9), export 2048x1152 (scale 2) | [templates/timeline.md](templates/timeline.md) |

