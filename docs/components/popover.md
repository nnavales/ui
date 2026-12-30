# Popover

Click-driven popover panel anchored to its trigger.

## When to use

- Use Popover to show interactive content anchored to a trigger on click.
- Use it for filters, quick forms, and contextual settings.

## When not to use

- Do not use Popover for a short hint on hover. Use Tooltip instead.
- Do not place primary page actions only inside a Popover.

## Minimal usage

### Vanilla

```html
<div class="popover">
  <button class="btn" type="button">Options</button>
  <div class="popover-content">
    <p>Popover content.</p>
  </div>
</div>
<script type="module">
  import { Popover } from "@nnavales/ui";
  Popover.init(document);
</script>
```

### React

```tsx
import { Button, Popover } from "@nnavales/ui/react";

<Popover
  trigger={<Button>Options</Button>}
  content={<p>Popover content.</p>}
/>
```

### Svelte

```svelte
<script>
  import { Button, Popover } from "@nnavales/ui/svelte";
</script>

<Popover content="Popover content.">
  {#snippet trigger()}<Button>Options</Button>{/snippet}
</Popover>
```

## API

### Vanilla

#### Methods

| Method | Signature | Description |
| --- | --- | --- |
| `init` | `(root?: ParentNode) => ComponentController[]` | Initializes component instances inside a root. |
| `of` | `(element: Element \| null \| undefined) => ComponentController \| undefined` | Returns the controller attached to an element. |
| `destroy` | `(root?: ParentNode) => void` | Destroys component instances inside a root. |
| `create` | `(options: PopoverOptions) => HTMLElement` | Creates a detached element from options. |
| `mount` | `(container: HTMLElement \| null, options: PopoverOptions) => PopoverController \| null` | Mounts a component into a container. |

#### Events

| Event | Description |
| --- | --- |
| `popoverchange` | Custom event dispatched from the component element. |

### React

#### Props and events

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `content` (required) | Slot | `ReactNode` | - | Popover content. |
| `trigger` (required) | Slot | `ReactNode` | - | Element that toggles the popover. |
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
| `content` (required) | Slot | `Snippet` | - | Popover content. |
| `trigger` (required) | Slot | `Snippet` | - | Element that toggles the popover. |
| `open` | Prop | `boolean` | - | Controlled open state. |
| `defaultOpen` | Prop | `boolean` | `false` | The defaultOpen value. |
| `onOpenChange` | Event | `(detail: PopoverChangeDetail) => void` | - | Fires when visibility changes. |
| `side` | Prop | `PopoverSide` | - | The side value. Values: top, bottom, left, right. |
| `align` | Prop | `PopoverAlign` | - | The align value. Values: start, center, end. |
| `class` | Prop | `string` | - | Additional CSS classes. |

### CSS classes

| Class | Kind | Description |
| --- | --- | --- |
| `.popover` | Base | Click-driven popover panel anchored to its trigger. |
| `.popover-content` | Part | Content part of Popover. |

### Data attributes

| Attribute | Values | Default |
| --- | --- | --- |
| `data-align` | `center`, `end`, `start` | `center` |
| `data-side` | `bottom`, `left`, `right`, `top` | `bottom` |

### CSS variables

| Variable | Value |
| --- | --- |
| `--height` | `calc(100dvh - var(--spacing-4))` |
| `--width` | `calc(var(--u) * 80)` |

## Examples

### Vanilla

#### Filter form

```html
<div class="popover" data-side="bottom" data-align="end">
  <button class="btn" type="button">Filters</button>
  <div class="popover-content">
    <div class="stack">
      <label class="label" for="filter-status">Status</label>
      <select class="native-select" id="filter-status">
        <option>Active</option>
        <option>Archived</option>
      </select>
      <button class="btn btn-action btn-sm" type="button">Apply</button>
    </div>
  </div>
</div>
<script type="module">
  import { Popover } from "@nnavales/ui";
  Popover.init(document);
</script>
```

#### Controlled open

```html
<div class="popover" id="settings-popover" data-side="left">
  <button class="btn" id="open-popover" type="button">Settings</button>
  <div class="popover-content">
    <p>Quick settings.</p>
    <button class="btn btn-sm" id="close-popover" type="button">Done</button>
  </div>
</div>
<script type="module">
  import { Popover } from "@nnavales/ui";
  Popover.init(document);
  const host = document.getElementById("settings-popover");
  const controller = Popover.of(host);
  document.getElementById("open-popover").addEventListener("click", () => controller?.open());
  document.getElementById("close-popover").addEventListener("click", () => controller?.close());
</script>
```

### React

#### Filter form

```tsx
import { Button, Popover } from "@nnavales/ui/react";

<Popover
  side="bottom"
  align="end"
  trigger={<Button>Filters</Button>}
  content={
    <div className="stack">
      <label className="label" htmlFor="filter-status">Status</label>
      <select className="native-select" id="filter-status">
        <option>Active</option>
        <option>Archived</option>
      </select>
      <Button size="sm" variant="action">Apply</Button>
    </div>
  }
/>
```

#### Controlled open

```tsx
import { useState } from "react";
import { Button, Popover } from "@nnavales/ui/react";

export function SettingsPopover() {
  const [open, setOpen] = useState(false);
  return (
    <Popover
      open={open}
      side="left"
      onOpenChange={(detail) => setOpen(detail.open)}
      trigger={<Button onClick={() => setOpen(true)}>Settings</Button>}
      content={<Button size="sm" onClick={() => setOpen(false)}>Done</Button>}
    />
  );
}
```

### Svelte

#### Filter form

```svelte
<script>
  import { Button, Popover } from "@nnavales/ui/svelte";
</script>

{#snippet filters()}
  <div class="stack">
    <label class="label" for="filter-status">Status</label>
    <select class="native-select" id="filter-status">
      <option>Active</option>
      <option>Archived</option>
    </select>
    <Button size="sm" variant="action">Apply</Button>
  </div>
{/snippet}

<Popover side="bottom" align="end" content={filters}>
  {#snippet trigger()}<Button>Filters</Button>{/snippet}
</Popover>
```

#### Controlled open

```svelte
<script>
  import { Button, Popover } from "@nnavales/ui/svelte";
  let open = $state(false);
</script>

<Popover side="left" {open} onOpenChange={(detail) => (open = detail.open)} content="Quick settings.">
  {#snippet trigger()}<Button onclick={() => (open = true)}>Settings</Button>{/snippet}
</Popover>
```
