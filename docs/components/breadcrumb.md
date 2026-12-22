# Breadcrumb

Navigation trail for the current location. Mark the current page with .breadcrumb-current and aria-current="page".

## When to use

- Use Breadcrumb to show the path from the site root to the current page.
- Use it on nested pages so users can move up one level.

## When not to use

- Do not use Breadcrumb as the primary navigation. Use NavigationMenu or Sidebar instead.
- Do not include the current page as a link.

## Minimal usage

### Vanilla

```html
<nav class="breadcrumb" aria-label="Breadcrumb">
  <ol class="breadcrumb-list">
    <li class="breadcrumb-item"><a class="breadcrumb-link" href="/">Home</a></li>
    <li class="breadcrumb-separator" aria-hidden="true">/</li>
    <li class="breadcrumb-item"><span class="breadcrumb-current" aria-current="page">Settings</span></li>
  </ol>
</nav>
```

### React

```tsx
import { Breadcrumb } from "@nnavales/ui/react";

<Breadcrumb
  items={[
    { type: "page", label: "Home", href: "/" },
    { type: "page", label: "Settings", current: true },
  ]}
/>
```

### Svelte

```svelte
<script>
  import { Breadcrumb } from "@nnavales/ui/svelte";
</script>

<Breadcrumb items={[
  { type: "page", label: "Home", href: "/" },
  { type: "page", label: "Settings", current: true },
]} />
```

## API

### Vanilla

This component has no vanilla methods or options. Use the CSS classes, attributes, and variables below.

### React

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `items` (required) | Prop | `readonly BreadcrumbEntry[]` | - | Trail items. Page: { type?: "page", label, href?, current?, icon? }. Ellipsis: { type: "ellipsis" }. |
| `aria-label` | Prop | `string` | `"Breadcrumb"` | Accessible label for the nav. |
| `className` | Prop | `string` | - | Additional CSS classes. |

### Svelte

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `items` (required) | Prop | `readonly BreadcrumbEntry[]` | - | Trail items. Page: { type?: "page", label, href?, current?, icon? }. Ellipsis: { type: "ellipsis" }. |
| `aria-label` | Prop | `string` | `"Breadcrumb"` | Accessible label for the nav. |
| `class` | Prop | `string` | - | Additional CSS classes. |

### CSS classes

| Class | Kind | Description |
| --- | --- | --- |
| `.breadcrumb` | Base | Navigation trail for the current location. |
| `.breadcrumb-ellipsis` | Part | Ellipsis part of Breadcrumb. |
| `.breadcrumb-item` | Part | Item part of Breadcrumb. |
| `.breadcrumb-link` | Part | Link variant. |
| `.breadcrumb-list` | Part | List part of Breadcrumb. |
| `.breadcrumb-separator` | Part | Separator part of Breadcrumb. |
| `.breadcrumb-current` | State | Current state. |

### Data attributes

| Attribute | Values | Default |
| --- | --- | --- |
| `aria-current` | `page` | - |
| `aria-hidden` | `true` | - |
| `aria-label` | `Breadcrumb` | `Breadcrumb` |

## Examples

### Vanilla

#### Truncated trail

```html
<nav class="breadcrumb" aria-label="Breadcrumb">
  <ol class="breadcrumb-list">
    <li class="breadcrumb-item"><a class="breadcrumb-link" href="/">Home</a></li>
    <li class="breadcrumb-separator" aria-hidden="true">/</li>
    <li class="breadcrumb-item"><span class="breadcrumb-ellipsis" aria-hidden="true">...</span></li>
    <li class="breadcrumb-separator" aria-hidden="true">/</li>
    <li class="breadcrumb-item"><a class="breadcrumb-link" href="/projects">Projects</a></li>
    <li class="breadcrumb-separator" aria-hidden="true">/</li>
    <li class="breadcrumb-item"><span class="breadcrumb-current" aria-current="page">Billing</span></li>
  </ol>
</nav>
```

#### Custom label

```html
<nav class="breadcrumb" aria-label="Document path">
  <ol class="breadcrumb-list">
    <li class="breadcrumb-item"><a class="breadcrumb-link" href="/docs">Docs</a></li>
    <li class="breadcrumb-separator" aria-hidden="true">/</li>
    <li class="breadcrumb-item"><span class="breadcrumb-current" aria-current="page">Components</span></li>
  </ol>
</nav>
```

### React

#### Truncated trail

```tsx
import { Breadcrumb } from "@nnavales/ui/react";

<Breadcrumb
  items={[
    { type: "page", label: "Home", href: "/" },
    { type: "ellipsis" },
    { type: "page", label: "Projects", href: "/projects" },
    { type: "page", label: "Billing", current: true },
  ]}
/>
```

#### Custom label

```tsx
import { Breadcrumb } from "@nnavales/ui/react";

<Breadcrumb
  aria-label="Document path"
  items={[
    { type: "page", label: "Docs", href: "/docs" },
    { type: "page", label: "Components", current: true },
  ]}
/>
```

### Svelte

#### Truncated trail

```svelte
<script>
  import { Breadcrumb } from "@nnavales/ui/svelte";
</script>

<Breadcrumb items={[
  { type: "page", label: "Home", href: "/" },
  { type: "ellipsis" },
  { type: "page", label: "Projects", href: "/projects" },
  { type: "page", label: "Billing", current: true },
]} />
```

#### Custom label

```svelte
<script>
  import { Breadcrumb } from "@nnavales/ui/svelte";
</script>

<Breadcrumb
  aria-label="Document path"
  items={[
    { type: "page", label: "Docs", href: "/docs" },
    { type: "page", label: "Components", current: true },
  ]}
/>
```
