# Checkbox

CSS-only native checkbox. Renders the bare input; pair it with `Label`
for the wrapped-label pattern from the stories.

## When to use

- Use Checkbox to let users select one or more independent options.
- Pair it with Label so the clickable area includes the option text.

## When not to use

- Do not use Checkbox for a single on or off setting that applies at once. Use Switch instead.
- Do not use Checkbox for mutually exclusive options. Use Radio instead.

## Minimal usage

### Vanilla

```html
<label class="label"><input class="checkbox" type="checkbox"> Accept terms</label>
```

### React

```tsx
import { Checkbox, Label } from "@nnavales/ui/react";

<Label><Checkbox /> Accept terms</Label>
```

### Svelte

```svelte
<script>
  import { Checkbox, Label } from "@nnavales/ui/svelte";
</script>

<Label><Checkbox /> Accept terms</Label>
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
| `.checkbox` | Base | CSS-only native checkbox. |

## Examples

### Vanilla

#### Checked and disabled

```html
<label class="label"><input class="checkbox" type="checkbox" checked> Weekly summary</label>
<label class="label"><input class="checkbox" type="checkbox" disabled> Managed by your team</label>
```

#### Group of options

```html
<fieldset class="field">
  <legend class="field-title">Notifications</legend>
  <label class="label"><input class="checkbox" type="checkbox" checked> Product updates</label>
  <label class="label"><input class="checkbox" type="checkbox"> Security alerts</label>
</fieldset>
```

### React

#### Checked and disabled

```tsx
import { Checkbox, Label } from "@nnavales/ui/react";

<Label><Checkbox defaultChecked /> Weekly summary</Label>
<Label><Checkbox disabled /> Managed by your team</Label>
```

#### Group of options

```tsx
import { Checkbox, Field, Label } from "@nnavales/ui/react";

<Field title="Notifications">
  <Label><Checkbox defaultChecked /> Product updates</Label>
  <Label><Checkbox /> Security alerts</Label>
</Field>
```

### Svelte

#### Checked and disabled

```svelte
<script>
  import { Checkbox, Label } from "@nnavales/ui/svelte";
</script>

<Label><Checkbox defaultChecked /> Weekly summary</Label>
<Label><Checkbox disabled /> Managed by your team</Label>
```

#### Group of options

```svelte
<script>
  import { Checkbox, Field, Label } from "@nnavales/ui/svelte";
</script>

<Field title="Notifications">
  <Label><Checkbox defaultChecked /> Product updates</Label>
  <Label><Checkbox /> Security alerts</Label>
</Field>
```
