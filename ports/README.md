# Ports

One design system, one renderer, one directory per delivery target.

| Port | Source | Command | Output |
|---|---|---|---|
| `web/` | `index.html`, `app.js` | `npm run dev` / `npm run build` | `system/dist/web/` |
| `pdf/` | `export.mjs` | `npm run export` | `system/dist/exports/web.pdf` |
| `png/` | `export.mjs` | `npm run export` | `system/dist/exports/web.png` |

`system/dist/web/` is the shared artifact: PDF and PNG consume it, so a
component change reaches both without per-port edits. The examples in
`examples/` are the single source of component demonstrations. Adding a new
medium means adding one directory here.
