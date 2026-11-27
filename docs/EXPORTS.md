# Exports

Every medium renders the same component CSS. There is no separate PDF
or PNG implementation. Each port has its own directory under
`ports/`; see `ports/README.md`.

## Web / Static HTML / Responsive — `ports/web/`

Source: `ports/web/index.html`. Development: `npm run dev` (Vite, hot reload).
`npm run build` produces `system/dist/web/` and asserts sizes in a browser.

## PDF — `ports/pdf/`

```bash
npm run export
# custom:
node ports/pdf/export.mjs --input system/dist/web/index.html --out out.pdf --theme light
```

Uses Chromium with `@media print`, `@page { size: A4; margin: 15mm }` and
`--u: 1mm`. Override `CHROMIUM_PATH` if Chromium is not at `/usr/bin/chromium`.

## PNG — `ports/png/`

```bash
npm run export
# custom:
node ports/png/export.mjs --width 1920 --scale 3 --out out.png
```

Rasterization density is an export setting (`deviceScaleFactor`), never a
token. The page layout is unchanged.

## Dashboards

Web components plus `Chart`, with `data-density="compact"` when data density
calls for it. Export with the same PDF/PNG commands.

## Verification

```bash
npm run check          # static contract + typecheck
npm run build          # artifacts + browser assertions
npm run export         # PDF and PNG
```
