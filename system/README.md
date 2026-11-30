# System

Generated artifacts and the tools that produce them. Nothing here is edited
by hand: sources live in `src/`, delivery targets live in `ports/`.

| Path | Role |
|---|---|
| `scripts/` | Build scripts and the token contract validator |
| `dist/` | Publishable artifacts: `ui-library.css`, `ui-library.js`, `prism.js`, `echarts.js`, `esm/`, `fonts/` |

`dist/` is generated and gitignored. The catalog and its exports are not
artifacts: they live in `ports/web/dist/`, `ports/pdf/out/` and `ports/png/out/`,
also gitignored.
