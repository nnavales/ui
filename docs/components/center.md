# Center

Centers content on both axes.

## When to use

- Use Center to place one block or message in the middle of its parent on both axes.
- Use the screen option to center a standalone page such as a sign-in form or status message.

## When not to use

- Do not use Center for a horizontal row of controls. Use Cluster instead.
- Do not wrap long page content in Center. Use Container for width limits.

## Minimal usage

### Vanilla

```html
<div class="center">
  <p>Centered content</p>
</div>
```

### React

```tsx
import { Center } from "@nnavales/ui/react";

<Center>
  <p>Centered content</p>
</Center>
```

### Svelte

```svelte
<script>
  import { Center } from "@nnavales/ui/svelte";
</script>

<Center>
  <p>Centered content</p>
</Center>
```

## API

### Vanilla

This component has no vanilla methods or options. Use the CSS classes, attributes, and variables below.

### React

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `screen` | Prop | `boolean` | `false` | Centers in the viewport (min-height 100dvh). |
| `children` | Slot | `ReactNode` | - | Content rendered inside the component. |
| `className` | Prop | `string` | - | Additional CSS classes. |

### Svelte

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `screen` | Prop | `boolean` | `false` | Centers in the viewport (min-height 100dvh). |
| `children` | Slot | `Snippet` | - | Content rendered inside the component. |
| `class` | Prop | `string` | - | Additional CSS classes. |

### CSS classes

| Class | Kind | Description |
| --- | --- | --- |
| `.center` | Base | Centers content on both axes. |
| `.center-screen` | Layout | Centers content and fills the viewport height. |

## Examples

### Vanilla

#### Full viewport

```html
<div class="center center-screen">
  <p>Signed in. Redirecting...</p>
</div>
```

#### Error message

```html
<div class="center">
  <div class="stack">
    <h2>Page not found</h2>
    <p>The page may have moved.</p>
  </div>
</div>
```

### React

#### Full viewport

```tsx
import { Center } from "@nnavales/ui/react";

<Center screen>
  <p>Signed in. Redirecting...</p>
</Center>
```

#### Error message

```tsx
import { Center, Stack } from "@nnavales/ui/react";

<Center>
  <Stack>
    <h2>Page not found</h2>
    <p>The page may have moved.</p>
  </Stack>
</Center>
```

### Svelte

#### Full viewport

```svelte
<script>
  import { Center } from "@nnavales/ui/svelte";
</script>

<Center screen>
  <p>Signed in. Redirecting...</p>
</Center>
```

#### Error message

```svelte
<script>
  import { Center, Stack } from "@nnavales/ui/svelte";
</script>

<Center>
  <Stack>
    <h2>Page not found</h2>
    <p>The page may have moved.</p>
  </Stack>
</Center>
```
