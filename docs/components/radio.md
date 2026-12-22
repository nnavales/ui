# Radio

CSS-only native radio. Renders the bare input; group radios with a shared `name`.

## When to use

- Use Radio to let users choose one option from a small visible set.
- Group radios with a shared name and wrap each one in a label.

## When not to use

- Do not use Radio for a single yes or no setting. Use Switch or Checkbox instead.
- Do not use Radio for more than seven options. Use Select instead.

## Minimal usage

### Vanilla

```html
<label class="label"><input class="radio" type="radio" name="plan" checked> Basic</label>
<label class="label"><input class="radio" type="radio" name="plan"> Pro</label>
```

### React

```tsx
import { Label, Radio } from "@nnavales/ui/react";

<Label><Radio name="plan" defaultChecked /> Basic</Label>
<Label><Radio name="plan" /> Pro</Label>
```

### Svelte

```svelte
<script>
  import { Label, Radio } from "@nnavales/ui/svelte";
</script>

<Label><Radio name="plan" defaultChecked /> Basic</Label>
<Label><Radio name="plan" /> Pro</Label>
```

## API

### Vanilla

This component has no vanilla methods or options. Use the CSS classes, attributes, and variables below.

### React

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `className` | Prop | `string` | - | Additional CSS classes. |

### Svelte

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `class` | Prop | `string` | - | Additional CSS classes. |

### CSS classes

| Class | Kind | Description |
| --- | --- | --- |
| `.radio` | Base | CSS-only native radio. |

## Examples

### Vanilla

#### Fieldset group

```html
<fieldset class="field">
  <legend class="field-title">Billing period</legend>
  <p class="field-description">Choose how often you pay.</p>
  <label class="label"><input class="radio" type="radio" name="period" checked> Monthly</label>
  <label class="label"><input class="radio" type="radio" name="period"> Yearly</label>
</fieldset>
```

#### Disabled option

```html
<label class="label"><input class="radio" type="radio" name="seat" checked> Standard seat</label>
<label class="label"><input class="radio" type="radio" name="seat" disabled> Enterprise seat</label>
```

### React

#### Fieldset group

```tsx
import { Field, Label, Radio } from "@nnavales/ui/react";

<Field title="Billing period" description="Choose how often you pay.">
  <Label><Radio name="period" defaultChecked /> Monthly</Label>
  <Label><Radio name="period" /> Yearly</Label>
</Field>
```

#### Disabled option

```tsx
import { Label, Radio } from "@nnavales/ui/react";

<Label><Radio name="seat" defaultChecked /> Standard seat</Label>
<Label><Radio name="seat" disabled /> Enterprise seat</Label>
```

### Svelte

#### Fieldset group

```svelte
<script>
  import { Field, Label, Radio } from "@nnavales/ui/svelte";
</script>

<Field title="Billing period" description="Choose how often you pay.">
  <Label><Radio name="period" defaultChecked /> Monthly</Label>
  <Label><Radio name="period" /> Yearly</Label>
</Field>
```

#### Disabled option

```svelte
<script>
  import { Label, Radio } from "@nnavales/ui/svelte";
</script>

<Label><Radio name="seat" defaultChecked /> Standard seat</Label>
<Label><Radio name="seat" disabled /> Enterprise seat</Label>
```
