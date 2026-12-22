# Resizable

Split panels separated by draggable handles. Drag a handle, or focus it and use the keyboard, to resize the panels.

## When to use

- Use Resizable to split a view into two or more panels that users can resize.
- Use it for code editors, file browsers, and comparison views.

## When not to use

- Do not use Resizable for content that fits in one column.
- Do not nest Resizable groups more than one level deep.

## Minimal usage

### Vanilla

```html
<div class="resizable-group" style="height: 12rem">
  <div class="resizable-panel" data-default-size="40"><p>Left panel</p></div>
  <div class="resizable-handle resizable-handle-visible"></div>
  <div class="resizable-panel" data-default-size="60"><p>Right panel</p></div>
</div>
<script type="module">
  import { Resizable } from "@nnavales/ui";
  Resizable.init(document);
</script>
```

### React

```tsx
import { ResizableGroup, ResizableHandle, ResizablePanel } from "@nnavales/ui/react";

<ResizableGroup style={{ height: "12rem" }}>
  <ResizablePanel defaultSize={40}><p>Left panel</p></ResizablePanel>
  <ResizableHandle visible />
  <ResizablePanel defaultSize={60}><p>Right panel</p></ResizablePanel>
</ResizableGroup>
```

### Svelte

```svelte
<script>
  import { ResizableGroup, ResizableHandle, ResizablePanel } from "@nnavales/ui/svelte";
</script>

<ResizableGroup style="height: 12rem">
  <ResizablePanel defaultSize={40}><p>Left panel</p></ResizablePanel>
  <ResizableHandle visible />
  <ResizablePanel defaultSize={60}><p>Right panel</p></ResizablePanel>
</ResizableGroup>
```

## API

### Vanilla

#### Methods

| Method | Signature | Description |
| --- | --- | --- |
| `init` | `(root?: ParentNode) => ElementController<TController, TElement>[]` | Initializes component instances inside a root. |
| `of` | `(element: Element \| null \| undefined) => ElementController<TController, TElement> \| undefined` | Returns the controller attached to an element. |
| `destroy` | `(root?: ParentNode) => void` | Destroys component instances inside a root. |

### React

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `children` | Slot | `ReactNode` | - | Panels and handles. |

#### Children and subcomponents

#### ResizableGroup

Group container.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `vertical` | Prop | `boolean` | `false` | Stacks panels vertically. |

#### ResizablePanel

Panel.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `defaultSize` | Prop | `number` | - | Initial percentage size. |

#### ResizableHandle

Drag handle.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `visible` | Prop | `boolean` | `true` | Shows the grip affordance. |

#### Advanced props and events

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `className` | Prop | `string` | - | Additional CSS classes. |

### Svelte

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `children` | Slot | `Snippet` | - | Panels and handles. |

#### Children and subcomponents

#### ResizableGroup

Group container.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `vertical` | Prop | `boolean` | `false` | Stacks panels vertically. |

#### ResizablePanel

Panel.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `defaultSize` | Prop | `number` | - | Initial percentage size. |

#### ResizableHandle

Drag handle.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `visible` | Prop | `boolean` | `true` | Shows the grip affordance. |

#### Advanced props and events

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `class` | Prop | `string` | - | Additional CSS classes. |

### CSS classes

| Class | Kind | Description |
| --- | --- | --- |
| `.resizable-group` | Base | Split panels separated by draggable handles. |
| `.resizable-vertical` | Layout | Vertical orientation. |
| `.resizable-handle` | Part | Resizable handle part of Resizable. |
| `.resizable-panel` | Part | Resizable panel part of Resizable. |
| `.resizable-handle-visible` | State | Visible state. |

### Data attributes

| Attribute | Values | Default |
| --- | --- | --- |
| `data-default-size` | - | - |

## Examples

### Vanilla

#### Vertical split

```html
<div class="resizable-group resizable-vertical" style="height: 20rem">
  <div class="resizable-panel" data-default-size="35"><p>Top panel</p></div>
  <div class="resizable-handle"></div>
  <div class="resizable-panel" data-default-size="65"><p>Bottom panel</p></div>
</div>
<script type="module">
  import { Resizable } from "@nnavales/ui";
  Resizable.init(document);
</script>
```

#### Three panels

```html
<div class="resizable-group" style="height: 12rem">
  <div class="resizable-panel" data-default-size="25"><p>Sidebar</p></div>
  <div class="resizable-handle resizable-handle-visible"></div>
  <div class="resizable-panel" data-default-size="50"><p>Editor</p></div>
  <div class="resizable-handle resizable-handle-visible"></div>
  <div class="resizable-panel" data-default-size="25"><p>Preview</p></div>
</div>
<script type="module">
  import { Resizable } from "@nnavales/ui";
  Resizable.init(document);
</script>
```

### React

#### Vertical split

```tsx
import { ResizableGroup, ResizableHandle, ResizablePanel } from "@nnavales/ui/react";

<ResizableGroup vertical style={{ height: "20rem" }}>
  <ResizablePanel defaultSize={35}><p>Top panel</p></ResizablePanel>
  <ResizableHandle />
  <ResizablePanel defaultSize={65}><p>Bottom panel</p></ResizablePanel>
</ResizableGroup>
```

#### Three panels

```tsx
import { ResizableGroup, ResizableHandle, ResizablePanel } from "@nnavales/ui/react";

<ResizableGroup style={{ height: "12rem" }}>
  <ResizablePanel defaultSize={25}><p>Sidebar</p></ResizablePanel>
  <ResizableHandle visible />
  <ResizablePanel defaultSize={50}><p>Editor</p></ResizablePanel>
  <ResizableHandle visible />
  <ResizablePanel defaultSize={25}><p>Preview</p></ResizablePanel>
</ResizableGroup>
```

### Svelte

#### Vertical split

```svelte
<script>
  import { ResizableGroup, ResizableHandle, ResizablePanel } from "@nnavales/ui/svelte";
</script>

<ResizableGroup vertical style="height: 20rem">
  <ResizablePanel defaultSize={35}><p>Top panel</p></ResizablePanel>
  <ResizableHandle />
  <ResizablePanel defaultSize={65}><p>Bottom panel</p></ResizablePanel>
</ResizableGroup>
```

#### Three panels

```svelte
<script>
  import { ResizableGroup, ResizableHandle, ResizablePanel } from "@nnavales/ui/svelte";
</script>

<ResizableGroup style="height: 12rem">
  <ResizablePanel defaultSize={25}><p>Sidebar</p></ResizablePanel>
  <ResizableHandle visible />
  <ResizablePanel defaultSize={50}><p>Editor</p></ResizablePanel>
  <ResizableHandle visible />
  <ResizablePanel defaultSize={25}><p>Preview</p></ResizablePanel>
</ResizableGroup>
```
