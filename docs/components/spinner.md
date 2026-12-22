# Spinner

CSS-only loading spinner with `role="status"`. Add `aria-label` when it needs a name.

## When to use

- Use Spinner to show that work is in progress when the duration is unknown.
- Add an aria-label when the spinner is the only status on screen.

## When not to use

- Do not use Spinner for a known progress value. Use Progress instead.
- Do not show Spinner without context about what is loading.

## Minimal usage

### Vanilla

```html
<span class="spinner" role="status" aria-label="Loading"></span>
```

### React

```tsx
import { Spinner } from "@nnavales/ui/react";

<Spinner aria-label="Loading" />
```

### Svelte

```svelte
<script>
  import { Spinner } from "@nnavales/ui/svelte";
</script>

<Spinner aria-label="Loading" />
```

## API

### Vanilla

This component has no vanilla methods or options. Use the CSS classes, attributes, and variables below.

### React

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `size` | Prop | `"sm" \| "md" \| "lg"` | `"md"` | Visual size. Values: sm, md, lg. |
| `custom` | Prop | `boolean` | `false` | Paints the ring with `currentColor`, so set the color through `style`. |
| `className` | Prop | `string` | - | Additional CSS classes. |

### Svelte

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `size` | Prop | `"sm" \| "md" \| "lg"` | `"md"` | Visual size. Values: sm, md, lg. |
| `custom` | Prop | `boolean` | `false` | Paints the ring with `currentColor`, so set the color through `style`. |
| `class` | Prop | `string` | - | Additional CSS classes. |

### CSS classes

| Class | Kind | Description |
| --- | --- | --- |
| `.spinner` | Base | CSS-only loading spinner with `role="status"`. |
| `.spinner-sm` | Size | Small size. |
| `.spinner-lg` | Size | Large size. |
| `.spinner-custom` | Variant | Custom variant. |

## Examples

### Vanilla

#### Small inline spinner

```html
<p class="cluster"><span class="spinner spinner-sm" role="status" aria-label="Saving"></span> Saving changes</p>
```

#### Large spinner

```html
<div class="center"><span class="spinner spinner-lg" role="status" aria-label="Loading results"></span></div>
```

### React

#### Small inline spinner

```tsx
import { Cluster, Spinner } from "@nnavales/ui/react";

<Cluster><Spinner size="sm" aria-label="Saving" /> Saving changes</Cluster>
```

#### Large spinner

```tsx
import { Center, Spinner } from "@nnavales/ui/react";

<Center><Spinner size="lg" aria-label="Loading results" /></Center>
```

### Svelte

#### Small inline spinner

```svelte
<script>
  import { Cluster, Spinner } from "@nnavales/ui/svelte";
</script>

<Cluster><Spinner size="sm" aria-label="Saving" /> Saving changes</Cluster>
```

#### Large spinner

```svelte
<script>
  import { Center, Spinner } from "@nnavales/ui/svelte";
</script>

<Center><Spinner size="lg" aria-label="Loading results" /></Center>
```
