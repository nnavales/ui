# Showcase — PNG posts and PDF documents

Realistic examples for both ports, ready to open and copy. Every file
in `png/` and `pdf/` here is plain data: edit the fields, export,
publish. Outputs live in `png/out/` and `pdf/out/`.

All examples here set `"lang": "es"` explicitly, except
`pdf/report-english.json`, which omits `lang` to show the default
(`"en"` in both ports).

## PNG posts (`png/`)

One example per template. Each exports in both themes by default:
`<name>-dark.png` and `<name>-light.png` in `png/out/`.

| File | Template | What it shows |
| --- | --- | --- |
| `chart.json` | `chart` | Grouped bars, two series, hex palette |
| `code.json` | `code` | TypeScript snippet with subtitle |
| `diagram.json` | `diagram` | Mermaid flowchart in `code` |
| `fact-check.json` | `fact-check` | Verdict stamp, claim, three evidence lines |
| `hemicycle.json` | `hemicycle` | Parliament seats by party (Argentina example data) |
| `kpi.json` | `kpi` | Big number, delta chip, ambient background |
| `map.json` | `map` | Argentina choropleth, fused top-10 list |
| `market-quote.json` | `market-quote` | Price, delta, stats line, line chart |
| `myth-vs-reality.json` | `myth-vs-reality` | Two columns with per-side colours |
| `open-graph.json` | `open-graph` | 1200x630 social card, exact size |
| `pictogram.json` | `pictogram` | 12 of 48 figures filled, fraction text |
| `poll.json` | `poll` | Percentage bars with token colours |
| `quadrant.json` | `quadrant` | Items with `src` image and `hideLabel`, axis end labels |
| `quote.json` | `quote` | Quote with attribution and initials |
| `ranking.json` | `ranking` | Typographic ranked list, no bars |
| `table.json` | `table` | Comparison table, highlighted column, footnote |
| `thread-cover.json` | `thread-cover` | Thread headline with pill and CTA |
| `tierlist.json` | `tierlist` | Square tiles by `src` image or `text` |
| `timeline.json` | `timeline` | Milestones with per-item dot colours |
| `breaking-news.json` | `breaking-news` | Urgency pill, timestamp, ambient background |
| `agenda.json` | `agenda` | Weekly grid with today's column highlighted |

## PDF documents (`pdf/`)

Each exports a PDF plus its static web copy (`<name>.html`) in
`pdf/out/`.

| File | What it shows |
| --- | --- |
| `informe-economico.json` | Full report: subtitle, kicker header, badges, nested sections, grouped bar chart, code, aligned table with caption, image with caption, mermaid, divider |
| `guia-rapida.json` | Short guide: ordered list, bash code block, mermaid flow |
| `report-english.json` | English document, no `lang` field (default), `accent` as a `var(--accent-sky)` token, line chart |
| `documento-tecnico.json` | Technical document: `pageBreakBefore`, raw HTML block, raw ECharts `option` chart (no preset) |

## Regenerate

From the repository root, with the global CLI (`ui`) or the clone
entry points (`node cli.mjs …` / `npm run png` / `npm run pdf`):

```bash
for f in examples/showcase/png/*.json; do
  ui png --data "$f" --out "examples/showcase/png/out/$(basename "$f" .json).png"
done

for f in examples/showcase/pdf/*.json; do
  ui pdf --data "$f" --out "examples/showcase/pdf/out/$(basename "$f" .json).pdf" --html
done
```

Single files work the same way, for example:

```bash
ui png create chart --out my-post.json        # scaffold, edit, export
ui png --data my-post.json
ui pdf create --out my-doc.json               # scaffold, edit, export
ui pdf --data my-doc.json --out my-doc.pdf --html
```

Field reference for every file here: `docs/PNG.md` and `docs/PDF.md`.
