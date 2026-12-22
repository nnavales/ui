# Architecture

| Directory | What lives there | Hand-edited |
|---|---|---|
| `src/` | Tokens, styles, components, public API | Yes |
| `examples/` | Stories consumed by the catalog | Yes |
| `ports/` | Delivery targets: web, PDF, PNG, React wrappers | Yes |
| `system/` | Generated artifacts, build scripts | Only `scripts/` |
| `docs/` | This documentation and license texts | Yes |
| `vendor/` | Frozen third-party files | No |

## Boundary rules

- A component never imports from `ports/`, `system/` or `docs/`.
- `examples/` imports only the public API (`@nnavales/ui`).
- `ports/` reads `src/` or `system/dist/`; it never re-implements a component.
- `system/dist/` is disposable and gitignored (`npm run dist` recreates it).
- `vendor/` is never edited by hand. Prebuilt files are copied verbatim;
  modular sources are bundled by `build-vendor.mjs`.

Adding a component means a CSS file, a TS file when it needs behavior, one
export line in `src/internal/exports.ts`, and a story in `examples/`.
Directories are discovered automatically; no manifest needs editing.

## Build flow

```
src/styles/*.css + src/components/**/*.css
        -> system/dist/ui-library.css
        -> ports/web/dist/          <- the shared artifact
        -> PDF, PNG

examples/**/*.js -> the catalog rendered by ports/web/
```

`ports/web/dist/` is the only built page. Every port consumes it, so a
component change reaches all media without per-port edits.

Token sources:

| File | Role |
|---|---|
| `src/styles/tokens.css` | The scale (`--u`) and every derived size token |
| `src/styles/themes.css` | Dark and light color values |
| `src/styles/print.css` | `@page` rules and print overrides |

There is no token generator file. The CSS bundle already contains the tokens
(`@import "@nnavales/ui/styles.css"`); there is no separate token entry point.

## Dependencies

Runtime: none. Third-party code ships vendored as optional peers
(`prism.js`, `echarts.js`) plus Pele's lazy ESM build under
`system/dist/pele-esm/`, with notices in
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

Dev only:

| Package | Used for |
|---|---|
| `typescript` | Typecheck and ESM compilation |
| `esbuild` | Classic/browser bundles |
| `vite` | Dev server and the web port build |
| `playwright-core` | Browser checks, PDF and PNG exports |

`CHROMIUM_PATH` overrides the default `/usr/bin/chromium`.

Vendor sources canonical in `vendor/` (never edited), regenerated into
`system/dist/` by `npm run build`; do not hand-edit generated files.
`llms.txt`, `docs/components/`, and `docs/recipes/` are also generated;
edit `system/content/` or the generator, then run `npm run build:llms`.
PrismJS 1.29.0 is a curated set; load order is in
`vendor/prism/load-order.json`.

| File |
|---|
| `vendor/echarts/echarts.min.js` |
| `vendor/pele/pele.global.js` (reference; not shipped) |
| `vendor/pele-esm/` (lazy ESM build, shipped) |
| `vendor/prism/load-order.json` |
| `vendor/prism/prism-*.min.js` (37 files) |

ECharts ships as the vendored prebuilt copied verbatim. A modular bundle
was measured and rejected: it weighed the same gzip because Chart paints
almost every series type and core plus ZRender dominates the weight.

Pele ships only the lazy ESM build under `system/dist/pele-esm/`; the
component imports the lazy entry so each diagram type loads on demand.
The global build stays in `vendor/` as the canonical reference and is
not copied to `dist`.

## Scripts

`system/scripts/run.mjs` is the only dispatcher.

| Command | What it does |
|---|---|
| `npm run dev` | Serves the catalog with hot reload |
| `npm run check` | Validates tokens, locale and types |
| `npm test` | Rebuilds, checks the API freeze and LLM docs, then runs the browser suite in `tests/` |
| `npm run build:api` | Regenerates `apps/docs/src/api*.json` from sources |
| `npm run api:freeze` | Checks the frozen API hashes; `npm run api:freeze -- update` refreshes them after review |
| `npm run build:llms` | Regenerates `llms.txt`, `docs/components/`, and `docs/recipes/` from API JSON and curated content |
| `npm run llms:check` | Verifies generated LLM docs are up to date |
| `npm run build` | Regenerates every artifact and asserts computed sizes in a browser |
| `npm run export` | Produces PDF and PNG from the built catalog |
| `npm run png` | Produces social post PNGs (2048x1152, both themes) from `ports/png/` templates |
| `npm run dist` | Builds only publishable artifacts (no browser, no catalog) |

PDF and PNG render the same built page with `@media print`, `@page`
A4 with 15mm margins and `--u: 1mm`. Raster density is an export
setting (`deviceScaleFactor`), never a token. Override with:

```bash
node ports/pdf/export.mjs --input ports/web/dist/index.html --out out.pdf --theme light
node ports/png/export.mjs --width 1920 --scale 3 --out out.png
```

The tarball contains only `docs/`, `system/dist/` and `vendor/`.
`system/dist/` is disposable; the catalog and exports live under `ports/`.
