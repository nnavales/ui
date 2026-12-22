# Skeleton

CSS-only loading placeholder. Size it through `style` width and height.

## When to use

- Use Skeleton to reserve space while content loads.
- Match the size and shape of the content that will replace it.

## When not to use

- Do not show Skeleton for more than a few seconds without a status message.
- Do not animate Skeleton when the user prefers reduced motion. The library respects the setting.

## Minimal usage

### Vanilla

```html
<div class="skeleton" style="width: 16rem; height: 1rem"></div>
```

### React

```tsx
import { Skeleton } from "@nnavales/ui/react";

<Skeleton style={{ width: "16rem", height: "1rem" }} />
```

### Svelte

```svelte
<script>
  import { Skeleton } from "@nnavales/ui/svelte";
</script>

<Skeleton style="width: 16rem; height: 1rem" />
```

## API

### Vanilla

This component has no vanilla methods or options. Use the CSS classes, attributes, and variables below.

### React

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `className` | Prop | `string` | - | Additional CSS classes. |

### Svelte

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `class` | Prop | `string` | - | Additional CSS classes. |

### CSS classes

| Class | Kind | Description |
| --- | --- | --- |
| `.skeleton` | Base | CSS-only loading placeholder. |

## Examples

### Vanilla

#### Card placeholder

```html
<div class="stack">
  <div class="skeleton" style="width: 60%; height: 1.25rem"></div>
  <div class="skeleton" style="width: 100%; height: 0.75rem"></div>
  <div class="skeleton" style="width: 80%; height: 0.75rem"></div>
</div>
```

#### Avatar placeholder

```html
<div class="cluster">
  <span class="skeleton" style="width: 2.5rem; height: 2.5rem; border-radius: 999px"></span>
  <div class="stack">
    <div class="skeleton" style="width: 10rem; height: 0.875rem"></div>
    <div class="skeleton" style="width: 7rem; height: 0.75rem"></div>
  </div>
</div>
```

### React

#### Card placeholder

```tsx
import { Skeleton, Stack } from "@nnavales/ui/react";

<Stack>
  <Skeleton style={{ width: "60%", height: "1.25rem" }} />
  <Skeleton style={{ width: "100%", height: "0.75rem" }} />
  <Skeleton style={{ width: "80%", height: "0.75rem" }} />
</Stack>
```

#### Avatar placeholder

```tsx
import { Cluster, Skeleton, Stack } from "@nnavales/ui/react";

<Cluster>
  <Skeleton style={{ width: "2.5rem", height: "2.5rem", borderRadius: "999px" }} />
  <Stack>
    <Skeleton style={{ width: "10rem", height: "0.875rem" }} />
    <Skeleton style={{ width: "7rem", height: "0.75rem" }} />
  </Stack>
</Cluster>
```

### Svelte

#### Card placeholder

```svelte
<script>
  import { Skeleton, Stack } from "@nnavales/ui/svelte";
</script>

<Stack>
  <Skeleton style="width: 60%; height: 1.25rem" />
  <Skeleton style="width: 100%; height: 0.75rem" />
  <Skeleton style="width: 80%; height: 0.75rem" />
</Stack>
```

#### Avatar placeholder

```svelte
<script>
  import { Cluster, Skeleton, Stack } from "@nnavales/ui/svelte";
</script>

<Cluster>
  <Skeleton style="width: 2.5rem; height: 2.5rem; border-radius: 999px" />
  <Stack>
    <Skeleton style="width: 10rem; height: 0.875rem" />
    <Skeleton style="width: 7rem; height: 0.75rem" />
  </Stack>
</Cluster>
```
