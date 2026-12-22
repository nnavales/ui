# Progress

Progress bar with label and percentage output owned by the engine.

## When to use

- Use Progress to show how much of a task is complete.
- Use it for uploads, imports, and onboarding steps.

## When not to use

- Do not use Progress for an unknown duration. Use Spinner instead.
- Do not show a percentage without a label that names the task.

## Minimal usage

### Vanilla

```html
<div class="progress-wrapper">
  <div class="progress-header">
    <span class="progress-label">Upload progress</span>
    <span class="progress-value"></span>
  </div>
  <progress class="progress" value="45" max="100"></progress>
</div>
<script type="module">
  import { Progress } from "@nnavales/ui";
  Progress.init(document);
</script>
```

### React

```tsx
import { Progress } from "@nnavales/ui/react";

<Progress label="Upload progress" defaultValue={45} />
```

### Svelte

```svelte
<script>
  import { Progress } from "@nnavales/ui/svelte";
</script>

<Progress label="Upload progress" defaultValue={45} />
```

## API

### Vanilla

#### Methods

| Method | Signature | Description |
| --- | --- | --- |
| `init` | `(root?: ParentNode) => ElementController<TController, TElement>[]` | Initializes component instances inside a root. |
| `of` | `(element: Element \| null \| undefined) => ElementController<TController, TElement> \| undefined` | Returns the controller attached to an element. |
| `destroy` | `(root?: ParentNode) => void` | Destroys component instances inside a root. |

#### Events

| Event | Description |
| --- | --- |
| `progresschange` | Custom event dispatched from the component element. |

### React

#### Props and events

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | Prop | `number` | - | Controlled value. When set, changes are synced through the engine. |
| `defaultValue` | Prop | `number` | `0` | Initial value when uncontrolled. |
| `onValueChange` | Event | `(detail: ProgressChangeDetail) => void` | - | Fires when the value changes. |
| `max` | Prop | `number` | `100` | Maximum allowed value. |
| `showValue` | Prop | `boolean` | `true` | Shows the numeric value. |
| `label` | Slot | `ReactNode` | - | Optional label shown above the bar. |
| `className` | Prop | `string` | - | Additional CSS classes. |

### Svelte

#### Props and events

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | Prop | `number` | - | Controlled value. When set, changes are synced through the engine. |
| `defaultValue` | Prop | `number` | `0` | Initial value when uncontrolled. |
| `onValueChange` | Event | `(detail: ProgressChangeDetail) => void` | - | Fires when the value changes. |
| `max` | Prop | `number` | `100` | Maximum allowed value. |
| `showValue` | Prop | `boolean` | `true` | Shows the numeric value. |
| `label` | Slot | `Snippet` | - | Optional label shown above the bar. |
| `class` | Prop | `string` | - | Additional CSS classes. |

### CSS classes

| Class | Kind | Description |
| --- | --- | --- |
| `.progress` | Base | Progress bar with label and percentage output owned by the engine. |
| `.progress-header` | Part | Header part of Progress. |
| `.progress-label` | Part | Label part of Progress. |
| `.progress-value` | Part | Value part of Progress. |
| `.progress-wrapper` | Part | Wrapper part of Progress. |

## Examples

### Vanilla

#### Controlled value

```html
<div class="progress-wrapper" id="upload-progress">
  <div class="progress-header">
    <span class="progress-label">Import contacts</span>
    <span class="progress-value"></span>
  </div>
  <progress class="progress" value="20" max="100"></progress>
</div>
<script type="module">
  import { Progress } from "@nnavales/ui";
  Progress.init(document);
  const controller = Progress.of(document.getElementById("upload-progress"));
  controller?.setValue(70);
</script>
```

#### No value output

```html
<div class="progress-wrapper">
  <div class="progress-header">
    <span class="progress-label">Preparing workspace</span>
  </div>
  <progress class="progress" value="60" max="100"></progress>
</div>
<script type="module">
  import { Progress } from "@nnavales/ui";
  Progress.init(document);
</script>
```

### React

#### No value output

```tsx
import { Progress } from "@nnavales/ui/react";

<Progress label="Preparing workspace" defaultValue={60} showValue={false} />
```

#### Custom maximum

```tsx
import { Progress } from "@nnavales/ui/react";

<Progress label="Steps" defaultValue={3} max={5} onValueChange={(detail) => console.log(detail.value)} />
```

### Svelte

#### No value output

```svelte
<script>
  import { Progress } from "@nnavales/ui/svelte";
</script>

<Progress label="Preparing workspace" defaultValue={60} showValue={false} />
```

#### Custom maximum

```svelte
<script>
  import { Progress } from "@nnavales/ui/svelte";
</script>

<Progress label="Steps" defaultValue={3} max={5} onValueChange={(detail) => console.log(detail.value)} />
```
