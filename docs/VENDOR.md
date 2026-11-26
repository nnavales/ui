# Vendor sources

Third-party sources are canonical in `vendor/`. Never edit them.
Generated artifacts under `dist/` come from these files and from first-party CSS/JS.
Regenerate them with `npm run build:vendor`, `npm run build:js` and `npm run build:css`; do not hand-edit them.
A curated set of PrismJS 1.29.0 components is kept; load order is in `vendor/prism/load-order.json`.

## Canonical files

| File |
|---|
| `vendor/echarts/echarts.min.js` |
| `vendor/prism/load-order.json` |
| `vendor/prism/prism-bash.min.js` |
| `vendor/prism/prism-c.min.js` |
| `vendor/prism/prism-clike.min.js` |
| `vendor/prism/prism-core.min.js` |
| `vendor/prism/prism-cpp.min.js` |
| `vendor/prism/prism-csharp.min.js` |
| `vendor/prism/prism-css.min.js` |
| `vendor/prism/prism-diff.min.js` |
| `vendor/prism/prism-docker.min.js` |
| `vendor/prism/prism-git.min.js` |
| `vendor/prism/prism-go.min.js` |
| `vendor/prism/prism-graphql.min.js` |
| `vendor/prism/prism-http.min.js` |
| `vendor/prism/prism-ini.min.js` |
| `vendor/prism/prism-java.min.js` |
| `vendor/prism/prism-javadoclike.min.js` |
| `vendor/prism/prism-javascript.min.js` |
| `vendor/prism/prism-jsdoc.min.js` |
| `vendor/prism/prism-json.min.js` |
| `vendor/prism/prism-jsx.min.js` |
| `vendor/prism/prism-less.min.js` |
| `vendor/prism/prism-markdown.min.js` |
| `vendor/prism/prism-markup-templating.min.js` |
| `vendor/prism/prism-markup.min.js` |
| `vendor/prism/prism-php.min.js` |
| `vendor/prism/prism-python.min.js` |
| `vendor/prism/prism-regex.min.js` |
| `vendor/prism/prism-rust.min.js` |
| `vendor/prism/prism-scss.min.js` |
| `vendor/prism/prism-shell-session.min.js` |
| `vendor/prism/prism-sql.min.js` |
| `vendor/prism/prism-toml.min.js` |
| `vendor/prism/prism-tsx.min.js` |
| `vendor/prism/prism-typescript.min.js` |
| `vendor/prism/prism-uri.min.js` |
| `vendor/prism/prism-xml-doc.min.js` |
| `vendor/prism/prism-yaml.min.js` |
| `vendor/simplebar/simplebar.css` |
| `vendor/simplebar/simplebar.min.js` |

Total: 41 files.

Licenses and notices live in `licenses/` and `docs/THIRD_PARTY_NOTICES.md`.
