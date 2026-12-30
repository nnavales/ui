# Field

CSS-only form field shell. Title, description and error stack around the control in visual order. Wire the title label to the control with for and id, and the error with aria-describedby.

## When to use

- Use Field to wrap a label, control, description, and error message.
- Use the horizontal form for switches and single-line settings in a list.

## When not to use

- Do not build a form with only Label and error text when Field provides the layout.
- Do not use Field for a group of independent cards.

## Minimal usage

### Vanilla

```html
<div class="field">
  <div class="field-content">
    <label class="field-title" for="email">Email</label>
    <p class="field-description">We never share your address.</p>
  </div>
  <input class="input" id="email" type="email" placeholder="you@example.com">
</div>
```

### React

```tsx
import { Field, Input } from "@nnavales/ui/react";

<Field title="Email" htmlFor="email" description="We never share your address.">
  <Input id="email" type="email" placeholder="you@example.com" />
</Field>
```

### Svelte

```svelte
<script>
  import { Field, Input } from "@nnavales/ui/svelte";
</script>

<Field title="Email" htmlFor="email" description="We never share your address.">
  <Input id="email" type="email" placeholder="you@example.com" />
</Field>
```

## API

### Vanilla

This component has no vanilla methods or options. Use the CSS classes, attributes, and variables below.

### React

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `htmlFor` | Prop | `string` | - | Associates the title label with a control id. |
| `horizontal` | Prop | `boolean` | `false` | Places title/content and control on the same row. |
| `description` | Slot | `ReactNode` | - | Help text shown below the field. |
| `error` | Slot | `ReactNode` | - | Validation error content. |
| `title` | Slot | `ReactNode` | - | Field label content. |
| `children` | Slot | `ReactNode` | - | Fields rendered inside the group. |

#### Children and subcomponents

#### FieldGroup

Stack for grouping related fields.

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
| `htmlFor` | Prop | `string` | - | Associates the title label with a control id. |
| `horizontal` | Prop | `boolean` | `false` | Places title/content and control on the same row. |
| `description` | Slot | `Snippet` | - | Help text shown below the field. |
| `error` | Slot | `Snippet` | - | Validation error content. |
| `title` | Slot | `Snippet` | - | Field label content. |
| `children` | Slot | `Snippet` | - | Fields rendered inside the group. |

#### Children and subcomponents

#### FieldGroup

Stack for grouping related fields.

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
| `.field` | Base | CSS-only form field shell. |
| `.field-group` | Layout | Stack for grouping related fields. |
| `.field-horizontal` | Layout | Horizontal layout. |
| `.field-content` | Part | Content part of Field. |
| `.field-description` | Part | Description part of Field. |
| `.field-error` | Part | Error text below the control. Wire it with aria-describedby. |
| `.field-title` | Part | Title part of Field. |

## Examples

### Vanilla

#### With error message

```html
<div class="field">
  <div class="field-content">
    <label class="field-title" for="work-email">Work email</label>
  </div>
  <input class="input" id="work-email" type="email" aria-invalid="true" aria-describedby="work-email-error" value="not-an-email">
  <p class="field-error" id="work-email-error">Enter a valid email address.</p>
</div>
```

#### Horizontal switch

```html
<div class="field field-horizontal">
  <div class="field-content">
    <label class="field-title" for="notifications">Notifications</label>
    <p class="field-description">Receive product updates.</p>
  </div>
  <input class="switch" id="notifications" type="checkbox" role="switch" checked>
</div>
```

### React

#### With error message

```tsx
import { Field, Input } from "@nnavales/ui/react";

<Field title="Work email" htmlFor="work-email" error="Enter a valid email address.">
  <Input id="work-email" type="email" aria-invalid="true" aria-describedby="work-email-error" defaultValue="not-an-email" />
</Field>
```

#### Horizontal switch

```tsx
import { Field, Switch } from "@nnavales/ui/react";

<Field title="Notifications" htmlFor="notifications" description="Receive product updates." horizontal>
  <Switch id="notifications" defaultChecked role="switch" />
</Field>
```

### Svelte

#### With error message

```svelte
<script>
  import { Field, Input } from "@nnavales/ui/svelte";
</script>

<Field title="Work email" htmlFor="work-email" error="Enter a valid email address.">
  <Input id="work-email" type="email" aria-invalid="true" aria-describedby="work-email-error" defaultValue="not-an-email" />
</Field>
```

#### Horizontal switch

```svelte
<script>
  import { Field, Switch } from "@nnavales/ui/svelte";
</script>

<Field title="Notifications" htmlFor="notifications" description="Receive product updates." horizontal>
  <Switch id="notifications" defaultChecked role="switch" />
</Field>
```
