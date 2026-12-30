# Command

Command palette list with local filtering. Rendered in its canonical search and list structure so the engine moves no nodes. Intended to live inside `Modal` or `Dialog`, which the engine closes on action.

## When to use

- Use Command to give users a searchable list of actions or destinations.
- Place it inside a Modal or Dialog for a command palette opened from a shortcut.

## When not to use

- Do not use Command as a primary navigation menu. Use NavigationMenu or Sidebar instead.
- Do not use Command for a single action button.

## Minimal usage

### Vanilla

```html
<div class="command">
  <div class="command-search">
    <input class="command-input" type="text" placeholder="Type a command..." aria-label="Command">
  </div>
  <div class="command-list">
    <div class="command-group">
      <div class="command-label">File</div>
      <button class="command-item" type="button" data-value="new-file">New file</button>
      <button class="command-item" type="button" data-value="save-file">Save file</button>
    </div>
  </div>
</div>
<script type="module">
  import { Command } from "@nnavales/ui";
  Command.init(document);
</script>
```

### React

```tsx
import { Command } from "@nnavales/ui/react";

<Command
  placeholder="Type a command..."
  items={[
    { value: "new-file", label: "New file" },
    { value: "save-file", label: "Save file" },
  ]}
/>
```

### Svelte

```svelte
<script>
  import { Command } from "@nnavales/ui/svelte";
</script>

<Command
  placeholder="Type a command..."
  items={[
    { value: "new-file", label: "New file" },
    { value: "save-file", label: "Save file" },
  ]}
/>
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
| `commandaction` | Custom event dispatched from the component element. |

### React

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `items` | Prop | `readonly CommandItemData[]` | - | Flat entries rendered into the list. Ignored when are provided. |
| `placeholder` | Prop | `string` | - | Placeholder text. |
| `onAction` | Event | `(detail: CommandActionDetail) => void` | - | Fires when an action is selected. |
| `groups` | Prop | `readonly CommandGroupData[]` | - | Grouped entries rendered into the list. Ignored when are provided. |
| `emptyText` | Prop | `string` | - | Text shown when there are no results. |
| `footer` | Slot | `ReactNode` | - | Footer content. |
| `children` | Slot | `ReactNode` | - | Custom list content (takes precedence over items and groups). |

#### Children and subcomponents

#### CommandEntry

Single command entry for compositional use.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `value` (required) | Prop | `string` | - | Action value reported on selection. |
| `disabled` | Prop | `boolean` | `false` | Disables selection. |
| `className` | Prop | `string` | - | Additional CSS classes. |

#### CommandGroup

Group wrapper for command entries.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `label` | Prop | `ReactNode` | - | Group heading label. |
| `className` | Prop | `string` | - | Additional CSS classes. |

#### Advanced props and events

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `className` | Prop | `string` | - | Additional CSS classes. |

### Svelte

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `items` | Prop | `readonly CommandItemData[]` | - | Flat entries rendered into the list. Ignored when are provided. |
| `placeholder` | Prop | `string` | - | Placeholder text. |
| `onAction` | Event | `(detail: CommandActionDetail) => void` | - | Fires when an action is selected. |
| `groups` | Prop | `readonly CommandGroupData[]` | - | Grouped entries rendered into the list. Ignored when are provided. |
| `emptyText` | Prop | `string` | - | Text shown when there are no results. |
| `footer` | Slot | `Snippet` | - | Footer content. |
| `children` | Slot | `Snippet` | - | Custom list content (takes precedence over items and groups). |

#### Children and subcomponents

#### CommandEntry

Single command entry for compositional use.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `value` (required) | Prop | `string` | - | Action value reported on selection. |
| `disabled` | Prop | `boolean` | `false` | Disables selection. |
| `class` | Prop | `string` | - | Additional CSS classes. |

#### CommandGroup

Group wrapper for command entries.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `label` | Prop | `Snippet` | - | Group heading label. |
| `class` | Prop | `string` | - | Additional CSS classes. |

#### Advanced props and events

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `class` | Prop | `string` | - | Additional CSS classes. |

### CSS classes

| Class | Kind | Description |
| --- | --- | --- |
| `.command` | Base | Command palette list with local filtering. |
| `.command-dialog` | Part | Dialog part of Command. |
| `.command-empty` | Part | Empty part of Command. |
| `.command-footer` | Part | Footer part of Command. |
| `.command-footer-hint` | Part | Footer hint part of Command. |
| `.command-group` | Part | Group part of Command. |
| `.command-item` | Part | Item part of Command. |
| `.command-item-icon` | Part | Icon element. |
| `.command-label` | Part | Label part of Command. |
| `.command-list` | Part | List part of Command. |
| `.command-search` | Part | Search part of Command. |
| `.command-search-icon` | Part | Icon element. |
| `.command-shortcut` | Part | Shortcut part of Command. |

### Data attributes

| Attribute | Values | Default |
| --- | --- | --- |
| `aria-disabled` | `false`, `true` | `false` |
| `data-empty-text` | - | - |
| `data-value` | - | - |

## Examples

### Vanilla

#### Grouped commands

```html
<div class="command">
  <div class="command-search">
    <input class="command-input" type="text" placeholder="Type a command..." aria-label="Command">
  </div>
  <div class="command-list">
    <div class="command-group">
      <div class="command-label">File</div>
      <button class="command-item" type="button" data-value="new-file">New file</button>
    </div>
    <div class="command-group">
      <div class="command-label">View</div>
      <button class="command-item" type="button" data-value="toggle-sidebar">Toggle sidebar</button>
    </div>
  </div>
  <div class="command-footer"><span class="command-footer-hint">Esc to close</span></div>
</div>
<script type="module">
  import { Command } from "@nnavales/ui";
  Command.init(document);
</script>
```

#### Empty state text

```html
<div class="command">
  <div class="command-search">
    <input class="command-input" type="text" placeholder="Search actions..." aria-label="Command">
  </div>
  <div class="command-list">
    <div class="command-empty" data-empty-text="No matching actions.">No matching actions.</div>
  </div>
</div>
<script type="module">
  import { Command } from "@nnavales/ui";
  Command.init(document);
</script>
```

### React

#### Action handler

```tsx
import { Command } from "@nnavales/ui/react";

<Command
  placeholder="Type a command..."
  groups={[
    { label: "File", items: [{ value: "new-file", label: "New file" }] },
    { label: "View", items: [{ value: "toggle-sidebar", label: "Toggle sidebar" }] },
  ]}
  onAction={(detail) => console.log(detail.value)}
/>
```

#### Empty state text

```tsx
import { Command } from "@nnavales/ui/react";

<Command
  placeholder="Search actions..."
  emptyText="No matching actions."
  items={[]}
/>
```

### Svelte

#### Grouped commands

```svelte
<script>
  import { Command } from "@nnavales/ui/svelte";
</script>

<Command
  placeholder="Type a command..."
  groups={[
    { label: "File", items: [{ value: "new-file", label: "New file" }] },
    { label: "View", items: [{ value: "toggle-sidebar", label: "Toggle sidebar" }] },
  ]}
  onAction={(detail) => console.log(detail.value)}
/>
```

#### Empty state text

```svelte
<script>
  import { Command } from "@nnavales/ui/svelte";
</script>

<Command
  placeholder="Search actions..."
  emptyText="No matching actions."
  items={[]}
/>
```
