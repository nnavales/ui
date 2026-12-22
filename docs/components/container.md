# Container

Caps width and centers horizontally.

## When to use

- Use Container to cap the inline width of page content and center it.
- Use it for forms, settings panels, and article bodies that need a readable measure.

## When not to use

- Do not use Container for full-bleed backgrounds. Wrap the background and put Container inside it.
- Do not use Container as a grid. Use Grid for columns.

## Minimal usage

### Vanilla

```html
<div class="container">
  <p>Page content</p>
</div>
```

### React

```tsx
import { Container } from "@nnavales/ui/react";

<Container>
  <p>Page content</p>
</Container>
```

### Svelte

```svelte
<script>
  import { Container } from "@nnavales/ui/svelte";
</script>

<Container>
  <p>Page content</p>
</Container>
```

## API

### Vanilla

This component has no vanilla methods or options. Use the CSS classes, attributes, and variables below.

### React

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `maxWidth` | Prop | `string` | - | Maximum width, for example "calc(var(--u) * 80)". |
| `maxHeight` | Prop | `string` | - | Maximum height, for example "calc(var(--u) * 120)". |
| `children` | Slot | `ReactNode` | - | Content rendered inside the component. |
| `className` | Prop | `string` | - | Additional CSS classes. |

### Svelte

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `maxWidth` | Prop | `string` | - | Maximum width, for example "calc(var(--u) * 80)". |
| `maxHeight` | Prop | `string` | - | Maximum height, for example "calc(var(--u) * 120)". |
| `children` | Slot | `Snippet` | - | Content rendered inside the component. |
| `class` | Prop | `string` | - | Additional CSS classes. |

### CSS classes

| Class | Kind | Description |
| --- | --- | --- |
| `.container` | Base | Caps width and centers horizontally. |

### CSS variables

| Variable | Value |
| --- | --- |
| `--container-max-height` | `none` |
| `--container-max-width` | `calc(var(--u) * 256)` |

- React and Svelte expose `--container-max-width` through the `maxWidth` prop.
- React and Svelte expose `--container-max-height` through the `maxHeight` prop.

## Examples

### Vanilla

#### Narrow form

```html
<div class="container" style="--container-max-width: calc(var(--u) * 120)">
  <form class="stack">
    <label class="label" for="email">Email</label>
    <input class="input" id="email" type="email">
  </form>
</div>
```

#### Scrollable panel

```html
<div class="container" style="--container-max-height: calc(var(--u) * 80); overflow: auto">
  <p>Long panel content</p>
</div>
```

### React

#### Narrow form

```tsx
import { Container, Stack } from "@nnavales/ui/react";

<Container maxWidth="calc(var(--u) * 120)">
  <form>
    <Stack>
      <label className="label" htmlFor="email">Email</label>
      <input className="input" id="email" type="email" />
    </Stack>
  </form>
</Container>
```

#### Scrollable panel

```tsx
import { Container } from "@nnavales/ui/react";

<Container maxHeight="calc(var(--u) * 80)" style={{ overflow: "auto" }}>
  <p>Long panel content</p>
</Container>
```

### Svelte

#### Narrow form

```svelte
<script>
  import { Container, Stack } from "@nnavales/ui/svelte";
</script>

<Container maxWidth="calc(var(--u) * 120)">
  <form>
    <Stack>
      <label class="label" for="email">Email</label>
      <input class="input" id="email" type="email">
    </Stack>
  </form>
</Container>
```

#### Scrollable panel

```svelte
<script>
  import { Container } from "@nnavales/ui/svelte";
</script>

<Container maxHeight="calc(var(--u) * 80)" style="overflow: auto">
  <p>Long panel content</p>
</Container>
```
