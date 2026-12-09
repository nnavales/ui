# Choose a responsive layout

Start with `.grid`. Add a breakpoint only when a layout needs a specific change at a specific width.

## What to use

| Goal | Use | What responsive means |
|---|---|---|
| Simple stack | `.stack` | Keep content in one column with consistent gaps. |
| Wrapping inline content | `.cluster` | Let items wrap and keep consistent gaps. |
| Flexible cards or tiles | `.grid` | Fit as many `--grid-min` tracks as the container allows. |
| Card grid with a four-column cap | `.grid-cards` | Fit tracks automatically and render at most four columns. |
| Wide table | `.table-scroll` + `.table` | Scroll horizontally inside the wrapper. |
| Page width | `.page` + `.page-*` | Keep page width `100%`, center it, and cap `max-inline-size`. |
| Full page width | `.page page-full` | Remove the page max-width. Content inside remains responsive. |
| Component inside sidebar or dialog | `.grid`, `.stack`, `.cluster`, `.page-full` inside the container | `.grid` measures the real container width. Do not assume viewport width. |
| Sidebar + content | `.page page-full`, sidebar component, app grid | Add a responsive app layout. Extract `.page-split` only after the pattern repeats. |
| Form | `.field`, `.field-group`, `.field-horizontal`, `.cluster`, `.grid` | Keep controls readable. Add app breakpoints for exact form reflow. |
| Container-specific layout | App `@container` query | Query a named or nearest inline-size container. `.grid` already handles intrinsic auto-fit. |
| Exact responsive columns | App `@media` or generated responsive variant | No built-in responsive `md:` or `lg:` variants. Component `sm` / `lg`, `.page-*`, and `.grid-cards` do not create breakpoints. |
| Print | `@media print` in app, `.page-full`, print context | Use `@page` and `@media print`. |

## Flexible cards

```html
<div class="grid-cards">
  <article class="card">...</article>
  <article class="card">...</article>
</div>
```

`.grid-cards` uses `auto-fit`, `minmax`, `--grid-min`, `gap`, and `min-width`. It needs no `@media`. The default `--grid-min` is `calc(var(--u) * 60)`. Override it on the grid:

```html
<div class="grid-cards" style="--grid-min: 320px">
  ...
</div>
```

To remove the four-column cap, use `.grid`. To keep `.grid` and only change its minimum track width, use `--grid-min`.

```html
<div class="grid" style="--grid-min: 320px">
  ...
</div>
```

## Wide tables

```html
<h2 id="results">Results</h2>
<div
    class="table-scroll"
    tabindex="0"
    role="region"
    aria-labelledby="results"
>
    <table class="table">
        ...
    </table>
</div>
```

`.table-scroll` contains horizontal overflow inside the table. It does not hide cells, change table semantics, or convert the table to cards. Tables that require two-dimensional layout are an exception to reflow requirements only when all information and functionality remains available.

## Page widths

```html
<main class="page page-lg">...</main>
<main class="page page-md">...</main>
<main class="page page-full">...</main>
```

Available classes: `.page-xs`, `.page-sm`, `.page-md`, `.page-lg`, `.page-xl`, `.page-2xl`, `.page-full`. `.page-lg` is `1024px`. Values: `480px`, `640px`, `768px`, `1024px`, `1280px`, `1536px`. `.page-full` maps to `none`. `.page` without a preset uses `--page-width`, whose default is `var(--page-width-lg)`. Custom limits use `style="--page-width: 1200px"`.

For internal containers, use `.container` and `--width`, not `.page`.

## Breakpoints

Apps own exact layout breakpoints. Use `@media` for viewport layout or `@container` for component-local layout. Breakpoint tokens in CSS custom properties cannot be used inside `@media`; shared values require generated classes, `@custom-media` with PostCSS, or a single source in CSS.

```css
.app-grid { /* mobile-first base */ }

@media (min-width: 768px) {
    .app-grid { /* tablet change */ }
}

@media (min-width: 1024px) {
    .app-grid { /* laptop or desktop change */ }
}
```

The library ships intrinsic responsiveness first. It does not ship a responsive breakpoint `md:`, `lg:`, `xl:` framework. Component `sm`, `lg`, plus default `md`, exist; `xs`, `xl`, and responsive variants are not shipped.

## Test and check

The **Responsive** story renders the same layout in real iframes at `390`, `768`, `1024`, and `1440px`. It includes `.page`, `.grid-cards`, `.cluster`, `.container`, `.table-scroll`, `.code-block`, controls, cards, and tables. Code scrolls horizontally; it does not wrap. Use browser viewport, zoom, keyboard, touch, and component-width checks in addition to the previews.

`npm run build` runs `check-web`, including responsive checks. `npm run check` runs token, locale and type checks. `npx tsc --noEmit` runs typechecking.

Automated checks cover `.grid`, `.grid` with `--grid-min`, `.grid-cards`, `.table-scroll`, container widths, viewport widths `320`, `390`, `768`, `1024`, `1440`, layout collapse at `900px`, and horizontal page overflow.

Manual checks:

1. Test `200%` and `400%` zoom.
2. Test reflow at `320px`, or `400%` zoom from `1280px`.
3. Test long words, long translations, and wide cells.
4. Test `data-input="touch"`.
5. Test `data-density="compact"`.
6. Test keyboard scrolling for `.table-scroll`.
7. Check WCAG 1.4.4 Resize Text and WCAG 1.4.10 Reflow.

Browser-level visual screenshots are separate from DOM overflow and computed-layout checks.
