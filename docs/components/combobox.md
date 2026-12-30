# Combobox

Combobox with engine-owned filtering, chips and clear button. Changing the item set requires a new key on this component.

## When to use

- Use Combobox to let users search and pick one or more values from a list.
- Use the multiple form when users can apply several filters or tags.

## When not to use

- Do not use Combobox for three or fewer fixed options. Use Select or Radio instead.
- Do not change the item list while mounted. Pass a new key to remount.

## Minimal usage

### Vanilla

```html
<label class="label" for="framework">Framework</label>
<div class="combobox">
  <input class="input combobox-input" id="framework" type="text" placeholder="Search frameworks...">
  <div class="combobox-content">
    <div class="combobox-list">
      <div class="combobox-item" data-value="react">React</div>
      <div class="combobox-item" data-value="svelte">Svelte</div>
    </div>
  </div>
</div>
<script type="module">
  import { Combobox } from "@nnavales/ui";
  Combobox.init(document);
</script>
```

### React

```tsx
import { Combobox, ComboboxItem } from "@nnavales/ui/react";

<Combobox placeholder="Search frameworks...">
  <ComboboxItem value="react">React</ComboboxItem>
  <ComboboxItem value="svelte">Svelte</ComboboxItem>
</Combobox>
```

### Svelte

```svelte
<script>
  import { Combobox, ComboboxItem } from "@nnavales/ui/svelte";
</script>

<Combobox placeholder="Search frameworks...">
  <ComboboxItem value="react">React</ComboboxItem>
  <ComboboxItem value="svelte">Svelte</ComboboxItem>
</Combobox>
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
| `comboboxchange` | Custom event dispatched from the component element. |

### React

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `placeholder` | Prop | `string` | - | Placeholder text. |
| `value` | Prop | `string \| string[] \| null` | - | Controlled value. String for single, string[] for multiple. |
| `defaultValue` | Prop | `string \| string[] \| null` | - | Initial value when uncontrolled. |
| `onValueChange` | Event | `(detail: ComboboxChangeDetail) => void` | - | Fires when the selected value changes. |
| `multiple` | Prop | `boolean` | `false` | Allows multiple values or open items. |
| `disabled` | Prop | `boolean` | `false` | Disables interaction. |
| `size` | Prop | `"sm" \| "lg"` | - | Visual size. Values: sm, lg. |
| `emptyText` | Prop | `string` | - | Text shown when there are no results. |
| `children` | Slot | `ReactNode` | - | Custom content rendered inside the component. |

#### Children and subcomponents

#### ComboboxItem

Selectable option item.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `value` (required) | Prop | `string` | - | Option value. |
| `selected` | Prop | `boolean` | `false` | Marks the item as selected. |
| `disabled` | Prop | `boolean` | `false` | Disables selection. |
| `className` | Prop | `string` | - | Additional CSS classes. |

#### ComboboxGroup

Group wrapper for related items.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `label` | Prop | `ReactNode` | - | Group heading label. |
| `className` | Prop | `string` | - | Additional CSS classes. |

#### ComboboxEmpty

Empty state shown when no items match.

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
| `placeholder` | Prop | `string` | - | Placeholder text. |
| `value` | Prop | `string \| string[] \| null` | - | Controlled value. String for single, string[] for multiple. |
| `defaultValue` | Prop | `string \| string[] \| null` | - | Initial value when uncontrolled. |
| `onValueChange` | Event | `(detail: ComboboxChangeDetail) => void` | - | Fires when the selected value changes. |
| `multiple` | Prop | `boolean` | `false` | Allows multiple values or open items. |
| `disabled` | Prop | `boolean` | `false` | Disables interaction. |
| `size` | Prop | `"sm" \| "lg"` | - | Visual size. Values: sm, lg. |
| `emptyText` | Prop | `string` | - | Text shown when there are no results. |
| `children` | Slot | `Snippet` | - | Custom content rendered inside the component. |

#### Children and subcomponents

#### ComboboxItem

Selectable option item.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `value` (required) | Prop | `string` | - | Option value. |
| `selected` | Prop | `boolean` | `false` | Marks the item as selected. |
| `disabled` | Prop | `boolean` | `false` | Disables selection. |
| `class` | Prop | `string` | - | Additional CSS classes. |

#### ComboboxGroup

Group wrapper for related items.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `label` | Prop | `Snippet` | - | Group heading label. |
| `class` | Prop | `string` | - | Additional CSS classes. |

#### ComboboxEmpty

Empty state shown when no items match.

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
| `.combobox` | Base | Combobox with engine-owned filtering, chips and clear button. |
| `.combobox-sm` | Size | Small size. |
| `.combobox-lg` | Size | Large size. |
| `.combobox-empty` | Part | Empty part of Combobox. |
| `.combobox-group` | Part | Group part of Combobox. |
| `.combobox-group-label` | Part | Group label part of Combobox. |
| `.combobox-item` | Part | Item part of Combobox. |

### Data attributes

| Attribute | Values | Default |
| --- | --- | --- |
| `data-empty-text` | - | - |
| `data-multiple` | `false`, `true` | `false` |
| `data-value` | - | - |

## Examples

### Vanilla

#### Multiple with chips

```html
<label class="label" for="tags">Frameworks</label>
<div class="combobox" data-multiple>
  <input class="combobox-chips-input" id="tags" type="text" placeholder="Add frameworks...">
  <div class="combobox-content">
    <div class="combobox-list">
      <div class="combobox-item" data-value="react">React</div>
      <div class="combobox-item" data-value="vue">Vue</div>
      <div class="combobox-item" data-value="svelte">Svelte</div>
    </div>
  </div>
</div>
<script type="module">
  import { Combobox } from "@nnavales/ui";
  Combobox.init(document);
</script>
```

#### Grouped items

```html
<label class="label" for="tool">Tool</label>
<div class="combobox">
  <input class="input combobox-input" id="tool" type="text" placeholder="Search tools...">
  <div class="combobox-content">
    <div class="combobox-group">
      <div class="combobox-group-label">Bundlers</div>
      <div class="combobox-item" data-value="vite">Vite</div>
      <div class="combobox-item" data-value="esbuild">esbuild</div>
    </div>
  </div>
</div>
<script type="module">
  import { Combobox } from "@nnavales/ui";
  Combobox.init(document);
</script>
```

### React

#### Multiple with chips

```tsx
import { Combobox, ComboboxItem } from "@nnavales/ui/react";

<Combobox multiple placeholder="Add frameworks...">
  <ComboboxItem value="react">React</ComboboxItem>
  <ComboboxItem value="vue">Vue</ComboboxItem>
  <ComboboxItem value="svelte">Svelte</ComboboxItem>
</Combobox>
```

#### Grouped items

```tsx
import { Combobox, ComboboxGroup, ComboboxItem } from "@nnavales/ui/react";

<Combobox placeholder="Search tools...">
  <ComboboxGroup>
    <ComboboxGroupLabel>Bundlers</ComboboxGroupLabel>
    <ComboboxItem value="vite">Vite</ComboboxItem>
    <ComboboxItem value="esbuild">esbuild</ComboboxItem>
  </ComboboxGroup>
</Combobox>
```

### Svelte

#### Multiple with chips

```svelte
<script>
  import { Combobox, ComboboxItem } from "@nnavales/ui/svelte";
</script>

<Combobox multiple placeholder="Add frameworks...">
  <ComboboxItem value="react">React</ComboboxItem>
  <ComboboxItem value="vue">Vue</ComboboxItem>
  <ComboboxItem value="svelte">Svelte</ComboboxItem>
</Combobox>
```

#### Grouped items

```svelte
<script>
  import { Combobox, ComboboxGroup, ComboboxItem } from "@nnavales/ui/svelte";
</script>

<Combobox placeholder="Search tools...">
  <ComboboxGroup>
    <ComboboxGroupLabel>Bundlers</ComboboxGroupLabel>
    <ComboboxItem value="vite">Vite</ComboboxItem>
    <ComboboxItem value="esbuild">esbuild</ComboboxItem>
  </ComboboxGroup>
</Combobox>
```
