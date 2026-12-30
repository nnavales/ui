---
name: ui-library-pdf
description: Generate PDF and static HTML document copies with @nnavales/ui's Doc export pipeline. Use when the user asks to create a report, document, printable PDF, static HTML doc, or export Doc/PdfCover content.
---

# UI Library PDF Export

Use this skill to create PDF documents with the `ports/pdf` exporter.

PDF is **document-model driven**: you build a Doc JSON (metadata/header/sections/blocks) or provide HTML, then export. It is not template-catalog driven like PNG.

## Source of truth

Read local bundled files first (no network):

1. `context/pdf/README.md` — pipeline, options, document model.
2. `context/PDF.md` — full manual.
3. `context/template.json` — starter document.

If `context/` is missing (running inside this repo/package), use:
- `docs/pdf/README.md`, `docs/PDF.md`, `ports/pdf/template.json`.

## Catalog / starting points

- Read `context/pdf/README.md` for pipeline/options.
- Base template: `context/template.json` (`ui pdf create --out <doc.json>`).
- Supported block types and document model: see `context/pdf/README.md` and `context/PDF.md`.

## Workflow

1. **Start**: scaffold with `ui pdf create --out <doc.json>` or copy `ports/pdf/template.json`.
2. **Edit**: fill metadata/header/sections using supported Doc blocks (heading, paragraph, list, image, chart, code, table, divider, html, mermaid). Keep structure valid.
3. **Export**: run `ui pdf --data <doc.json> --out <file.pdf>` (add `--html` if a web copy is also needed).
4. **Report**: input path, command, output PDF path, assumptions/defaults.

## Commands

CLI (preferred when `@nnavales/ui` is installed):

```bash
ui pdf create --out <doc.json>
ui pdf --data <doc.json> --out <file.pdf>
ui pdf --data <doc.json> --out <file.pdf> --html
```

From a repo clone:

```bash
npm run pdf -- --data <file.json|file.html> --out <file.pdf>
```

Direct exporter:

```bash
node ports/pdf/export.mjs --input <file.json|file.html> --out <file.pdf>
```

Use `ui pdf --help` or read `ports/pdf/export.mjs` for supported flags.

## Rules

- Run from repository root.
- The exporter uses Playwright + a system Chromium/Chrome binary (`CHROMIUM_PATH` can override).
- Keep content in the Doc/PdfCover structure; do not invent unsupported fields.
- Prefer `ports/pdf/template.json` as the starting point for new documents.
- Charts support all Chart presets via `config.preset` (+ data/options) or raw `config.option`; Mermaid is supported via `mermaid` blocks. Chart layout is normalized/fixed in PDF and web copy.
- Prefer adding context labels to media/figures: media blocks (`image`, `chart`, `code`, `table`, `mermaid`, `html`) support `title` and/or `caption`; chart also supports `config.title`. Use them whenever they help reading.

## Output

Return:
- input file path,
- command run,
- output PDF path,
- assumptions/defaults used.
