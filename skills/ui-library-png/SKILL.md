---
name: ui-library-png
description: Generate PNG images with @nnavales/ui's PNG export pipeline. Use when the user asks to create a social post image, chart image, OG image, poster, or export a @nnavales/ui PNG template to PNG.
---

# UI Library PNG Export

Use this skill to create PNG assets with the `ports/png` exporter.

## Source of truth

- `docs/PNG.md` — templates, canvas sizes, workflow.
- `ports/png/examples/` — example JSON per template.
- `ports/png/export.mjs` — exporter behavior/flags.

## Catalog

- List templates: `ui png list` (or read `docs/PNG.md`).
- Example data per template: `ports/png/examples/<template>.json`.
- Full template reference (canvas sizes, defaults, fields): `docs/PNG.md`.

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
