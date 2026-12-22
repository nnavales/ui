# NativeSelect

Native select in its layout wrapper.

## When to use

- Use NativeSelect for a short list of fixed options where the browser control is enough.
- Use it in forms and filters when custom option styling is not needed.

## When not to use

- Do not use NativeSelect for searchable or grouped options. Use Select or Combobox instead.
- Do not use NativeSelect for more than a few dozen options.

## Minimal usage

### Vanilla

```html
<label class="label" for="city">City</label>
<select class="native-select" id="city">
  <option value="caba">CABA</option>
  <option value="gba">Buenos Aires</option>
</select>
<script type="module">
  import { NativeSelect } from "@nnavales/ui";
  NativeSelect.init(document);
</script>
```

### React

```tsx
import { Label, NativeSelect } from "@nnavales/ui/react";

<Label htmlFor="city">City</Label>
<NativeSelect
  id="city"
  options={[
    { value: "caba", label: "CABA" },
    { value: "gba", label: "Buenos Aires" },
  ]}
/>
```

### Svelte

```svelte
<script>
  import { Label, NativeSelect } from "@nnavales/ui/svelte";
</script>

<Label htmlFor="city">City</Label>
<NativeSelect
  id="city"
  options={[
    { value: "caba", label: "CABA" },
    { value: "gba", label: "Buenos Aires" },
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

### React

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `size` | Prop | `NativeSelectSize` | `"md"` | Visual size. Values: sm, md, lg. |
| `options` | Prop | `readonly NativeSelectOption[]` | - | Convenience options. When omitted, render `<option>` elements as. |
| `children` | Slot | `ReactNode` | - | Content rendered inside the component. |
| `className` | Prop | `string` | - | Additional CSS classes. |

### Svelte

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `size` | Prop | `NativeSelectSize` | `"md"` | Visual size. Values: sm, md, lg. |
| `options` | Prop | `readonly NativeSelectOption[]` | - | Convenience options. When omitted, render `<option>` elements as. |
| `children` | Slot | `Snippet` | - | Content rendered inside the component. |
| `class` | Prop | `string` | - | Additional CSS classes. |

### CSS classes

| Class | Kind | Description |
| --- | --- | --- |
| `.native-select` | Base | Native select in its layout wrapper. |
| `.native-select-sm` | Size | Small size. |
| `.native-select-lg` | Size | Large size. |

## Examples

### Vanilla

#### Invalid select

```html
<label class="label" for="plan">Plan</label>
<select class="native-select" id="plan" aria-invalid="true">
  <option value="">Choose a plan</option>
  <option value="pro">Pro</option>
</select>
<script type="module">
  import { NativeSelect } from "@nnavales/ui";
  NativeSelect.init(document);
</script>
```

#### Small select with children

```html
<select class="native-select native-select-sm" aria-label="Sort order">
  <option value="new">Newest</option>
  <option value="old">Oldest</option>
</select>
<script type="module">
  import { NativeSelect } from "@nnavales/ui";
  NativeSelect.init(document);
</script>
```

### React

#### Invalid select

```tsx
import { Label, NativeSelect } from "@nnavales/ui/react";

<Label htmlFor="plan">Plan</Label>
<NativeSelect
  id="plan"
  aria-invalid="true"
  placeholder="Choose a plan"
  options={[
    { value: "pro", label: "Pro" },
    { value: "team", label: "Team" },
  ]}
/>
```

#### Small select with children

```tsx
import { NativeSelect } from "@nnavales/ui/react";

<NativeSelect size="sm" aria-label="Sort order" defaultValue="new">
  <option value="new">Newest</option>
  <option value="old">Oldest</option>
</NativeSelect>
```

### Svelte

#### Invalid select

```svelte
<script>
  import { Label, NativeSelect } from "@nnavales/ui/svelte";
</script>

<Label htmlFor="plan">Plan</Label>
<NativeSelect
  id="plan"
  aria-invalid="true"
  placeholder="Choose a plan"
  options={[
    { value: "pro", label: "Pro" },
    { value: "team", label: "Team" },
  ]}
/>
```

#### Small select with children

```svelte
<script>
  import { NativeSelect } from "@nnavales/ui/svelte";
</script>

<NativeSelect size="sm" aria-label="Sort order" defaultValue="new">
  <option value="new">Newest</option>
  <option value="old">Oldest</option>
</NativeSelect>
```
