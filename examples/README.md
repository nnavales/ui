# Examples

One file per component group. These modules are the single source of examples:
the catalog in `ports/web/` renders them, and they describe the public API the
same way a consumer uses it.

## Format

Each file exports a default object with a `title` (`"Group/Component"`) and
named story objects:

```js
export default { title: "Foundations/Button", parameters: { layout: "centered" } };

export const Default = { render: () => view(`<button class="btn">Button</button>`) };

export const Variants = { render: () => view(`…`) };
```

Supported fields:

| Field | Use |
|---|---|
| `render` | Returns a DOM node (or HTML string) |
| `beforeEach` | Setup; may return a cleanup function |
| `play` | Post-render interaction (kept in examples, not run by the catalog) |
| `parameters.layout` | `centered` for controls, `fullscreen` for galleries |
| `globals.theme` | Pin dark/light for a story |

Import components from `ui-library` (the public API), never from internal
source paths. Styling inside examples must use tokens (`var(--spacing-*)`),
not raw pixel values.

## Groups

- `foundations/` — CSS-only components and presentation states
- `forms/` — interactive form and overlay components
- `menus/` — menu families with checked, disabled and submenu states
- `data/` — charts, code block, carousel, ambient background, icons
- `introduction/` — environment overview

## Rendering

`ports/web/app.js` loads every module, builds navigation from `title` and calls
`render` and `beforeEach`. `play` is not run automatically: stories are shown in
their rendered state, which keeps the catalog static and predictable. There is
no Storybook dependency. The catalog is also the shared artifact used for PDF,
PNG exports.
