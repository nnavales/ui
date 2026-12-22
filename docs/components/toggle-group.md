# ToggleGroup

Single-select toggle group. The engine owns `aria-pressed` after
mount.

## When to use

- Use ToggleGroup to pick one option from a small set of modes, such as alignment.
- Use the vertical orientation when options sit in a narrow column.

## When not to use

- Do not use ToggleGroup for applying or removing independent flags. Use Checkbox instead.
- Do not use ToggleGroup for navigation between pages. Use Tabs or links instead.

## Minimal usage

### Vanilla

```html
<div class="toggle-group" role="group" aria-label="Alignment">
  <button class="toggle-group-item" type="button" data-value="left" aria-pressed="false">Left</button>
  <button class="toggle-group-item" type="button" data-value="center" aria-pressed="true">Center</button>
  <button class="toggle-group-item" type="button" data-value="right" aria-pressed="false">Right</button>
</div>
<script type="module">
  import { ToggleGroup } from "@nnavales/ui";
  ToggleGroup.init(document);
</script>
```

### React

```tsx
import { ToggleGroup } from "@nnavales/ui/react";

<ToggleGroup
  aria-label="Alignment"
  defaultValue="center"
  items={[
    { value: "left", label: "Left" },
    { value: "center", label: "Center" },
    { value: "right", label: "Right" },
  ]}
/>
```

### Svelte

```svelte
<script>
  import { ToggleGroup } from "@nnavales/ui/svelte";
</script>

<ToggleGroup
  aria-label="Alignment"
  defaultValue="center"
  items={[
    { value: "left", label: "Left" },
    { value: "center", label: "Center" },
    { value: "right", label: "Right" },
  ]}
/>
```

## API

### Vanilla

#### Methods

| Method | Signature | Description |
| --- | --- | --- |
| `init` | `(root?: ParentNode) => ElementController<TController, TElement>[]` | Initializes component instances inside a root. |
| `of` | `(element: Element \| null \| undefined) => ElementController<TController, TElement> \| undefined` | Returns the controller attached to an element. |
| `destroy` | `(root?: ParentNode) => void` | Destroys component instances inside a root. |

#### Events

| Event | Description |
| --- | --- |
| `togglegroupchange` | Custom event dispatched from the component element. |

### React

#### Props and events

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `items` (required) | Prop | `readonly ToggleGroupItem[]` | - | Items to render. |
| `value` | Prop | `string \| null` | - | Controlled value. Synced through the engine when it changes. |
| `defaultValue` | Prop | `string \| null` | - | Initial value when uncontrolled. |
| `onValueChange` | Event | `(detail: ToggleGroupChangeDetail) => void` | - | Fires when the selected value changes. |
| `orientation` | Prop | `"horizontal" \| "vertical"` | `"horizontal"` | Layout orientation. Values: horizontal, vertical. |
| `size` | Prop | `ToggleGroupSize` | `"md"` | Visual size. Values: sm, md, lg. |
| `className` | Prop | `string` | - | Additional CSS classes. |

### Svelte

#### Props and events

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `items` (required) | Prop | `readonly ToggleGroupItem[]` | - | Items to render. |
| `value` | Prop | `string \| null` | - | Controlled value. Synced through the engine when it changes. |
| `defaultValue` | Prop | `string \| null` | - | Initial value when uncontrolled. |
| `onValueChange` | Event | `(detail: ToggleGroupChangeDetail) => void` | - | Fires when the selected value changes. |
| `orientation` | Prop | `"horizontal" \| "vertical"` | `"horizontal"` | Layout orientation. Values: horizontal, vertical. |
| `size` | Prop | `ToggleGroupSize` | `"md"` | Visual size. Values: sm, md, lg. |
| `class` | Prop | `string` | - | Additional CSS classes. |

### CSS classes

| Class | Kind | Description |
| --- | --- | --- |
| `.toggle-group` | Base | Single-select toggle group. |
| `.toggle-group-sm` | Size | Small size. |
| `.toggle-group-lg` | Size | Large size. |
| `.toggle-group-vertical` | Layout | Vertical orientation. |
| `.toggle-group-indicator` | Part | Indicator part of ToggleGroup. |
| `.toggle-group-item` | Part | Item part of ToggleGroup. |

## Examples

### Vanilla

#### Vertical group

```html
<div class="toggle-group toggle-group-vertical toggle-group-sm" role="group" aria-label="Density">
  <button class="toggle-group-item" type="button" data-value="compact" aria-pressed="true">Compact</button>
  <button class="toggle-group-item" type="button" data-value="comfortable" aria-pressed="false">Comfortable</button>
</div>
<script type="module">
  import { ToggleGroup } from "@nnavales/ui";
  ToggleGroup.init(document);
</script>
```

#### No default selection

```html
<div class="toggle-group" role="group" aria-label="View">
  <button class="toggle-group-item" type="button" data-value="list" aria-pressed="false">List</button>
  <button class="toggle-group-item" type="button" data-value="grid" aria-pressed="false">Grid</button>
</div>
<script type="module">
  import { ToggleGroup } from "@nnavales/ui";
  ToggleGroup.init(document);
</script>
```

### React

#### Vertical group

```tsx
import { ToggleGroup } from "@nnavales/ui/react";

<ToggleGroup
  aria-label="Density"
  orientation="vertical"
  size="sm"
  defaultValue="compact"
  items={[
    { value: "compact", label: "Compact" },
    { value: "comfortable", label: "Comfortable" },
  ]}
/>
```

#### Controlled value

```tsx
import { useState } from "react";
import { ToggleGroup } from "@nnavales/ui/react";

export function ViewToggle() {
  const [view, setView] = useState<string | null>(null);
  return (
    <ToggleGroup
      aria-label="View"
      value={view}
      onValueChange={(detail) => setView(detail.value)}
      items={[
        { value: "list", label: "List" },
        { value: "grid", label: "Grid" },
      ]}
    />
  );
}
```

### Svelte

#### Vertical group

```svelte
<script>
  import { ToggleGroup } from "@nnavales/ui/svelte";
</script>

<ToggleGroup
  aria-label="Density"
  orientation="vertical"
  size="sm"
  defaultValue="compact"
  items={[
    { value: "compact", label: "Compact" },
    { value: "comfortable", label: "Comfortable" },
  ]}
/>
```

#### No default selection

```svelte
<script>
  import { ToggleGroup } from "@nnavales/ui/svelte";
</script>

<ToggleGroup
  aria-label="View"
  items={[
    { value: "list", label: "List" },
    { value: "grid", label: "Grid" },
  ]}
/>
```
