---
name: ui-library-png
description: Generate PNG images with @nnavales/ui's PNG export pipeline. Use when the user asks to create a social post image, chart image, OG image, poster, or export a @nnavales/ui PNG template to PNG.
---

# UI Library PNG Export

Use this skill to create PNG assets with the `ports/png` exporter.

PNG is **template-driven**: you pick a template and fill its JSON data (not a free-form Doc model). The catalog is the template list.

## Source of truth

- `docs/png/README.md` — catalog, pipeline, options (generated).
- `docs/png/templates/<template>.md` — per-template fields and example JSON (generated).
- `docs/PNG.md` — full manual.
- `ports/png/examples/<template>.json` — source example JSON.
- `ports/png/export.mjs` — exporter behavior/flags.

## Catalog

- List templates: `ui png list` or read `docs/png/README.md`.
- Per-template reference: `docs/png/templates/<template>.md`.
- Example data: `ports/png/examples/<template>.json`.

## Workflow

1. **Discover**: run `ui png list` and pick the template that matches the request.
2. **Scaffold**: copy `ports/png/examples/<template>.json` or run `ui png create <template> --out <file.json>`.
3. **Edit**: fill only the data fields needed. Keep layout/field structure fixed.
4. **Export**: run `ui png --data <file.json> --out <file.png>`.
5. **Report**: template used, input JSON, output path, canvas/scale defaults (or overrides).

## Commands

CLI (preferred when `@nnavales/ui` is installed):

```bash
ui png list
ui png create <template> --out <file.json>
ui png --data <file.json> --out <file.png>
```

From a repo clone:

```bash
npm run png -- --data <file.json> --out <file.png>
```

Direct exporter:

```bash
node ports/png/export.mjs --data <file.json> --out <file.png>
```

## Rules

- Run from repository root when using repo scripts.
- The exporter uses Playwright + a system Chromium/Chrome binary (`CHROMIUM_PATH` can override).
- Use the template's example JSON as the base; do not invent fields.
- Keep layout order fixed; only change content/data fields.
- Templates have default canvas sizes (see `docs/PNG.md`); only pass size flags when overriding on purpose.

## Output

Return:
- template chosen,
- input JSON path,
- command run,
- output PNG path(s).
