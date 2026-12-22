# Separator

Separates content horizontally or vertically.

## When to use

- Use Separator to divide groups of content or actions.
- Use the vertical orientation inside a row, and the labeled form to mark a step or alternative.

## When not to use

- Do not use Separator as decoration between every item. Prefer spacing from Stack.
- Do not use a vertical Separator outside a horizontal layout.

## Minimal usage

### Vanilla

```html
<hr class="separator">
```

### React

```tsx
import { Separator } from "@nnavales/ui/react";

<Separator />
```

### Svelte

```svelte
<script>
  import { Separator } from "@nnavales/ui/svelte";
</script>

<Separator />
```

## API

### Vanilla

This component has no vanilla methods or options. Use the CSS classes, attributes, and variables below.

### React

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `orientation` | Prop | `"horizontal" \| "vertical"` | `"horizontal"` | Layout orientation. Values: horizontal, vertical. |
| `children` | Slot | `ReactNode` | - | Content rendered inside the component. |
| `className` | Prop | `string` | - | Additional CSS classes. |

### Svelte

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `orientation` | Prop | `"horizontal" \| "vertical"` | `"horizontal"` | Layout orientation. Values: horizontal, vertical. |
| `children` | Slot | `Snippet` | - | Content rendered inside the component. |
| `class` | Prop | `string` | - | Additional CSS classes. |

### CSS classes

| Class | Kind | Description |
| --- | --- | --- |
| `.separator` | Base | Separates content horizontally or vertically. |
| `.separator-vertical` | Layout | Vertical orientation for use inside a row. |

### Data attributes

| Attribute | Values | Default |
| --- | --- | --- |
| `aria-orientation` | `horizontal`, `vertical` | `horizontal` |

## Examples

### Vanilla

#### Labeled divider

```html
<div class="separator" role="separator">
  <span>or</span>
</div>
```

#### Vertical in a row

```html
<div class="cluster">
  <button class="btn btn-ghost">Edit</button>
  <hr class="separator separator-vertical" aria-orientation="vertical">
  <button class="btn btn-ghost">Delete</button>
</div>
```

### React

#### Labeled divider

```tsx
import { Separator } from "@nnavales/ui/react";

<Separator>or</Separator>
```

#### Vertical in a row

```tsx
import { Button, Cluster, Separator } from "@nnavales/ui/react";

<Cluster>
  <Button variant="ghost">Edit</Button>
  <Separator orientation="vertical" />
  <Button variant="ghost">Delete</Button>
</Cluster>
```

### Svelte

#### Labeled divider

```svelte
<script>
  import { Separator } from "@nnavales/ui/svelte";
</script>

<Separator>or</Separator>
```

#### Vertical in a row

```svelte
<script>
  import { Button, Cluster, Separator } from "@nnavales/ui/svelte";
</script>

<Cluster>
  <Button variant="ghost">Edit</Button>
  <Separator orientation="vertical" />
  <Button variant="ghost">Delete</Button>
</Cluster>
```
