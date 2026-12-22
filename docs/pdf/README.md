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
- `metadata` (optional): title/subtitle/brand/authors/publishedAt/accent/extra.
- `header` (required): `title` required; optional kicker/intro/badges.
- `sections[]` (required): each section has `title?`, `id?`, `children[]`.

### Block types
- `heading` — `level`, `text`
- `paragraph` — `text`
- `list` — `ordered?`, `items[]`
- `image` — `src`, `alt`, `caption?`
- `chart` — `config` (Chart config), `caption?`
- `code` — `language`, `code`, `filename?`, `caption?`
- `table` — `headers[]`, `rows[][]`, `align?`, `caption?`
- `divider`
- `html` — raw `html`
- `mermaid` — `code`, `title?`, `caption?`

### Notes
- PDF renders light mode. Web copy can toggle themes on screen.
- Uses system Chromium/Chrome (`CHROMIUM_PATH` to override).
- Prefer starting from `ports/pdf/template.json`; see `docs/PDF.md` for full details.

