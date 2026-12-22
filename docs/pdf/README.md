# PDF export catalog

Reference for `@nnavales/ui` PDF export. PDF is document-model driven (Doc JSON) or HTML input rendered through the exporter.

## Pipeline

1. **Scaffold**: `ui pdf create --out <doc.json>` (or copy `ports/pdf/template.json`).
2. **Edit document**: fill `metadata`, `header`, `sections[]` with supported blocks.
3. **Export**: `ui pdf --data <doc.json> --out <file.pdf>`.
4. **Optional web copy**: add `--html`.

## Commands

```bash
ui pdf create --out <doc.json>
ui pdf --data <doc.json> --out <file.pdf>
ui pdf --data <doc.json> --out <file.pdf> --html
# repo:
npm run pdf -- --data <doc.json> --out <file.pdf>
# direct:
node ports/pdf/export.mjs --input <doc.json> --out <file.pdf>
```

## Options / modes

| Option | Notes |
| --- | --- |
| `--data <file.json|file.html>` | Input doc JSON or HTML (also positional). |
| `--input <file.json|file.html>` | Explicit input path. |
| `--out <file.pdf>` | Output PDF path. |
| `--html` | Also emit static web copy. |
| `--force` | Overwrite (for create). |

## Document model

### Top-level
- `lang?` (string, BCP 47, default `en`).
- `metadata?` (object): `subtitle?`, `brand?`, `logo?`, `cover?`, `authors?[]` (`name`, `role?`), `publishedAt?`, `extra?` (record string:string), `accent?` (hex or `var(--accent-*)`).
- `header` (required): `title` required; optional `kicker?`, `intro?`, `badges?[]`.
- `sections[]` (required): section has `id?`, `title?`, `children[]` (blocks or nested sections).

### Block types (all support `pageBreakBefore?: boolean`)
- `heading` — `level: 2|3`, `text`
- `paragraph` — `text`
- `list` — `items[]`, `ordered?`
- `image` — `src`, `alt`, `caption?`
- `chart` — `config` (Chart config), `caption?`
- `code` — `language`, `code`, `filename?`, `caption?`
- `table` — `headers[]`, `rows[][]`, `align?` (`left|right` per column), `caption?`
- `divider`
- `html` — `html` (raw markup), `title?`, `caption?`
- `mermaid` — `code`, `title?`, `caption?`

### Inline links
- Text fields support `[label](target)`.
- Allowed targets: `http(s)://...`, `mailto:...`, `#anchor`. Anything else stays literal text.

### Chart config in PDF
- Preset form: `{ preset, data, ... }` plus common options (`title`, `description`, `legend`, `expand`, `labels`, `barWidth`, `palette/colors`, `card`, `className`, `controls`).
- Raw form: `{ option: { ... } }` (full ECharts option).

## Notes
- PDF renders light mode. Web copy can toggle themes on screen.
- Uses system Chromium/Chrome (`CHROMIUM_PATH` to override).
- Export fails on unknown/missing required fields (including nested blocks) with field names.
- Charts support all Chart presets via `config.preset` (+ data/options) or raw `config.option`; Mermaid is supported via `mermaid` blocks. Chart layout is normalized in PDF/web copy (same fixed layout).
- Prefer adding context labels to media/figures: `caption` on `image`/`chart`/`code`/`table`; `title` + `caption` on `mermaid`/`html`; chart title via `config.title`. Use them whenever they help reading.
- Prefer starting from `ports/pdf/template.json`; see `docs/PDF.md` for full manual.

