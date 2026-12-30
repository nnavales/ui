# DropdownMenu

Dropdown menu composed from the `DropdownMenu*` parts below.

## When to use

- Use DropdownMenu to show a list of actions from a trigger button.
- Use it for row actions, account menus, and view options.

## When not to use

- Do not use DropdownMenu for navigation links in a page header. Use NavigationMenu instead.
- Do not hide required form fields inside a menu.

## Minimal usage

### Vanilla

```html
<div class="dropdown-menu">
  <button class="btn dropdown-menu-trigger" type="button">Actions</button>
  <div class="dropdown-menu-content">
    <button class="dropdown-menu-item" type="button" data-value="edit">Edit</button>
    <button class="dropdown-menu-item" type="button" data-value="duplicate">Duplicate</button>
    <div class="dropdown-menu-separator" role="separator"></div>
    <button class="dropdown-menu-item dropdown-menu-item-destructive" type="button" data-value="delete">Delete</button>
  </div>
</div>
<script type="module">
  import { DropdownMenu } from "@nnavales/ui";
  DropdownMenu.init(document);
</script>
```

### React

```tsx
import { Button, DropdownMenu, DropdownMenuItem, DropdownMenuSeparator } from "@nnavales/ui/react";

<DropdownMenu trigger={<Button>Actions</Button>}>
  <DropdownMenuItem value="edit">Edit</DropdownMenuItem>
  <DropdownMenuItem value="duplicate">Duplicate</DropdownMenuItem>
  <DropdownMenuSeparator />
  <DropdownMenuItem value="delete" destructive>Delete</DropdownMenuItem>
</DropdownMenu>
```

### Svelte

```svelte
<script>
  import { Button, DropdownMenu, DropdownMenuItem, DropdownMenuSeparator } from "@nnavales/ui/svelte";
</script>

<DropdownMenu>
  {#snippet trigger()}<Button>Actions</Button>{/snippet}
  <DropdownMenuItem value="edit">Edit</DropdownMenuItem>
  <DropdownMenuItem value="duplicate">Duplicate</DropdownMenuItem>
  <DropdownMenuSeparator />
  <DropdownMenuItem value="delete" destructive>Delete</DropdownMenuItem>
</DropdownMenu>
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
| `dropdownmenuaction` | Custom event dispatched from the component element. |

### React

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `trigger` (required) | Slot | `ReactNode` | - | Element that opens the menu. |
| `defaultOpen` | Prop | `boolean` | `false` | The defaultOpen value. |
| `onAction` | Event | `(detail: DropdownMenuActionDetail) => void` | - | Fires when an action is selected. |
| `align` | Prop | `DropdownMenuAlign` | - | The align value. Values: start, center, end. |
| `children` | Slot | `ReactNode` | - | Menu content. |

#### Children and subcomponents

#### DropdownMenuTrigger

Default trigger button.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `className` | Prop | `string` | - | Additional CSS classes. |

#### DropdownMenuItem

Menu item.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | Prop | `string` | - | Action value reported on selection. |
| `destructive` | Prop | `boolean` | `false` | Applies destructive styling. |
| `className` | Prop | `string` | - | Additional CSS classes. |

#### DropdownMenuCheckboxItem

Checkbox menu item.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | Prop | `string` | - | Action value reported on selection. |
| `defaultChecked` | Prop | `boolean` | `false` | Initial checked state. |
| `className` | Prop | `string` | - | Additional CSS classes. |

#### DropdownMenuRadioGroup

Group wrapper for radio menu items.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `className` | Prop | `string` | - | Additional CSS classes. |

#### DropdownMenuRadioItem

Radio menu item.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | Prop | `string` | - | Action value reported on selection. |
| `defaultChecked` | Prop | `boolean` | `false` | Initial checked state. |
| `className` | Prop | `string` | - | Additional CSS classes. |

#### DropdownMenuSub

Submenu wrapper.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `className` | Prop | `string` | - | Additional CSS classes. |

#### DropdownMenuSubTrigger

Trigger that opens a submenu.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | Prop | `string` | - | Action value reported on selection. |
| `className` | Prop | `string` | - | Additional CSS classes. |

#### DropdownMenuSubContent

Submenu content.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `className` | Prop | `string` | - | Additional CSS classes. |

#### DropdownMenuLabel

Section label.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `className` | Prop | `string` | - | Additional CSS classes. |

#### DropdownMenuSeparator

Separator between groups.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `className` | Prop | `string` | - | Additional CSS classes. |

#### DropdownMenuShortcut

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
| `trigger` (required) | Slot | `Snippet` | - | Element that opens the menu. |
| `defaultOpen` | Prop | `boolean` | `false` | The defaultOpen value. |
| `onAction` | Event | `(detail: DropdownMenuActionDetail) => void` | - | Fires when an action is selected. |
| `align` | Prop | `DropdownMenuAlign` | - | The align value. Values: start, center, end. |
| `children` | Slot | `Snippet` | - | Menu content. |

#### Children and subcomponents

#### DropdownMenuTrigger

Default trigger button.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `class` | Prop | `string` | - | Additional CSS classes. |

#### DropdownMenuItem

Menu item.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | Prop | `string` | - | Action value reported on selection. |
| `destructive` | Prop | `boolean` | `false` | Applies destructive styling. |
| `class` | Prop | `string` | - | Additional CSS classes. |

#### DropdownMenuCheckboxItem

Checkbox menu item.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | Prop | `string` | - | Action value reported on selection. |
| `defaultChecked` | Prop | `boolean` | `false` | Initial checked state. |
| `class` | Prop | `string` | - | Additional CSS classes. |

#### DropdownMenuRadioGroup

Group wrapper for radio menu items.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `class` | Prop | `string` | - | Additional CSS classes. |

#### DropdownMenuRadioItem

Radio menu item.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | Prop | `string` | - | Action value reported on selection. |
| `defaultChecked` | Prop | `boolean` | `false` | Initial checked state. |
| `class` | Prop | `string` | - | Additional CSS classes. |

#### DropdownMenuSub

Submenu wrapper.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `class` | Prop | `string` | - | Additional CSS classes. |

#### DropdownMenuSubTrigger

Trigger that opens a submenu.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | Prop | `string` | - | Action value reported on selection. |
| `class` | Prop | `string` | - | Additional CSS classes. |

#### DropdownMenuSubContent

Submenu content.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `class` | Prop | `string` | - | Additional CSS classes. |

#### DropdownMenuLabel

Section label.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `class` | Prop | `string` | - | Additional CSS classes. |

#### DropdownMenuSeparator

Separator between groups.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `class` | Prop | `string` | - | Additional CSS classes. |

#### DropdownMenuShortcut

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
| `.dropdown-menu` | Base | Dropdown menu composed from the `DropdownMenu*` parts below. |
| `.dropdown-menu-item-destructive` | Variant | Destructive variant. |
| `.dropdown-menu-checkbox-item` | Part | Checkbox item part of DropdownMenu. |
| `.dropdown-menu-content` | Part | Content part of DropdownMenu. |
| `.dropdown-menu-group` | Part | Group part of DropdownMenu. |
| `.dropdown-menu-item` | Part | Item part of DropdownMenu. |
| `.dropdown-menu-label` | Part | Label part of DropdownMenu. |
| `.dropdown-menu-radio-group` | Part | Radio group part of DropdownMenu. |
| `.dropdown-menu-radio-item` | Part | Radio item part of DropdownMenu. |
| `.dropdown-menu-separator` | Part | Separator part of DropdownMenu. |
| `.dropdown-menu-shortcut` | Part | Shortcut part of DropdownMenu. |
| `.dropdown-menu-sub` | Part | Sub part of DropdownMenu. |
| `.dropdown-menu-sub-content` | Part | Sub content part of DropdownMenu. |
| `.dropdown-menu-sub-trigger` | Part | Sub trigger part of DropdownMenu. |

### Data attributes

| Attribute | Values | Default |
| --- | --- | --- |
| `aria-disabled` | `false`, `true` | `false` |
| `data-align` | `center`, `end`, `start` | `start` |
| `data-value` | - | - |

## Examples

### Vanilla

#### Checkbox and radio items

```html
<div class="dropdown-menu">
  <button class="btn dropdown-menu-trigger" type="button">View</button>
  <div class="dropdown-menu-content">
    <div class="dropdown-menu-label">Display</div>
    <button class="dropdown-menu-checkbox-item" type="button" aria-checked="true" data-value="compact">Compact density</button>
    <div class="dropdown-menu-separator" role="separator"></div>
    <div class="dropdown-menu-radio-group" role="group" aria-label="Theme">
      <button class="dropdown-menu-radio-item" type="button" aria-checked="true" data-value="dark">Dark</button>
      <button class="dropdown-menu-radio-item" type="button" aria-checked="false" data-value="light">Light</button>
    </div>
  </div>
</div>
<script type="module">
  import { DropdownMenu } from "@nnavales/ui";
  DropdownMenu.init(document);
</script>
```

#### End aligned menu

```html
<div class="dropdown-menu" data-align="end">
  <button class="btn dropdown-menu-trigger" type="button">Account</button>
  <div class="dropdown-menu-content">
    <button class="dropdown-menu-item" type="button" data-value="profile">Profile</button>
    <button class="dropdown-menu-item" type="button" data-value="signout">Sign out</button>
  </div>
</div>
<script type="module">
  import { DropdownMenu } from "@nnavales/ui";
  DropdownMenu.init(document);
</script>
```

### React

#### Checkbox and radio items

```tsx
import {
  Button,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
} from "@nnavales/ui/react";

<DropdownMenu trigger={<Button>View</Button>}>
  <DropdownMenuLabel>Display</DropdownMenuLabel>
  <DropdownMenuCheckboxItem value="compact" defaultChecked>Compact density</DropdownMenuCheckboxItem>
  <DropdownMenuSeparator />
  <DropdownMenuRadioGroup>
    <DropdownMenuRadioItem value="dark" defaultChecked>Dark</DropdownMenuRadioItem>
    <DropdownMenuRadioItem value="light">Light</DropdownMenuRadioItem>
  </DropdownMenuRadioGroup>
</DropdownMenu>
```

#### End aligned menu

```tsx
import { Button, DropdownMenu, DropdownMenuItem } from "@nnavales/ui/react";

<DropdownMenu align="end" trigger={<Button>Account</Button>}>
  <DropdownMenuItem value="profile">Profile</DropdownMenuItem>
  <DropdownMenuItem value="signout">Sign out</DropdownMenuItem>
</DropdownMenu>
```

### Svelte

#### Checkbox and radio items

```svelte
<script>
  import {
    Button,
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuLabel,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuSeparator,
  } from "@nnavales/ui/svelte";
</script>

<DropdownMenu>
  {#snippet trigger()}<Button>View</Button>{/snippet}
  <DropdownMenuLabel>Display</DropdownMenuLabel>
  <DropdownMenuCheckboxItem value="compact" defaultChecked>Compact density</DropdownMenuCheckboxItem>
  <DropdownMenuSeparator />
  <DropdownMenuRadioGroup>
    <DropdownMenuRadioItem value="dark" defaultChecked>Dark</DropdownMenuRadioItem>
    <DropdownMenuRadioItem value="light">Light</DropdownMenuRadioItem>
  </DropdownMenuRadioGroup>
</DropdownMenu>
```

#### End aligned menu

```svelte
<script>
  import { Button, DropdownMenu, DropdownMenuItem } from "@nnavales/ui/svelte";
</script>

<DropdownMenu align="end">
  {#snippet trigger()}<Button>Account</Button>{/snippet}
  <DropdownMenuItem value="profile">Profile</DropdownMenuItem>
  <DropdownMenuItem value="signout">Sign out</DropdownMenuItem>
</DropdownMenu>
```
