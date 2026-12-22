# Label

CSS-only label. Associate it with a control through for/htmlFor or by wrapping the control.

## When to use

- Use Label to name a form control.
- Use the required modifier for a required field and keep the native required attribute on the control.

## When not to use

- Do not use Label for a heading or a paragraph.
- Do not use Label as a button.

## Minimal usage

### Vanilla

```html
<label class="label" for="email">Email</label>
<input class="input" id="email" type="email">
```

### React

```tsx
import { Input, Label } from "@nnavales/ui/react";

<Label htmlFor="email">Email</Label>
<Input id="email" type="email" />
```

### Svelte

```svelte
<script>
  import { Input, Label } from "@nnavales/ui/svelte";
</script>

<Label htmlFor="email">Email</Label>
<Input id="email" type="email" />
```

## API

### Vanilla

This component has no vanilla methods or options. Use the CSS classes, attributes, and variables below.

### React

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `required` | Prop | `boolean` | `false` | Decorative asterisk. The control itself must carry `required` or `aria-required`. |
| `children` | Slot | `ReactNode` | - | Content rendered inside the component. |
| `className` | Prop | `string` | - | Additional CSS classes. |

### Svelte

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `required` | Prop | `boolean` | `false` | Decorative asterisk. The control itself must carry `required` or `aria-required`. |
| `children` | Slot | `Snippet` | - | Content rendered inside the component. |
| `class` | Prop | `string` | - | Additional CSS classes. |

### CSS classes

| Class | Kind | Description |
| --- | --- | --- |
| `.label` | Base | CSS-only label. |
| `.label-required` | Variant | Marks the field as required. |

## Examples

### Vanilla

#### Required label

```html
<label class="label label-required" for="email">Email</label>
<input class="input" id="email" type="email" required>
```

#### Wrapped checkbox

```html
<label class="label"><input class="checkbox" type="checkbox" checked> Accept terms</label>
```

### React

#### Required label

```tsx
import { Input, Label } from "@nnavales/ui/react";

<Label htmlFor="email" required>Email</Label>
<Input id="email" type="email" required />
```

#### Wrapped checkbox

```tsx
import { Checkbox, Label } from "@nnavales/ui/react";

<Label><Checkbox defaultChecked /> Accept terms</Label>
```

### Svelte

#### Required label

```svelte
<script>
  import { Input, Label } from "@nnavales/ui/svelte";
</script>

<Label htmlFor="email" required>Email</Label>
<Input id="email" type="email" required />
```

#### Wrapped checkbox

```svelte
<script>
  import { Checkbox, Label } from "@nnavales/ui/svelte";
</script>

<Label><Checkbox defaultChecked /> Accept terms</Label>
```
