# Toast

Transient stacked notifications. Show a message with Toast.show(options) and dismiss it with Toast.dismiss(id).

## When to use

- Use Toast to confirm a completed action or report a short-lived problem.
- Keep the title short and add a description only when it helps the user act.

## When not to use

- Do not use Toast for content the user must read later. Use Callout or a page message instead.
- Do not show more than three toasts at once.

## Minimal usage

### Vanilla

```html
<button class="btn" id="save-profile" type="button">Save profile</button>
<script type="module">
  import { Toast } from "@nnavales/ui";
  document.getElementById("save-profile").addEventListener("click", () => {
    Toast.show({ type: "success", title: "Saved", description: "Your profile has been updated." });
  });
</script>
```

### React

```tsx
import { Button, Toast } from "@nnavales/ui/react";

<Button onClick={() => Toast.show({ type: "success", title: "Saved" })}>Save profile</Button>
```

### Svelte

```svelte
<script>
  import { Button, Toast } from "@nnavales/ui/svelte";
</script>

<Button onclick={() => Toast.show({ type: "success", title: "Saved" })}>Save profile</Button>
```

## API

### Vanilla

#### Options

| Option | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `title` | `string` | No | - | Main toast text. |
| `description` | `string` | No | - | Secondary text shown below the title. |
| `type` | `ToastType` | No | `"default"` | Visual and semantic type of the toast. Values: default, success, info, warning, error, loading. |
| `duration` | `number \| null` | No | `5000` | Auto-dismiss time in ms. Use null to keep it visible until dismissed. |
| `actionProps` | `{ children?: string; onClick?: () => void }` | No | - | Optional action button shown in the toast. |

#### Methods

| Method | Signature | Description |
| --- | --- | --- |
| `init` | `(root?: ParentNode) => ComponentController[]` | Initializes component instances inside a root. |
| `of` | `(element: Element \| null \| undefined) => ComponentController \| undefined` | Returns the controller attached to an element. |
| `destroy` | `(root?: ParentNode) => void` | Destroys component instances inside a root. |
| `show` | `(options?: ToastOptions) => string` | Shows a toast and returns its id. |
| `dismiss` | `(id: string) => void` | Dismisses a toast by id. |
| `promise` | `<T>( promise: PromiseLike<T> \| null \| undefined, options?: PromiseToastOptions, ) => PromiseLike<T>` | Shows a toast that follows a promise. |
| `update` | `(id: string, options: ToastOptions) => void` | Updates an active toast. |

### React

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `title` | Prop | `string` | - | Main toast text. |
| `type` | Prop | `"default" \| "success" \| "info" \| "warning" \| "error" \| "loading"` | `"default"` | Visual and semantic type of the toast. Values: default, success, info, warning, error, loading. |
| `description` | Prop | `string` | - | Secondary text shown below the title. |
| `duration` | Prop | `number \| null` | `5000` | Auto-dismiss time in ms. Use null to keep it visible until dismissed. |
| `actionProps` | Prop | `{ children?: string; onClick?: () => void }` | - | Optional action button shown in the toast. |

### Svelte

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `title` | Prop | `string` | - | Main toast text. |
| `type` | Prop | `"default" \| "success" \| "info" \| "warning" \| "error" \| "loading"` | `"default"` | Visual and semantic type of the toast. Values: default, success, info, warning, error, loading. |
| `description` | Prop | `string` | - | Secondary text shown below the title. |
| `duration` | Prop | `number \| null` | `5000` | Auto-dismiss time in ms. Use null to keep it visible until dismissed. |
| `actionProps` | Prop | `{ children?: string; onClick?: () => void }` | - | Optional action button shown in the toast. |

### CSS classes

| Class | Kind | Description |
| --- | --- | --- |
| `.toast` | Base | Transient stacked notifications. |

### CSS variables

| Variable | Default | Description |
| --- | --- | --- |
| `--toast-offset-end` | `var(--spacing-4)` | Inline-end offset of the toast viewport. Use it to move toasts when a fixed side panel occupies that edge. |

## Examples

### Vanilla

#### Error toast with action

```html
<script type="module">
  import { Toast } from "@nnavales/ui";
  Toast.show({
    type: "info",
    title: "Message archived",
    description: "It can still be restored.",
    actionProps: { children: "Undo", onClick: () => Toast.show({ title: "Restored" }) },
  });
</script>
```

#### Dismiss a toast

```html
<script type="module">
  import { Toast } from "@nnavales/ui";
  const id = Toast.show({ title: "Upload started", duration: null });
  Toast.update(id, { title: "Upload complete", type: "success", duration: 3000 });
</script>
```

### React

#### Error toast

```tsx
import { Button, Toast } from "@nnavales/ui/react";

<Button onClick={() => Toast.show({ type: "error", title: "Upload failed", description: "Check your connection and try again." })}>
  Upload
</Button>
```

#### Toast with action

```tsx
import { Toast } from "@nnavales/ui/react";

Toast.show({
  type: "info",
  title: "Message archived",
  description: "It can still be restored.",
  actionProps: { children: "Undo", onClick: () => Toast.show({ title: "Restored" }) },
});
```

### Svelte

#### Error toast

```svelte
<script>
  import { Button, Toast } from "@nnavales/ui/svelte";
</script>

<Button onclick={() => Toast.show({ type: "error", title: "Upload failed", description: "Check your connection and try again." })}>
  Upload
</Button>
```

#### Toast with action

```svelte
<script>
  import { Toast } from "@nnavales/ui/svelte";

  Toast.show({
    type: "info",
    title: "Message archived",
    actionProps: { children: "Undo", onClick: () => Toast.show({ title: "Restored" }) },
  });
</script>
```
