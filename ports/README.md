# Ports

One design system, one renderer, one directory per delivery target.

| Port | Source | Command | Output |
|---|---|---|---|
| `web/` | `index.html`, `app.js` | `npm run dev` / `npm run build` | `ports/web/dist/` |
| `pdf/` | `export.mjs` | `npm run export` | `ports/pdf/out/web.pdf` |
| `png/` | `export.mjs` | `npm run export` (catalog), `npm run png -- --template code` (posts) | `ports/png/out/` |
| `react/` | `src/*.tsx` wrappers over the built ESM engine | `npm run build:react`, demo via `npm run dev:react` | `ports/react/dist/` |

`ports/web/dist/` is the shared artifact: PDF and PNG consume it, so a
component change reaches both without per-port edits. The examples in
`examples/` are the single source of component demonstrations. Adding a new
medium means adding one directory here.

PNG social-post templates (creation, fixed layout, export flags) are
documented in [docs/PNG.md](../docs/PNG.md).
