# Select

Select listbox rendered in the engine's canonical structure. Item and group changes remount the subtree on a fresh DOM node,
because the engine moves list items into its own scroll wrapper
and caches them at mount.

## When to use

- Use Select to let users pick one value from a list of five or more options.
- Use the searchable form when the list is long or grouped.

## When not to use

- Do not use Select for two or three options. Use Radio or ToggleGroup instead.
- Do not change items or groups while mounted. Pass a new key to remount.

## Minimal usage

### Vanilla

```html
<label class="label" for="fruit">Fruit</label>
<div class="select">
  <span class="select-value" data-placeholder>Select a fruit</span>
  <div class="select-group">
    <button class="select-item" type="button" data-value="apple">Apple</button>
    <button class="select-item" type="button" data-value="banana">Banana</button>
  </div>
</div>
<script type="module">
  import { Select } from "@nnavales/ui";
  Select.init(document);
</script>
```

### React

```tsx
import { Select } from "@nnavales/ui/react";

<Select
  placeholder="Select a fruit"
  items={[
    { value: "apple", label: "Apple" },
    { value: "banana", label: "Banana" },
  ]}
/>
```

### Svelte

```svelte
<script>
  import { Select } from "@nnavales/ui/svelte";
</script>

<Select
  placeholder="Select a fruit"
  items={[
    { value: "apple", label: "Apple" },
    { value: "banana", label: "Banana" },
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
| `create` | `(options?: SelectOptions) => HTMLElement` | Creates a detached element from options. |
| `mount` | `(container: HTMLElement \| null, options?: SelectOptions) => ElementController<SelectController> \| null` | Mounts a component into a container. |

#### Events

| Event | Description |
| --- | --- |
| `selectchange` | Custom event dispatched from the component element. |

### React

#### Props and events

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `items` | Prop | `readonly SelectItemData[]` | - | Items to render. |
| `value` | Prop | `string \| null` | - | Controlled value. |
| `defaultValue` | Prop | `string \| null` | - | Initial value when uncontrolled. |
| `placeholder` | Prop | `string` | `""` | Placeholder text. |
| `label` | Prop | `string` | - | Accessible name for the trigger. |
| `onValueChange` | Event | `(detail: SelectChangeDetail) => void` | - | Fires when the selected value changes. |
| `groups` | Prop | `readonly SelectGroupData[]` | - | Groups of items. |
| `searchable` | Prop | `boolean` | `false` | Enables filtering by text. |
| `size` | Prop | `"sm" \| "lg"` | - | Visual size. Values: sm, lg. |
| `disabled` | Prop | `boolean` | `false` | Disables interaction. |
| `invalid` | Prop | `boolean` | `false` | Marks the control as invalid. |
| `children` | Slot | `ReactNode` | - | Custom content rendered inside the component. |
| `className` | Prop | `string` | - | Additional CSS classes. |

### Svelte

#### Props and events

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `items` | Prop | `readonly SelectItemData[]` | - | Items to render. |
| `value` | Prop | `string \| null` | - | Controlled value. |
| `defaultValue` | Prop | `string \| null` | - | Initial value when uncontrolled. |
| `placeholder` | Prop | `string` | `""` | Placeholder text. |
| `label` | Prop | `string` | - | Accessible name for the trigger. |
| `onValueChange` | Event | `(detail: SelectChangeDetail) => void` | - | Fires when the selected value changes. |
| `groups` | Prop | `readonly SelectGroupData[]` | - | Groups of items. |
| `searchable` | Prop | `boolean` | `false` | Enables filtering by text. |
| `size` | Prop | `"sm" \| "lg"` | - | Visual size. Values: sm, lg. |
| `disabled` | Prop | `boolean` | `false` | Disables interaction. |
| `invalid` | Prop | `boolean` | `false` | Marks the control as invalid. |
| `children` | Slot | `Snippet` | - | Custom content rendered inside the component. |
| `class` | Prop | `string` | - | Additional CSS classes. |

### CSS classes

| Class | Kind | Description |
| --- | --- | --- |
| `.select` | Base | Select listbox rendered in the engine's canonical structure. |
| `.select-sm` | Size | Small size. |
| `.select-lg` | Size | Large size. |
| `.select-group` | Part | Group part of Select. |
| `.select-group-label` | Part | Group label part of Select. |
| `.select-item` | Part | Item part of Select. |
| `.select-search` | Part | Search part of Select. |

### Data attributes

| Attribute | Values | Default |
| --- | --- | --- |
| `data-value` | `any string` | - |

## Examples

### Vanilla

#### Grouped searchable select

```html
<p class="label">Fruit</p>
<div class="select">
  <span class="select-value" data-placeholder>Select a fruit</span>
  <div class="select-search">
    <input class="input" type="search" placeholder="Search...">
  </div>
  <div class="select-group">
    <div class="select-group-label">Tropical</div>
    <button class="select-item" type="button" data-value="mango">Mango</button>
    <button class="select-item" type="button" data-value="papaya">Papaya</button>
  </div>
  <div class="select-group">
    <div class="select-group-label">Berries</div>
    <button class="select-item" type="button" data-value="blueberry">Blueberry</button>
  </div>
</div>
<script type="module">
  import { Select } from "@nnavales/ui";
  Select.init(document);
</script>
```

#### Invalid select

```html
<label class="label" for="role">Role</label>
<div class="select" aria-invalid="true">
  <span class="select-value" data-placeholder>Choose a role</span>
  <div class="select-group">
    <button class="select-item" type="button" data-value="admin">Admin</button>
    <button class="select-item" type="button" data-value="member">Member</button>
  </div>
</div>
<script type="module">
  import { Select } from "@nnavales/ui";
  Select.init(document);
</script>
```

### React

#### Grouped searchable select

```tsx
import { Select } from "@nnavales/ui/react";

<Select
  label="Fruit"
  searchable
  placeholder="Select a fruit"
  groups={[
    { label: "Tropical", items: [{ value: "mango", label: "Mango" }, { value: "papaya", label: "Papaya" }] },
    { label: "Berries", items: [{ value: "blueberry", label: "Blueberry" }] },
  ]}
/>
```

#### Invalid select

```tsx
import { Select } from "@nnavales/ui/react";

<Select
  label="Role"
  placeholder="Choose a role"
  invalid
  items={[
    { value: "admin", label: "Admin" },
    { value: "member", label: "Member" },
  ]}
/>
```

### Svelte

#### Grouped searchable select

```svelte
<script>
  import { Select } from "@nnavales/ui/svelte";
</script>

<Select
  label="Fruit"
  searchable
  placeholder="Select a fruit"
  groups={[
    { label: "Tropical", items: [{ value: "mango", label: "Mango" }, { value: "papaya", label: "Papaya" }] },
    { label: "Berries", items: [{ value: "blueberry", label: "Blueberry" }] },
  ]}
/>
```

#### Invalid select

```svelte
<script>
  import { Select } from "@nnavales/ui/svelte";
</script>

<Select
  label="Role"
  placeholder="Choose a role"
  invalid
  items={[
    { value: "admin", label: "Admin" },
    { value: "member", label: "Member" },
  ]}
/>
```
