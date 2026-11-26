# Storybook for commit `9c87bd5`

Development-only component explorer. It is not part of the library runtime or its published artifacts.

## Run

```bash
npm install
npm run storybook       # http://localhost:6006
npm run build:storybook # generates storybook-static/
```

## How stories consume the library

This commit's `package.json` declares entries (`./index.js`, `./index.css`, `./styles/bundle.css`) that do not exist in the tree; the real files are `src/index.js` and `src/styles/bundle.css`. Storybook aliases only those declared public specifiers in `.storybook/main.js`:

- `ui-library/bundle.css` → `src/styles/bundle.css`
- `ui-library/bundle.js` → `dist/ui-library.js` (loaded as a classic script in `.storybook/preview-head.html`)

Stories never import internal source modules. They read the APIs from `window` at render time, as a consumer of the Classic bundle would.

`dist/prism.js` and `dist/echarts.js` are loaded before the bundle so CodeBlock and Chart work. Fonts are resolved from `src/styles/fonts/` because the CSS keeps relative `./fonts/*.woff2` URLs.

## Story conventions

- CSF 3, literal titles, `render` returns a real DOM node.
- Imperative setup happens in `render`; teardown, where the API provides `destroy`, is returned from `beforeEach`.
- Template + spread and a `Gallery` story cover variants compactly.
- `parameters.layout` is `centered` for isolated controls, `fullscreen` for galleries and layout components.
- `globalTypes.theme` is declared in `preview.js` and applied by a decorator. Storybook 10 does not render a toolbar for it without a compatible addon; set it per story with `globals` or via `iframe.html?...&globals=theme:light`.

## Coverage

64 story files, 321 stories, covering all 61 component directories present at this commit:

- `stories/foundations/` — 37 CSS-only components and presentation states.
- `stories/forms/` — 15 imperative form/interaction components.
- `stories/menus/` — 4 menu families with items, checked/disabled states and submenus.
- `stories/data/` — charts, chart catalog, code block, carousel, ambient background and icons.
- `stories/introduction/` — environment overview.

## Known limitations

- `body[data-sidebar-open]` is author-driven in this version; the sidebar story toggles it and cleans it up.
- Tooltip/hover-card open states are authored with `data-open` and pinned for static previews.
- The old Slider has no `data-step` hook; the step story demonstrates the built-in 1% step.
- The theme toolbar control is not visible without a Storybook addon; use `globals` instead.
