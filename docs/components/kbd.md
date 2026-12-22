# Kbd

CSS-only keyboard key hint.

## When to use

- Use Kbd to show a keyboard key or shortcut in help text and menus.
- Use it for one key or a short sequence of keys.

## When not to use

- Do not use Kbd as a clickable button. It is a visual hint only.
- Do not use Kbd for long labels or full sentences.

## Minimal usage

### Vanilla

```html
<kbd class="kbd">Enter</kbd>
```

### React

```tsx
import { Kbd } from "@nnavales/ui/react";

<Kbd>Enter</Kbd>
```

### Svelte

```svelte
<script>
  import { Kbd } from "@nnavales/ui/svelte";
</script>

<Kbd>Enter</Kbd>
```

## API

### Vanilla

This component has no vanilla methods or options. Use the CSS classes, attributes, and variables below.

### React

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `children` | Slot | `ReactNode` | - | Content rendered inside the component. |
| `className` | Prop | `string` | - | Additional CSS classes. |

### Svelte

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `children` | Slot | `Snippet` | - | Content rendered inside the component. |
| `class` | Prop | `string` | - | Additional CSS classes. |

### CSS classes

| Class | Kind | Description |
| --- | --- | --- |
| `.kbd` | Base | CSS-only keyboard key hint. |

## Examples

### Vanilla

#### Shortcut

```html
<p>Save changes <kbd class="kbd">Ctrl</kbd> + <kbd class="kbd">S</kbd></p>
```

#### Escape hint

```html
<p>Press <kbd class="kbd">Esc</kbd> to close the dialog.</p>
```

### React

#### Shortcut

```tsx
import { Kbd } from "@nnavales/ui/react";

<p>Save changes <Kbd>Ctrl</Kbd> + <Kbd>S</Kbd></p>
```

#### Escape hint

```tsx
import { Kbd } from "@nnavales/ui/react";

<p>Press <Kbd>Esc</Kbd> to close the dialog.</p>
```

### Svelte

#### Shortcut

```svelte
<script>
  import { Kbd } from "@nnavales/ui/svelte";
</script>

<p>Save changes <Kbd>Ctrl</Kbd> + <Kbd>S</Kbd></p>
```

#### Escape hint

```svelte
<script>
  import { Kbd } from "@nnavales/ui/svelte";
</script>

<p>Press <Kbd>Esc</Kbd> to close the dialog.</p>
```
