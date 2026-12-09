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
| Compact | `[data-density="compact"]` | `--u: 0.21875rem` (12.5% smaller) |
| Touch | `[data-input="touch"]` | Controls grow to 44px, type unchanged |
| Print | `@media print` in `print.css` | `--u: 1mm`, physical units |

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

No other named size property exists on components. Spacing, typography,
control sizes and colors use global tokens directly: `--spacing-*`, `--text-*`,
`--control-*`, semantic colors or variant classes.

Responsive layout utilities are separate. `.container` uses `--width`, `.page`
uses `--page-width`, and `.grid` uses `--grid-min`. `.page-*`, `.grid-cards`
and `.table-scroll` add no component size variants. Component `--width` and
`--height` still work as described above.

Only components with `size` have `.component-sm`, `.component-lg`, and default
`md`. `size` classes are `.btn-sm`, `.btn-lg`, `.input-sm`, `.input-lg`,
`.native-select-sm`, `.native-select-lg`, `.select-sm`, `.select-lg`,
`.combobox-sm`, `.combobox-lg`, `.date-picker-sm`, `.date-picker-lg`,
`.toggle-group-sm`, `.toggle-group-lg`, `.textarea-sm`, `.textarea-lg`,
`.tabs-sm`, `.tabs-lg`, `.avatar-sm`, `.avatar-lg`, `.spinner-sm`, `.spinner-lg`.
No `xs`, `xl`, `md`, responsive `md:` or `lg:`, or `size` on other components.
Dialog, Modal and Sheet receive no `size`. `.page-*`, `.grid-cards`, `.table-scroll`
remain layout utilities. See `Sizing`.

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

## 6. Layout widths

`.container` constrains internal content. `.page` constrains and centers a
full page. `.page-xs`, `.page-sm`, `.page-md`, `.page-lg`, `.page-xl`,
`.page-2xl` and `.page-full` only change `.page`'s `--page-width`.
Use `--page-width` on `.page` or `--width` on `.container` for custom limits.

## 7. The browser is the single renderer

All three media are the same HTML+CSS build with a different delivery step.
PDF and PNG are exports, not separate implementations. Each medium lives in
its own directory under `ports/`.

## 8. Never hardcode design sizes in JS

Controllers may compute dynamic values (`scrollHeight`, scrollbar gaps, measured
rects). They must not contain layout constants like `28` or `8`. Read a computed
style or measure the DOM instead of reading custom properties: computed lengths
resolve `calc()` to px, while `getPropertyValue()` returns the expression verbatim.

`resolveToken()` in `src/internal/environments.ts` is the single helper for resolving a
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

## 10. Component states and attributes

- **Semantic first.** Use native HTML attributes and browser states whenever
  available. Use ARIA for accessible semantics HTML does not provide. Use
  `data-*` only for component-specific configuration, internal state, or hooks
  without a native or ARIA equivalent; an attribute in the DOM is not public
  API unless documented.
- **One source of truth per state.** CSS and JavaScript read the same native or
  ARIA state. Do not mirror `disabled`, `checked`, `aria-disabled`,
  `aria-checked`, `aria-expanded`, `aria-selected`, `aria-pressed`, or
  `aria-invalid` with parallel `data-*`, classes, or duplicate JavaScript
  state. Internal `data-*` hooks are allowed only when they carry something
  semantic attributes cannot carry.
- **Disabled.** Prefer native `disabled`. `aria-disabled` is only for controls
  without native `disabled`; it communicates state but does not block activation.
  The component must prevent activation according to its own behavior. Do not
  use `inert` as a general disabled mechanism and do not combine native
  `disabled`, `aria-disabled`, and custom disabled `data-*`.
- **Checked/selected.** Native `checked` or `:checked` for native controls;
  `aria-checked` for custom checkable controls; `aria-selected` for custom
  selected items; `aria-pressed` for toggle buttons. Do not mirror these states.
- **Validation.** Use native constraint validation and `:invalid`/`:user-invalid`
  where possible; use `aria-invalid` to expose explicit/custom invalid state.
  Do not add `data-invalid`, `.input-invalid`, or parallel invalid classes.
- **Disclosure.** `aria-expanded`, `aria-modal`, `aria-current`, `aria-busy`, and
  native focus/hover states (`:focus-visible`, `:hover`) are the state source;
  do not duplicate them with `data-*`.
- **Per component.** Components use attributes according to their underlying
  HTML semantics, not a uniform artificial convention. No global state helper,
  state controller, or generic attribute abstraction. Document public contract
  separately from internal DOM hooks.
- **Migration.** Breaking hook renames ship as a major version with a migration
  table; no aliases. Update CSS, JS, internal consumers, examples and ports.
  Prefer semantic attributes, classes and custom properties over duplicate
  `data-*`. Appearance uses classes; component sizing uses `--*`. Locale uses
  `lang`, not `data-locale`. See `CHANGELOG.md`. Run `npm run check`,
  `npm run build`, `check-web`.
