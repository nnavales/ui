# System

Generated artifacts and the tools that produce them. Nothing here is edited
by hand: sources live in `src/`, delivery targets live in `ports/`.

| Path | Role |
|---|---|
| `scripts/` | Four build scripts plus the token contract validator |
| `dist/` | `ui-library.css`, `ui-library.js`, `esm/`, `fonts/`, `web/`, `exports/` |

Generated and gitignored: `dist/exports/`, `dist/web/`.

There is no `tokens.json` and no token generator. CSS custom properties in
`src/styles/tokens.css` are the tokens, and the stylesheet bundle is how they
reach every medium.
