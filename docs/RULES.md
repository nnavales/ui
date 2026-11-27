# Design system rules

This is the contract for every medium: web, PDF and PNG.
Read this before changing a token or a component.

## 1. One scale

`--u` is the only size decision in the system.

```css
:root { --u: 0.25rem; } /* 4px at the default 16px root */
```

Every type, spacing, radius, shadow and control token is
`calc(var(--u) * n)`. Nobody else chooses a size.

## 2. Contexts, not numbers

Consumers select a context. They never write sizes.

| Context | Selector | Effect |
|---|---|---|
| Comfortable | default | `--u: 0.25rem`, follows browser zoom |
| Compact | `[data-density="compact"]` or `.u-compact` | `--u: 0.21875rem` (12.5% smaller) |
| Touch | `[data-input="touch"]` or `.u-touch` | Controls grow to 44px, type unchanged |
| Print | `[data-canvas="print"]` / `@media print` | `--u: 1mm`, physical units |

A context overrides `--u` or control tokens derived from it. It never
redefines a component.

## 3. Only two component overrides

A component may declare exactly two local custom properties: `--width` and
`--height`. Both default to a value derived from `--u`. The component decides
internally whether the value drives `width`, `max-inline-size`, `min-inline-size`
or the equivalent block axis; the consumer only provides a number.

Ten components use them: container, dialog, sidebar, toast, popover, carousel,
metric-card, avatar, chart and scroll-area.

```css
.dialog {
  --width: calc(var(--u) * 112);
  --height: calc(var(--u) * 220);
  width: min(var(--width), calc(100vw - var(--spacing-8)));
  max-block-size: var(--height);
}
```

No other named size property exists. Spacing, typography, control sizes and
colors use global tokens directly: `--spacing-*`, `--text-*`, `--control-*`,
semantic colors or variant classes.

There are no size variants. A component has one size; it changes through a
context (`compact`, `touch`, `print`) or through `--width`/`--height`. Classes
like `btn-sm` or `input-lg` do not exist.

## 4. Surface edge and focus

`--edge` is the only hairline for surfaces. It is theme-defined in
`themes.css` and printed as a solid line via the override in `print.css`.
Keep `border: 1px solid transparent` where a real border was: it reserves the
geometry while the shadow draws the line. Dividers, structural borders (spinner)
and accent bars keep real borders.

`--shadow` is the only elevation, defined per theme in `themes.css`. It is for
overlays that float over other content; content surfaces use `--edge` and the
two-tone backgrounds instead.

Focus uses a single `:focus-visible` rule in `base.css` with `outline`, so it
composes with any elevation shadow instead of replacing it.

## 5. Deliberate exceptions

These keep literal values:

- `1px` / `1.5px` / `0.5px` hairlines and `999px` pills.
- Font families, weights, line heights, durations, easings and z-index.
- `none`, `100%` and `100dvh` where "no limit" or "fill" is the correct behavior.

`npm run check` rejects any other literal size in a component.

## 6. One layout utility

`.container` is the only centering/max-width utility. `.page` and its width
presets were removed. Use `--width` to set the limit.

## 7. The browser is the single renderer

All three media are the same HTML+CSS build with a different delivery step.
PDF and PNG are exports, not separate implementations. Each medium lives in
its own directory under `ports/`.

## 8. Never hardcode design sizes in JS

Controllers may compute dynamic values (`scrollHeight`, scrollbar gaps, measured
rects). They must not contain layout constants like `28` or `8`. Read a computed
style or measure the DOM instead of reading custom properties: computed lengths
resolve `calc()` to px, while `getPropertyValue()` returns the expression verbatim.

`resolveToken()` in `src/internal/css.ts` is the single helper for resolving a
token to a concrete value when a computed property cannot be used.

## 9. Validation

```bash
npm run check          # token contract + TypeScript
npm run build          # all artifacts + browser assertions
npm run export         # PDF and PNG
```

`system/scripts/validate-tokens.mjs` checks broken `var()` references, sizes that
bypass `--u`, missing context presets, and WCAG contrast for the core text
pairs in both themes.
