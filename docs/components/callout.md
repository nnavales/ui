# Callout

Highlighted note box. Default is info; use a tone class/prop for other states.

## When to use

- Use Callout to show a note, warning, success message, or error that must stay next to the content.
- Use the tone that matches the message and add a short title when the message needs a lead.

## When not to use

- Do not use Callout for transient feedback. Use Toast instead.
- Do not use Callout for long documents or multi-section help.

## Minimal usage

### Vanilla

```html
<div class="callout" role="note">
  <div class="callout-body">
    <p class="callout-title">Heads up</p>
    <p>Your session expires in 10 minutes.</p>
  </div>
</div>
```

### React

```tsx
import { Callout } from "@nnavales/ui/react";

<Callout title="Heads up">
  <p>Your session expires in 10 minutes.</p>
</Callout>
```

### Svelte

```svelte
<script>
  import { Callout } from "@nnavales/ui/svelte";
</script>

<Callout>
  {#snippet title()}Heads up{/snippet}
  <p>Your session expires in 10 minutes.</p>
</Callout>
```

## API

### Vanilla

This component has no vanilla methods or options. Use the CSS classes, attributes, and variables below.

### React

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `tone` | Prop | `CalloutTone` | `"info"` | Visual tone. Values: info, success, warning, danger. |
| `title` | Slot | `ReactNode` | - | Callout title. |
| `children` | Slot | `ReactNode` | - | Content rendered inside the component. |
| `className` | Prop | `string` | - | Additional CSS classes. |

### Svelte

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `tone` | Prop | `CalloutTone` | `"info"` | Visual tone. Values: info, success, warning, danger. |
| `title` | Slot | `Snippet` | - | Callout title. |
| `children` | Slot | `Snippet` | - | Content rendered inside the component. |
| `class` | Prop | `string` | - | Additional CSS classes. |

### CSS classes

| Class | Kind | Description |
| --- | --- | --- |
| `.callout` | Base | Highlighted note box. |
| `.callout-danger` | Variant | Danger tone. |
| `.callout-success` | Variant | Success tone. |
| `.callout-warning` | Variant | Warning tone. |
| `.callout-body` | Part | Body part of Callout. |
| `.callout-title` | Part | Title part of Callout. |

## Examples

### Vanilla

#### Success message

```html
<div class="callout callout-success" role="note">
  <div class="callout-body">
    <p class="callout-title">Changes saved</p>
    <p>The new settings apply immediately.</p>
  </div>
</div>
```

#### Danger message

```html
<div class="callout callout-danger" role="note">
  <div class="callout-body">
    <p class="callout-title">Delete failed</p>
    <p>The project still has active deployments.</p>
  </div>
</div>
```

### React

#### Success message

```tsx
import { Callout } from "@nnavales/ui/react";

<Callout tone="success" title="Changes saved">
  <p>The new settings apply immediately.</p>
</Callout>
```

#### Danger message

```tsx
import { Callout } from "@nnavales/ui/react";

<Callout tone="danger" title="Delete failed">
  <p>The project still has active deployments.</p>
</Callout>
```

### Svelte

#### Success message

```svelte
<script>
  import { Callout } from "@nnavales/ui/svelte";
</script>

<Callout tone="success">
  {#snippet title()}Changes saved{/snippet}
  <p>The new settings apply immediately.</p>
</Callout>
```

#### Danger message

```svelte
<script>
  import { Callout } from "@nnavales/ui/svelte";
</script>

<Callout tone="danger">
  {#snippet title()}Delete failed{/snippet}
  <p>The project still has active deployments.</p>
</Callout>
```
