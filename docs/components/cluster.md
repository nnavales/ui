# Cluster

Wrapping horizontal row for related items.

## When to use

- Use Cluster to place related controls or tags in a horizontal row that wraps.
- Use it for toolbars, button groups, and metadata rows.

## When not to use

- Do not use Cluster for vertical sections. Use Stack instead.
- Do not force a single line when items should wrap. Cluster wraps by design.

## Minimal usage

### Vanilla

```html
<div class="cluster">
  <button class="btn">Save</button>
  <button class="btn btn-ghost">Cancel</button>
</div>
```

### React

```tsx
import { Cluster, Button } from "@nnavales/ui/react";

<Cluster>
  <Button>Save</Button>
  <Button variant="ghost">Cancel</Button>
</Cluster>
```

### Svelte

```svelte
<script>
  import { Cluster, Button } from "@nnavales/ui/svelte";
</script>

<Cluster>
  <Button>Save</Button>
  <Button variant="ghost">Cancel</Button>
</Cluster>
```

## API

### Vanilla

This component has no vanilla methods or options. Use the CSS classes, attributes, and variables below.

### React

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `gap` | Prop | `number` | - | Optional gap. Use any spacing token. |
| `children` | Slot | `ReactNode` | - | Content rendered inside the component. |
| `className` | Prop | `string` | - | Additional CSS classes. |

### Svelte

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `gap` | Prop | `number` | - | Optional gap. Use any spacing token. |
| `children` | Slot | `Snippet` | - | Content rendered inside the component. |
| `class` | Prop | `string` | - | Additional CSS classes. |

### CSS classes

| Class | Kind | Description |
| --- | --- | --- |
| `.cluster` | Base | Wrapping horizontal row for related items. |

### CSS variables

| Variable | Value |
| --- | --- |
| `--cluster-gap` | `var(--spacing-2)` |

- React and Svelte expose `--cluster-gap` through the `gap` prop.

## Examples

### Vanilla

#### Toolbar with spacer

```html
<div class="cluster">
  <strong>Filters</strong>
  <span class="spacer"></span>
  <button class="btn btn-sm">Reset</button>
  <button class="btn btn-sm btn-action">Apply</button>
</div>
```

#### Wrapping tags

```html
<div class="cluster" style="--cluster-gap: var(--spacing-2)">
  <span class="badge">Design</span>
  <span class="badge">Engineering</span>
  <span class="badge">Product</span>
</div>
```

### React

#### Toolbar with spacer

```tsx
import { Button, Cluster, Spacer } from "@nnavales/ui/react";

<Cluster>
  <strong>Filters</strong>
  <Spacer />
  <Button size="sm">Reset</Button>
  <Button size="sm" variant="action">Apply</Button>
</Cluster>
```

#### Wrapping tags

```tsx
import { Badge, Cluster } from "@nnavales/ui/react";

<Cluster gap={2}>
  <Badge>Design</Badge>
  <Badge>Engineering</Badge>
  <Badge>Product</Badge>
</Cluster>
```

### Svelte

#### Toolbar with spacer

```svelte
<script>
  import { Button, Cluster, Spacer } from "@nnavales/ui/svelte";
</script>

<Cluster>
  <strong>Filters</strong>
  <Spacer />
  <Button size="sm">Reset</Button>
  <Button size="sm" variant="action">Apply</Button>
</Cluster>
```

#### Wrapping tags

```svelte
<script>
  import { Badge, Cluster } from "@nnavales/ui/svelte";
</script>

<Cluster gap={2}>
  <Badge>Design</Badge>
  <Badge>Engineering</Badge>
  <Badge>Product</Badge>
</Cluster>
```
