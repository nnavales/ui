# ContextMenu

Right-click menu composed from the `ContextMenu*` parts below.

## When to use

- Use ContextMenu to show actions for the item under the pointer on right-click.
- Use it for secondary actions on files, rows, or canvas items.

## When not to use

- Do not hide the only way to complete a task in ContextMenu. Provide a visible control too.
- Do not use ContextMenu for primary page navigation.

## Minimal usage

### Vanilla

```html
<div class="context-menu">
  <div class="context-menu-trigger">Right-click this area</div>
  <div class="context-menu-content">
    <button class="context-menu-item" type="button" data-value="open">Open</button>
    <button class="context-menu-item" type="button" data-value="duplicate">Duplicate</button>
    <div class="context-menu-separator" role="separator"></div>
    <button class="context-menu-item context-menu-item-destructive" type="button" data-value="delete">Delete</button>
  </div>
</div>
<script type="module">
  import { ContextMenu } from "@nnavales/ui";
  ContextMenu.init(document);
</script>
```

### React

```tsx
import {
  ContextMenu,
  ContextMenuItem,
  ContextMenuSeparator,
} from "@nnavales/ui/react";

<ContextMenu trigger={<div>Right-click this area</div>}>
  <ContextMenuItem value="open">Open</ContextMenuItem>
  <ContextMenuItem value="duplicate">Duplicate</ContextMenuItem>
  <ContextMenuSeparator />
  <ContextMenuItem value="delete" destructive>Delete</ContextMenuItem>
</ContextMenu>
```

### Svelte

```svelte
<script>
  import {
    ContextMenu,
    ContextMenuItem,
    ContextMenuSeparator,
  } from "@nnavales/ui/svelte";
</script>

<ContextMenu>
  {#snippet trigger()}<div>Right-click this area</div>{/snippet}
  <ContextMenuItem value="open">Open</ContextMenuItem>
  <ContextMenuItem value="duplicate">Duplicate</ContextMenuItem>
  <ContextMenuSeparator />
  <ContextMenuItem value="delete" destructive>Delete</ContextMenuItem>
</ContextMenu>
```

## API

### Vanilla

#### Methods

| Method | Signature | Description |
| --- | --- | --- |
| `init` | `(root?: ParentNode) => ComponentController[]` | Initializes component instances inside a root. |
| `of` | `(element: Element \| null \| undefined) => ComponentController \| undefined` | Returns the controller attached to an element. |
| `destroy` | `(root?: ParentNode) => void` | Destroys component instances inside a root. |

#### Events

| Event | Description |
| --- | --- |
| `contextmenuaction` | Custom event dispatched from the component element. |

### React

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `trigger` (required) | Slot | `ReactNode` | - | Area that opens the menu on right click. |
| `onAction` | Event | `(detail: ContextMenuActionDetail) => void` | - | Fires when an action is selected. |
| `children` | Slot | `ReactNode` | - | Menu content. |

#### Children and subcomponents

#### ContextMenuItem

Menu item.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | Prop | `string` | - | Action value reported on selection. |
| `destructive` | Prop | `boolean` | `false` | Applies destructive styling. |
| `className` | Prop | `string` | - | Additional CSS classes. |

#### ContextMenuCheckboxItem

Checkbox menu item.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | Prop | `string` | - | Action value reported on selection. |
| `defaultChecked` | Prop | `boolean` | `false` | Initial checked state. |
| `className` | Prop | `string` | - | Additional CSS classes. |

#### ContextMenuRadioGroup

Group wrapper for radio menu items.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `className` | Prop | `string` | - | Additional CSS classes. |

#### ContextMenuRadioItem

Radio menu item.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | Prop | `string` | - | Action value reported on selection. |
| `defaultChecked` | Prop | `boolean` | `false` | Initial checked state. |
| `className` | Prop | `string` | - | Additional CSS classes. |

#### ContextMenuSub

Submenu wrapper.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `className` | Prop | `string` | - | Additional CSS classes. |

#### ContextMenuSubTrigger

Trigger that opens a submenu.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | Prop | `string` | - | Action value reported on selection. |
| `className` | Prop | `string` | - | Additional CSS classes. |

#### ContextMenuSubContent

Submenu content.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `className` | Prop | `string` | - | Additional CSS classes. |

#### ContextMenuLabel

Section label.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `className` | Prop | `string` | - | Additional CSS classes. |

#### ContextMenuSeparator

Separator between groups.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `className` | Prop | `string` | - | Additional CSS classes. |

#### ContextMenuShortcut

Keyboard shortcut hint.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `className` | Prop | `string` | - | Additional CSS classes. |

#### Advanced props and events

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `className` | Prop | `string` | - | Additional CSS classes. |

### Svelte

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `trigger` (required) | Slot | `Snippet` | - | Area that opens the menu on right click. |
| `onAction` | Event | `(detail: ContextMenuActionDetail) => void` | - | Fires when an action is selected. |
| `children` | Slot | `Snippet` | - | Menu content. |

#### Children and subcomponents

#### ContextMenuItem

Menu item.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | Prop | `string` | - | Action value reported on selection. |
| `destructive` | Prop | `boolean` | `false` | Applies destructive styling. |
| `class` | Prop | `string` | - | Additional CSS classes. |

#### ContextMenuCheckboxItem

Checkbox menu item.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | Prop | `string` | - | Action value reported on selection. |
| `defaultChecked` | Prop | `boolean` | `false` | Initial checked state. |
| `class` | Prop | `string` | - | Additional CSS classes. |

#### ContextMenuRadioGroup

Group wrapper for radio menu items.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `class` | Prop | `string` | - | Additional CSS classes. |

#### ContextMenuRadioItem

Radio menu item.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | Prop | `string` | - | Action value reported on selection. |
| `defaultChecked` | Prop | `boolean` | `false` | Initial checked state. |
| `class` | Prop | `string` | - | Additional CSS classes. |

#### ContextMenuSub

Submenu wrapper.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `class` | Prop | `string` | - | Additional CSS classes. |

#### ContextMenuSubTrigger

Trigger that opens a submenu.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | Prop | `string` | - | Action value reported on selection. |
| `class` | Prop | `string` | - | Additional CSS classes. |

#### ContextMenuSubContent

Submenu content.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `class` | Prop | `string` | - | Additional CSS classes. |

#### ContextMenuLabel

Section label.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `class` | Prop | `string` | - | Additional CSS classes. |

#### ContextMenuSeparator

Separator between groups.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `class` | Prop | `string` | - | Additional CSS classes. |

#### ContextMenuShortcut

Keyboard shortcut hint.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `class` | Prop | `string` | - | Additional CSS classes. |

#### Advanced props and events

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `class` | Prop | `string` | - | Additional CSS classes. |

### CSS classes

| Class | Kind | Description |
| --- | --- | --- |
| `.context-menu` | Base | Right-click menu composed from the `ContextMenu*` parts below. |
| `.context-menu-item-destructive` | Variant | Destructive variant. |
| `.context-menu-checkbox-item` | Part | Checkbox item part of ContextMenu. |
| `.context-menu-content` | Part | Content part of ContextMenu. |
| `.context-menu-group` | Part | Group part of ContextMenu. |
| `.context-menu-item` | Part | Item part of ContextMenu. |
| `.context-menu-label` | Part | Label part of ContextMenu. |
| `.context-menu-radio-group` | Part | Radio group part of ContextMenu. |
| `.context-menu-radio-item` | Part | Radio item part of ContextMenu. |
| `.context-menu-separator` | Part | Separator part of ContextMenu. |
| `.context-menu-shortcut` | Part | Shortcut part of ContextMenu. |
| `.context-menu-sub` | Part | Sub part of ContextMenu. |
| `.context-menu-sub-content` | Part | Sub content part of ContextMenu. |
| `.context-menu-sub-trigger` | Part | Sub trigger part of ContextMenu. |

### Data attributes

| Attribute | Values | Default |
| --- | --- | --- |
| `aria-disabled` | `false`, `true` | `false` |
| `data-value` | - | - |

## Examples

### Vanilla

#### Label and shortcut

```html
<div class="context-menu">
  <div class="context-menu-trigger">Right-click this row</div>
  <div class="context-menu-content">
    <div class="context-menu-label">Document</div>
    <button class="context-menu-item" type="button" data-value="copy-link">Copy link</button>
    <button class="context-menu-item" type="button" data-value="rename">Rename</button>
  </div>
</div>
<script type="module">
  import { ContextMenu } from "@nnavales/ui";
  ContextMenu.init(document);
</script>
```

#### Checkbox item

```html
<div class="context-menu">
  <div class="context-menu-trigger">Right-click the canvas</div>
  <div class="context-menu-content">
    <button class="context-menu-checkbox-item" type="button" aria-checked="true" data-value="grid">Show grid</button>
    <button class="context-menu-checkbox-item" type="button" data-value="rulers">Show rulers</button>
  </div>
</div>
<script type="module">
  import { ContextMenu } from "@nnavales/ui";
  ContextMenu.init(document);
</script>
```

### React

#### Label and shortcut

```tsx
import {
  ContextMenu,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuShortcut,
} from "@nnavales/ui/react";

<ContextMenu trigger={<div>Right-click this row</div>}>
  <ContextMenuLabel>Document</ContextMenuLabel>
  <ContextMenuItem value="copy-link">
    Copy link <ContextMenuShortcut>Ctrl+C</ContextMenuShortcut>
  </ContextMenuItem>
  <ContextMenuItem value="rename">Rename</ContextMenuItem>
</ContextMenu>
```

#### Checkbox item

```tsx
import { ContextMenu, ContextMenuCheckboxItem } from "@nnavales/ui/react";

<ContextMenu trigger={<div>Right-click the canvas</div>}>
  <ContextMenuCheckboxItem value="grid" defaultChecked>Show grid</ContextMenuCheckboxItem>
  <ContextMenuCheckboxItem value="rulers">Show rulers</ContextMenuCheckboxItem>
</ContextMenu>
```

### Svelte

#### Label and shortcut

```svelte
<script>
  import {
    ContextMenu,
    ContextMenuItem,
    ContextMenuLabel,
    ContextMenuShortcut,
  } from "@nnavales/ui/svelte";
</script>

<ContextMenu>
  {#snippet trigger()}<div>Right-click this row</div>{/snippet}
  <ContextMenuLabel>Document</ContextMenuLabel>
  <ContextMenuItem value="copy-link">
    Copy link <ContextMenuShortcut>Ctrl+C</ContextMenuShortcut>
  </ContextMenuItem>
  <ContextMenuItem value="rename">Rename</ContextMenuItem>
</ContextMenu>
```

#### Checkbox item

```svelte
<script>
  import { ContextMenu, ContextMenuCheckboxItem } from "@nnavales/ui/svelte";
</script>

<ContextMenu>
  {#snippet trigger()}<div>Right-click the canvas</div>{/snippet}
  <ContextMenuCheckboxItem value="grid" defaultChecked>Show grid</ContextMenuCheckboxItem>
  <ContextMenuCheckboxItem value="rulers">Show rulers</ContextMenuCheckboxItem>
</ContextMenu>
```
