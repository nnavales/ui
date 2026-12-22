# Grid

Responsive grid utility with intrinsic columns.

## When to use

- Use Grid to lay out cards, tiles, and repeated items in responsive columns.
- Use it when columns should wrap based on the available width, not fixed breakpoints.

## When not to use

- Do not use Grid for a single vertical or horizontal stack of items.
- Do not set fixed widths on each child. Set the grid variables instead.

## Minimal usage

### Vanilla

```html
<div class="grid">
  <div>First tile</div>
  <div>Second tile</div>
  <div>Third tile</div>
</div>
```

### React

```tsx
import { Grid } from "@nnavales/ui/react";

<Grid>
  <div>First tile</div>
  <div>Second tile</div>
  <div>Third tile</div>
</Grid>
```

### Svelte

```svelte
<script>
  import { Grid } from "@nnavales/ui/svelte";
</script>

<Grid>
  <div>First tile</div>
  <div>Second tile</div>
  <div>Third tile</div>
</Grid>
```

## API

### Vanilla

This component has no vanilla methods or options. Use the CSS classes, attributes, and variables below.

### React

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `gap` | Prop | `number` | - | Optional gap. Use any spacing token. |
| `minColumnWidth` | Prop | `string` | - | Minimum column width, for example "calc(var(--u) * 80)". |
| `maxColumns` | Prop | `number` | - | Maximum number of columns. |
| `children` | Slot | `ReactNode` | - | Content rendered inside the component. |
| `className` | Prop | `string` | - | Additional CSS classes. |

### Svelte

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `gap` | Prop | `number` | - | Optional gap. Use any spacing token. |
| `minColumnWidth` | Prop | `string` | - | Minimum column width, for example "calc(var(--u) * 80)". |
| `maxColumns` | Prop | `number` | - | Maximum number of columns. |
| `children` | Slot | `Snippet` | - | Content rendered inside the component. |
| `class` | Prop | `string` | - | Additional CSS classes. |

### CSS classes

| Class | Kind | Description |
| --- | --- | --- |
| `.grid` | Base | Responsive grid utility with intrinsic columns. |

### CSS variables

| Variable | Value |
| --- | --- |
| `--grid-gap` | `var(--spacing-4)` |
| `--grid-max-columns` | `99` |
| `--grid-min-column-width` | `calc(var(--u) * 60)` |

- React and Svelte expose `--grid-gap` through the `gap` prop.
- React and Svelte expose `--grid-min-column-width` through the `minColumnWidth` prop.
- React and Svelte expose `--grid-max-columns` through the `maxColumns` prop.

## Examples

### Vanilla

#### Three columns

```html
<div class="grid" style="--grid-min-column-width: calc(var(--u) * 60); --grid-max-columns: 3; --grid-gap: var(--spacing-4)">
  <div>First tile</div>
  <div>Second tile</div>
  <div>Third tile</div>
</div>
```

#### Compact gap

```html
<div class="grid" style="--grid-gap: var(--spacing-2)">
  <button class="btn">One</button>
  <button class="btn">Two</button>
  <button class="btn">Three</button>
</div>
```

### React

#### Three columns

```tsx
import { Grid } from "@nnavales/ui/react";

<Grid gap={4} minColumnWidth="calc(var(--u) * 60)" maxColumns={3}>
  <div>First tile</div>
  <div>Second tile</div>
  <div>Third tile</div>
</Grid>
```

#### Compact gap

```tsx
import { Grid } from "@nnavales/ui/react";

<Grid gap={2}>
  <button className="btn">One</button>
  <button className="btn">Two</button>
  <button className="btn">Three</button>
</Grid>
```

### Svelte

#### Three columns

```svelte
<script>
  import { Grid } from "@nnavales/ui/svelte";
</script>

<Grid gap={4} minColumnWidth="calc(var(--u) * 60)" maxColumns={3}>
  <div>First tile</div>
  <div>Second tile</div>
  <div>Third tile</div>
</Grid>
```

#### Compact gap

```svelte
<script>
  import { Grid } from "@nnavales/ui/svelte";
</script>

<Grid gap={2}>
  <button class="btn">One</button>
  <button class="btn">Two</button>
  <button class="btn">Three</button>
</Grid>
```
