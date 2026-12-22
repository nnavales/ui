# Textarea

Textarea with the engine's drag-to-resize grip. The wrapper and grip
are pre-rendered so the engine moves nothing. Changing `disabled`
remounts the subtree, because the engine reads it once at mount.

## When to use

- Use Textarea for multi-line text such as notes, comments, or descriptions.
- Use the size option to match nearby controls.

## When not to use

- Do not use Textarea for a single-line value. Use Input instead.
- Do not disable manual resize unless the layout requires a fixed height.

## Minimal usage

### Vanilla

```html
<label class="label" for="notes">Notes</label>
<textarea class="textarea" id="notes" rows="3" placeholder="Write a note"></textarea>
<script type="module">
  import { Textarea } from "@nnavales/ui";
  Textarea.init(document);
</script>
```

### React

```tsx
import { Label, Textarea } from "@nnavales/ui/react";

<Label htmlFor="notes">Notes</Label>
<Textarea id="notes" rows={3} placeholder="Write a note" />
```

### Svelte

```svelte
<script>
  import { Label, Textarea } from "@nnavales/ui/svelte";
</script>

<Label htmlFor="notes">Notes</Label>
<Textarea id="notes" rows={3} placeholder="Write a note" />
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
| `size` | Prop | `TextareaSize` | `"md"` | Visual size. Values: sm, md, lg. |
| `className` | Prop | `string` | - | Additional CSS classes. |

### Svelte

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `size` | Prop | `TextareaSize` | `"md"` | Visual size. Values: sm, md, lg. |
| `class` | Prop | `string` | - | Additional CSS classes. |

### CSS classes

| Class | Kind | Description |
| --- | --- | --- |
| `.textarea` | Base | Textarea with the engine's drag-to-resize grip. |
| `.textarea-sm` | Size | Small size. |
| `.textarea-lg` | Size | Large size. |

## Examples

### Vanilla

#### Invalid textarea

```html
<label class="label" for="message">Message</label>
<textarea class="textarea" id="message" aria-invalid="true" rows="3">Too short</textarea>
<script type="module">
  import { Textarea } from "@nnavales/ui";
  Textarea.init(document);
</script>
```

#### Small textarea

```html
<textarea class="textarea textarea-sm" rows="2" aria-label="Reply" placeholder="Write a reply"></textarea>
<script type="module">
  import { Textarea } from "@nnavales/ui";
  Textarea.init(document);
</script>
```

### React

#### Invalid textarea

```tsx
import { Label, Textarea } from "@nnavales/ui/react";

<Label htmlFor="message">Message</Label>
<Textarea id="message" aria-invalid="true" rows={3} defaultValue="Too short" />
```

#### Small textarea

```tsx
import { Textarea } from "@nnavales/ui/react";

<Textarea size="sm" rows={2} aria-label="Reply" placeholder="Write a reply" />
```

### Svelte

#### Invalid textarea

```svelte
<script>
  import { Label, Textarea } from "@nnavales/ui/svelte";
</script>

<Label htmlFor="message">Message</Label>
<Textarea id="message" aria-invalid="true" rows={3} defaultValue="Too short" />
```

#### Small textarea

```svelte
<script>
  import { Textarea } from "@nnavales/ui/svelte";
</script>

<Textarea size="sm" rows={2} aria-label="Reply" placeholder="Write a reply" />
```
