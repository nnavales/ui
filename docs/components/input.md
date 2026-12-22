# Input

CSS-only native input. Invalid styling follows `aria-invalid` or `:user-invalid`, as in markup.

## When to use

- Use Input for a single line of text, email, number, or search.
- Pair it with Label or Field for a visible name and help text.

## When not to use

- Do not use Input for multi-line text. Use Textarea instead.
- Do not use a placeholder as the only label.

## Minimal usage

### Vanilla

```html
<label class="label" for="name">Name</label>
<input class="input" id="name" type="text" placeholder="Your name">
```

### React

```tsx
import { Input, Label } from "@nnavales/ui/react";

<Label htmlFor="name">Name</Label>
<Input id="name" placeholder="Your name" />
```

### Svelte

```svelte
<script>
  import { Input, Label } from "@nnavales/ui/svelte";
</script>

<Label htmlFor="name">Name</Label>
<Input id="name" placeholder="Your name" />
```

## API

### Vanilla

This component has no vanilla methods or options. Use the CSS classes, attributes, and variables below.

### React

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `size` | Prop | `"sm" \| "md" \| "lg"` | `"md"` | Visual size. Values: sm, md, lg. |
| `className` | Prop | `string` | - | Additional CSS classes. |

### Svelte

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `size` | Prop | `"sm" \| "md" \| "lg"` | `"md"` | Visual size. Values: sm, md, lg. |
| `class` | Prop | `string` | - | Additional CSS classes. |

### CSS classes

| Class | Kind | Description |
| --- | --- | --- |
| `.input` | Base | CSS-only native input. |
| `.input-sm` | Size | Small size. |
| `.input-lg` | Size | Large size. |

## Examples

### Vanilla

#### Invalid input

```html
<label class="label" for="email">Email</label>
<input class="input" id="email" type="email" aria-invalid="true" value="not-an-email">
```

#### Small search input

```html
<input class="input input-sm" type="search" placeholder="Search projects" aria-label="Search projects">
```

### React

#### Invalid input

```tsx
import { Input, Label } from "@nnavales/ui/react";

<Label htmlFor="email">Email</Label>
<Input id="email" type="email" aria-invalid="true" defaultValue="not-an-email" />
```

#### Small search input

```tsx
import { Input } from "@nnavales/ui/react";

<Input size="sm" type="search" placeholder="Search projects" aria-label="Search projects" />
```

### Svelte

#### Invalid input

```svelte
<script>
  import { Input, Label } from "@nnavales/ui/svelte";
</script>

<Label htmlFor="email">Email</Label>
<Input id="email" type="email" aria-invalid="true" defaultValue="not-an-email" />
```

#### Small search input

```svelte
<script>
  import { Input } from "@nnavales/ui/svelte";
</script>

<Input size="sm" type="search" placeholder="Search projects" aria-label="Search projects" />
```
