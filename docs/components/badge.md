# Badge

CSS-only badge. For a link badge, use a real anchor with class `badge` in markup.

## When to use

- Use Badge to mark a status, category, or count in a compact label.
- Use the custom variant for a neutral, theme-independent label.

## When not to use

- Do not use Badge for a primary action. Use Button or a link instead.
- Do not use Badge for long messages. Use Callout or Toast instead.

## Minimal usage

### Vanilla

```html
<span class="badge">Active</span>
```

### React

```tsx
import { Badge } from "@nnavales/ui/react";

<Badge>Active</Badge>
```

### Svelte

```svelte
<script>
  import { Badge } from "@nnavales/ui/svelte";
</script>

<Badge>Active</Badge>
```

## API

### Vanilla

This component has no vanilla methods or options. Use the CSS classes, attributes, and variables below.

### React

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `custom` | Prop | `boolean` | `false` | Renders with `currentColor`, so set the color through `style`. |
| `children` | Slot | `ReactNode` | - | Content rendered inside the component. |
| `className` | Prop | `string` | - | Additional CSS classes. |

### Svelte

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `custom` | Prop | `boolean` | `false` | Renders with `currentColor`, so set the color through `style`. |
| `children` | Slot | `Snippet` | - | Content rendered inside the component. |
| `class` | Prop | `string` | - | Additional CSS classes. |

### CSS classes

| Class | Kind | Description |
| --- | --- | --- |
| `.badge` | Base | CSS-only badge. |
| `.badge-custom` | Variant | Custom variant. |

## Examples

### Vanilla

#### Link badge

```html
<a class="badge" href="/releases">New release</a>
```

#### Custom badge

```html
<span class="badge badge-custom">Beta</span>
```

### React

#### Custom badge

```tsx
import { Badge } from "@nnavales/ui/react";

<Badge custom>Beta</Badge>
```

#### Link badge

```tsx
<a className="badge" href="/releases">New release</a>
```

### Svelte

#### Custom badge

```svelte
<script>
  import { Badge } from "@nnavales/ui/svelte";
</script>

<Badge custom>Beta</Badge>
```

#### Link badge

```svelte
<a class="badge" href="/releases">New release</a>
```
