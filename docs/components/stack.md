# Stack

Vertical flex layout utility. The container owns the spacing.

## When to use

- Use Stack to arrange related content vertically with consistent spacing.
- Use it for forms, card bodies, and page sections that read top to bottom.

## When not to use

- Do not use Stack for horizontal groups. Use Cluster instead.
- Do not use Stack for responsive columns. Use Grid instead.

## Minimal usage

### Vanilla

```html
<div class="stack">
  <p>First item</p>
  <p>Second item</p>
</div>
```

### React

```tsx
import { Stack } from "@nnavales/ui/react";

<Stack>
  <p>First item</p>
  <p>Second item</p>
</Stack>
```

### Svelte

```svelte
<script>
  import { Stack } from "@nnavales/ui/svelte";
</script>

<Stack>
  <p>First item</p>
  <p>Second item</p>
</Stack>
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
| `.stack` | Base | Vertical stack. |

### CSS variables

| Variable | Value |
| --- | --- |
| `--stack-gap` | `var(--spacing-2)` |

- React and Svelte expose `--stack-gap` through the `gap` prop.

## Examples

### Vanilla

#### Custom gap

```html
<div class="stack" style="--stack-gap: var(--spacing-4)">
  <h2>Account</h2>
  <p>Manage your profile and preferences.</p>
</div>
```

#### Nested sections

```html
<div class="stack">
  <section class="stack">
    <h2>Profile</h2>
    <p>Update your name and email.</p>
  </section>
  <section class="stack">
    <h2>Notifications</h2>
    <p>Choose which updates you receive.</p>
  </section>
</div>
```

### React

#### Custom gap

```tsx
import { Stack } from "@nnavales/ui/react";

<Stack gap={4}>
  <h2>Account</h2>
  <p>Manage your profile and preferences.</p>
</Stack>
```

#### Nested sections

```tsx
import { Stack } from "@nnavales/ui/react";

<Stack gap={6}>
  <section>
    <h2>Profile</h2>
    <p>Update your name and email.</p>
  </section>
  <section>
    <h2>Notifications</h2>
    <p>Choose which updates you receive.</p>
  </section>
</Stack>
```

### Svelte

#### Custom gap

```svelte
<script>
  import { Stack } from "@nnavales/ui/svelte";
</script>

<Stack gap={4}>
  <h2>Account</h2>
  <p>Manage your profile and preferences.</p>
</Stack>
```

#### Nested sections

```svelte
<script>
  import { Stack } from "@nnavales/ui/svelte";
</script>

<Stack gap={6}>
  <section>
    <h2>Profile</h2>
    <p>Update your name and email.</p>
  </section>
  <section>
    <h2>Notifications</h2>
    <p>Choose which updates you receive.</p>
  </section>
</Stack>
```
