# Architecture

Five directories, five responsibilities. Nothing crosses the boundary in the
wrong direction.

| Directory | Responsibility | Edited by hand? |
|---|---|---|
| `src/` | Sources: tokens, styles, components, public API | Yes |
| `examples/` | Component examples: variants and states | Yes |
| `ports/` | Delivery targets: web, PDF, PNG | Yes |
| `system/` | Generated artifacts and the tools that build them | No (only `scripts/`) |
| `docs/` | Documentation and licenses | Yes |
| `vendor/` | Frozen third-party files | No |

## Flow

```
src/styles/*.css + src/components/**/*.css
        → system/dist/ui-library.css
        → system/dist/web/          ← the shared artifact
        → PDF, PNG

examples/**/*.js → the catalog that renders them in ports/web/
```

`system/dist/web/` is the only built page. Every port consumes it, so a change
to a component reaches all media without per-port edits.

## Rules of the boundary

- A component never imports from `ports/`, `system/` or `docs/`.
- `examples/` imports only the public API (`ui-library`) and tokens.
- `ports/` reads `src/` or `system/dist/`; it never re-implements a component.
- `system/dist/` is disposable: `npm run build` recreates it.
- `vendor/` is copied verbatim; no local edits.

## Dependencies

Runtime: **none**. The library ships CSS and plain JS; third-party code is
vendored under `vendor/` with notices in `docs/THIRD_PARTY_NOTICES.md`.

Dev only:

| Package | Used for |
|---|---|
| `typescript` | Typecheck and ESM compilation |
| `esbuild` | Classic/browser bundles |
| `vite` | Dev server and the web port build |
| `playwright-core` | PDF and PNG exports (uses system Chromium) |

`CHROMIUM_PATH` overrides the default `/usr/bin/chromium`.

## Scripts

Four commands: `npm run dev` serves the catalog with hot reload; `npm run check`
validates the token contract and types; `npm run build` regenerates every
artifact and asserts computed sizes in a browser; `npm run export` produces PDF
and PNG from a single build. `system/scripts/run.mjs` is the only dispatcher.

The catalog in `ports/web/` renders the examples from `examples/`.
