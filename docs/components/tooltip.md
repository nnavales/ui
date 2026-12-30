# Tooltip

Hover and focus tooltip.

## When to use

- Use Tooltip to explain an icon button or a short label on hover and focus.
- Keep the text to one short sentence.

## When not to use

- Do not put interactive elements inside a Tooltip. Use Popover instead.
- Do not repeat visible text in a Tooltip unless the control has no visible label.

## Minimal usage

### Vanilla

```html
<span class="tooltip">
  <button class="btn btn-icon btn-ghost" type="button" aria-label="Search">?</button>
  <span class="tooltip-content" role="tooltip">Search projects</span>
</span>
<script type="module">
  import { Popover } from "@nnavales/ui";
  Popover.init(document);
</script>
```

### React

```tsx
import { Button, Tooltip } from "@nnavales/ui/react";

<Tooltip
  trigger={<Button variant="ghost" icon aria-label="Search">?</Button>}
  content="Search projects"
/>
```

### Svelte

```svelte
<script>
  import { Button, Tooltip } from "@nnavales/ui/svelte";
</script>

<Tooltip content="Search projects">
  {#snippet trigger()}<Button variant="ghost" icon aria-label="Search">?</Button>{/snippet}
</Tooltip>
```

## API

### Vanilla

This component has no vanilla methods or options. Use the CSS classes, attributes, and variables below.

### React

#### Props and events

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `content` (required) | Slot | `ReactNode` | - | Tooltip content. |
| `trigger` (required) | Slot | `ReactNode` | - | Element that shows the tooltip. |
| `open` | Prop | `boolean` | - | Controlled open state. |
| `defaultOpen` | Prop | `boolean` | `false` | The defaultOpen value. |
| `onOpenChange` | Event | `(detail: PopoverChangeDetail) => void` | - | Fires when visibility changes. |
| `side` | Prop | `PopoverSide` | - | The side value. Values: top, bottom, left, right. |
| `align` | Prop | `PopoverAlign` | - | The align value. Values: start, center, end. |
| `className` | Prop | `string` | - | Additional CSS classes. |

### Svelte

#### Props and events

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `content` (required) | Slot | `Snippet` | - | Tooltip content. |
| `trigger` (required) | Slot | `Snippet` | - | Element that shows the tooltip. |
| `open` | Prop | `boolean` | - | Controlled open state. |
| `defaultOpen` | Prop | `boolean` | `false` | The defaultOpen value. |
| `onOpenChange` | Event | `(detail: PopoverChangeDetail) => void` | - | Fires when visibility changes. |
| `side` | Prop | `PopoverSide` | - | The side value. Values: top, bottom, left, right. |
| `align` | Prop | `PopoverAlign` | - | The align value. Values: start, center, end. |
| `class` | Prop | `string` | - | Additional CSS classes. |

### CSS classes

| Class | Kind | Description |
| --- | --- | --- |
| `.tooltip` | Base | Hover and focus tooltip. |
| `.tooltip-content` | Part | Content part of Tooltip. |

### Data attributes

| Attribute | Values | Default |
| --- | --- | --- |
| `data-align` | `center`, `end`, `start` | `center` |
| `data-side` | `bottom`, `left`, `right`, `top` | `top` |

## Examples

### Vanilla

#### Bottom tooltip

```html
<span class="tooltip" data-side="bottom">
  <button class="btn btn-ghost" type="button">Copy link</button>
  <span class="tooltip-content" role="tooltip">Copy the share link</span>
</span>
<script type="module">
  import { Popover } from "@nnavales/ui";
  Popover.init(document);
</script>
```

#### Aligned start

```html
<span class="tooltip" data-align="start">
  <button class="btn btn-icon btn-ghost" type="button" aria-label="Information">i</button>
  <span class="tooltip-content" role="tooltip">Billing starts on the first day</span>
</span>
<script type="module">
  import { Popover } from "@nnavales/ui";
  Popover.init(document);
</script>
```

### React

#### Bottom tooltip

```tsx
import { Button, Tooltip } from "@nnavales/ui/react";

<Tooltip
  side="bottom"
  trigger={<Button variant="ghost">Copy link</Button>}
  content="Copy the share link"
/>
```

#### Aligned start

```tsx
import { Button, Tooltip } from "@nnavales/ui/react";

<Tooltip
  align="start"
  trigger={<Button variant="ghost" icon aria-label="Information">i</Button>}
  content="Billing starts on the first day"
/>
```

### Svelte

#### Bottom tooltip

```svelte
<script>
  import { Button, Tooltip } from "@nnavales/ui/svelte";
</script>

<Tooltip side="bottom" content="Copy the share link">
  {#snippet trigger()}<Button variant="ghost">Copy link</Button>{/snippet}
</Tooltip>
```

#### Aligned start

```svelte
<script>
  import { Button, Tooltip } from "@nnavales/ui/svelte";
</script>

<Tooltip align="start" content="Billing starts on the first day">
  {#snippet trigger()}<Button variant="ghost" icon aria-label="Information">i</Button>{/snippet}
</Tooltip>
```
