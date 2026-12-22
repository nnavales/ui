# Button

CSS-only button. Renders a native `<button>` with the library classes;
there is no engine to mount. Link-styled buttons should use a real
anchor with class `btn btn-link` in markup instead.

## When to use

- Use Button for an action that changes state or submits data.
- Use the link variant or an anchor with the link class for navigation.

## When not to use

- Do not use a Button to navigate when a real link works. Use an anchor instead.
- Do not use more than one action button in the same view unless the actions are equal in weight.

## Minimal usage

### Vanilla

```html
<button class="btn btn-action" type="button">Save changes</button>
```

### React

```tsx
import { Button } from "@nnavales/ui/react";

<Button variant="action">Save changes</Button>
```

### Svelte

```svelte
<script>
  import { Button } from "@nnavales/ui/svelte";
</script>

<Button variant="action">Save changes</Button>
```

## API

### Vanilla

This component has no vanilla methods or options. Use the CSS classes, attributes, and variables below.

### React

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `icon` | Prop | `boolean` | `false` | Square padding for an icon-only button. Requires an accessible name such as `aria-label`. |
| `variant` | Prop | `ButtonVariant` | - | Visual variant. Values: default, ghost, destructive, action, link. |
| `size` | Prop | `ButtonSize` | `"md"` | Visual size. Values: sm, md, lg. |
| `block` | Prop | `boolean` | `false` | Full width. |
| `between` | Prop | `boolean` | `false` | Pushes the first and last to opposite edges. |
| `start` | Prop | `boolean` | `false` | Aligns to the start edge. |
| `children` | Slot | `ReactNode` | - | Content rendered inside the component. |
| `className` | Prop | `string` | - | Additional CSS classes. |

### Svelte

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `icon` | Prop | `boolean` | `false` | Square padding for an icon-only button. Requires an accessible name such as `aria-label`. |
| `variant` | Prop | `ButtonVariant` | - | Visual variant. Values: default, ghost, destructive, action, link. |
| `size` | Prop | `ButtonSize` | `"md"` | Visual size. Values: sm, md, lg. |
| `block` | Prop | `boolean` | `false` | Full width. |
| `between` | Prop | `boolean` | `false` | Pushes the first and last to opposite edges. |
| `start` | Prop | `boolean` | `false` | Aligns to the start edge. |
| `children` | Slot | `Snippet` | - | Content rendered inside the component. |
| `class` | Prop | `string` | - | Additional CSS classes. |

### CSS classes

| Class | Kind | Description |
| --- | --- | --- |
| `.btn` | Base | Required base class on a native button element. Default size is medium. |
| `.btn-sm` | Size | Small control height from the --control-height-sm token. |
| `.btn-lg` | Size | Large control height from the --control-height-lg token. |
| `.btn-action` | Variant | Filled foreground background for the primary action. |
| `.btn-default` | Variant | Explicit default variant. A bare .btn is already the default. |
| `.btn-destructive` | Variant | Destructive styling for dangerous actions. |
| `.btn-ghost` | Variant | Transparent background that appears on hover. |
| `.btn-link` | Variant | Link styling. Use it on a real anchor element instead of a button. |
| `.btn-between` | Layout | Pushes the first and last children to opposite edges. |
| `.btn-block` | Layout | Full width of the container. |
| `.btn-icon` | Layout | Square padding for icon-only buttons. Requires an accessible name such as aria-label. |
| `.btn-start` | Layout | Aligns children to the start edge. |

## Examples

### Vanilla

#### Icon button

```html
<button class="btn btn-ghost btn-icon" type="button" aria-label="Search">
  <span aria-hidden="true">?</span>
</button>
```

#### Destructive action

```html
<button class="btn btn-destructive" type="button">Delete project</button>
```

### React

#### Icon button

```tsx
import { Button } from "@nnavales/ui/react";

<Button variant="ghost" icon aria-label="Search">?</Button>
```

#### Destructive action

```tsx
import { Button } from "@nnavales/ui/react";

<Button variant="destructive">Delete project</Button>
```

### Svelte

#### Icon button

```svelte
<script>
  import { Button } from "@nnavales/ui/svelte";
</script>

<Button variant="ghost" icon aria-label="Search">?</Button>
```

#### Destructive action

```svelte
<script>
  import { Button } from "@nnavales/ui/svelte";
</script>

<Button variant="destructive">Delete project</Button>
```
