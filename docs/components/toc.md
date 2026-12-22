# Toc

Scroll-spy table of contents. The engine marks the link whose
section is in view with aria-current.

## When to use

- Use Toc to list the sections of a long page and highlight the current one.
- Place it in a sticky side column on documentation and article pages.

## When not to use

- Do not use Toc as the main site navigation. Use NavigationMenu or Sidebar instead.
- Do not use Toc on short pages with fewer than three sections.

## Minimal usage

### Vanilla

```html
<nav class="toc" aria-label="On this page">
  <p class="toc-title">On this page</p>
  <ul class="toc-list">
    <li><a class="toc-link" href="#overview" aria-current="true">Overview</a></li>
    <li><a class="toc-link" href="#api">API</a></li>
    <li><a class="toc-link" href="#examples">Examples</a></li>
  </ul>
</nav>
<script type="module">
  import { Toc } from "@nnavales/ui";
  Toc.init(document);
</script>
```

### React

```tsx
import { Toc } from "@nnavales/ui/react";

<Toc
  title="On this page"
  items={[
    { id: "overview", label: "Overview" },
    { id: "api", label: "API" },
    { id: "examples", label: "Examples" },
  ]}
/>
```

### Svelte

```svelte
<script>
  import { Toc } from "@nnavales/ui/svelte";
</script>

<Toc
  title="On this page"
  items={[
    { id: "overview", label: "Overview" },
    { id: "api", label: "API" },
    { id: "examples", label: "Examples" },
  ]}
/>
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
| `items` (required) | Prop | `Array<{ id: string; label: string; level?: number }>` | - | Table of contents items. |
| `title` | Prop | `string` | `"On this page"` | Title text. |
| `className` | Prop | `string` | - | Additional CSS classes. |

### Svelte

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `items` (required) | Prop | `Array<{ id: string; label: string; level?: number }>` | - | Table of contents items. |
| `title` | Prop | `string` | `"On this page"` | Title text. |
| `class` | Prop | `string` | - | Additional CSS classes. |

### CSS classes

| Class | Kind | Description |
| --- | --- | --- |
| `.toc` | Base | Scroll-spy table of contents. |
| `.toc-link` | Part | Link variant. |
| `.toc-list` | Part | List part of Toc. |
| `.toc-title` | Part | Title part of Toc. |

### Data attributes

| Attribute | Values | Default |
| --- | --- | --- |
| `aria-current` | `true` | - |

## Examples

### Vanilla

#### Nested sections

```html
<nav class="toc" aria-label="Contents">
  <p class="toc-title">Contents</p>
  <ul class="toc-list">
    <li><a class="toc-link" href="#install">Install</a></li>
    <li><a class="toc-link" href="#install-vanilla">Vanilla</a></li>
    <li><a class="toc-link" href="#install-react">React</a></li>
  </ul>
</nav>
<script type="module">
  import { Toc } from "@nnavales/ui";
  Toc.init(document);
</script>
```

#### Custom title

```html
<nav class="toc" aria-label="Section index">
  <p class="toc-title">Section index</p>
  <ul class="toc-list">
    <li><a class="toc-link" href="#intro">Introduction</a></li>
    <li><a class="toc-link" href="#usage">Usage</a></li>
  </ul>
</nav>
<script type="module">
  import { Toc } from "@nnavales/ui";
  Toc.init(document);
</script>
```

### React

#### Nested sections

```tsx
import { Toc } from "@nnavales/ui/react";

<Toc
  title="Contents"
  items={[
    { id: "install", label: "Install", level: 2 },
    { id: "install-vanilla", label: "Vanilla", level: 3 },
    { id: "install-react", label: "React", level: 3 },
  ]}
/>
```

#### Custom title

```tsx
import { Toc } from "@nnavales/ui/react";

<Toc
  title="Section index"
  items={[
    { id: "intro", label: "Introduction" },
    { id: "usage", label: "Usage" },
  ]}
/>
```

### Svelte

#### Nested sections

```svelte
<script>
  import { Toc } from "@nnavales/ui/svelte";
</script>

<Toc
  title="Contents"
  items={[
    { id: "install", label: "Install", level: 2 },
    { id: "install-vanilla", label: "Vanilla", level: 3 },
    { id: "install-react", label: "React", level: 3 },
  ]}
/>
```

#### Custom title

```svelte
<script>
  import { Toc } from "@nnavales/ui/svelte";
</script>

<Toc
  title="Section index"
  items={[
    { id: "intro", label: "Introduction" },
    { id: "usage", label: "Usage" },
  ]}
/>
```
