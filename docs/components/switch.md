# Switch

CSS-only switch. State comes from the native `checked` property, so
no `aria-checked` is rendered. Renders the bare input.

## When to use

- Use Switch to turn a setting on or off and apply it at once.
- Pair it with a Label that names the setting.

## When not to use

- Do not use Switch for a form value that applies only on submit. Use Checkbox instead.
- Do not use Switch for a choice between two named modes. Use Radio or ToggleGroup instead.

## Minimal usage

### Vanilla

```html
<label class="label"><input class="switch" type="checkbox" role="switch"> Notifications</label>
```

### React

```tsx
import { Label, Switch } from "@nnavales/ui/react";

<Label><Switch role="switch" /> Notifications</Label>
```

### Svelte

```svelte
<script>
  import { Label, Switch } from "@nnavales/ui/svelte";
</script>

<Label><Switch role="switch" /> Notifications</Label>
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
| `.switch` | Base | CSS-only switch. |

## Examples

### Vanilla

#### Checked and disabled

```html
<label class="label"><input class="switch" type="checkbox" role="switch" checked> Dark mode</label>
<label class="label"><input class="switch" type="checkbox" role="switch" disabled> Managed by your team</label>
```

#### Setting row

```html
<div class="field field-horizontal">
  <div class="field-content">
    <label class="field-title" for="updates">Product updates</label>
    <p class="field-description">Receive a weekly summary.</p>
  </div>
  <input class="switch" id="updates" type="checkbox" role="switch" checked>
</div>
```

### React

#### Checked and disabled

```tsx
import { Label, Switch } from "@nnavales/ui/react";

<Label><Switch role="switch" defaultChecked /> Dark mode</Label>
<Label><Switch role="switch" disabled /> Managed by your team</Label>
```

#### Setting row

```tsx
import { Field, Switch } from "@nnavales/ui/react";

<Field title="Product updates" htmlFor="updates" description="Receive a weekly summary." horizontal>
  <Switch id="updates" role="switch" defaultChecked />
</Field>
```

### Svelte

#### Checked and disabled

```svelte
<script>
  import { Label, Switch } from "@nnavales/ui/svelte";
</script>

<Label><Switch role="switch" defaultChecked /> Dark mode</Label>
<Label><Switch role="switch" disabled /> Managed by your team</Label>
```

#### Setting row

```svelte
<script>
  import { Field, Switch } from "@nnavales/ui/svelte";
</script>

<Field title="Product updates" htmlFor="updates" description="Receive a weekly summary." horizontal>
  <Switch id="updates" role="switch" defaultChecked />
</Field>
```
