# Tokens

There is no token generator. `src/styles/tokens.css` is the single source and
CSS consumes it directly with `var()`. Everything else is a bundle of that CSS.

## Files

| File | Role |
|---|---|
| `src/styles/tokens.css` | The scale (`--u`) and every derived size token — authored |
| `src/styles/scales.css` | Context presets: compact, touch — authored |
| `src/styles/themes.css` | Dark and light color values — authored |
| `src/styles/print.css` | `@page` rules and print overrides — authored |
| `system/dist/ui-library.css` | All of the above plus components — generated |

Do not edit anything under `system/dist/`. Run `npm run build` after changing
a source file.

## Consumption

```css
@import "ui-library/styles.css";
```

The bundle already contains the tokens, so there is no separate token entry
point. A JSON token file is only added if a non-browser consumer appears.

Components may declare only `--width` and `--height`, with defaults derived
from the scale. Everything else uses the global tokens directly. See
[RULES.md](RULES.md).

## Build order

```
src/styles/*.css + src/components/**/*.css
        → npm run build        (artefactos + verificación en browser)
        → prepack / npm run dist (solo lo que se publica)
        → system/dist/ui-library.css + ports/web/dist/ (PDF and PNG input)
```
