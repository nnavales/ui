# Pagination

CSS-only pagination nav. Compose it with the parts below.

## When to use

- Use Pagination to move through a long list of pages or results.
- Use the compact form on small screens to keep previous and next visible.

## When not to use

- Do not use Pagination for fewer than two pages.
- Do not use Pagination to load content inline. Use a Load more button instead.

## Minimal usage

### Vanilla

```html
<nav class="pagination" aria-label="Pagination">
  <ul class="pagination-content">
    <li class="pagination-item"><a class="pagination-link pagination-previous" href="/items?page=1">Previous</a></li>
    <li class="pagination-item"><a class="pagination-link" href="/items?page=1" aria-current="page">1</a></li>
    <li class="pagination-item"><a class="pagination-link" href="/items?page=2">2</a></li>
    <li class="pagination-item"><a class="pagination-link pagination-next" href="/items?page=2">Next</a></li>
  </ul>
</nav>
```

### React

```tsx
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@nnavales/ui/react";

<Pagination>
  <PaginationContent>
    <PaginationItem><PaginationPrevious href="/items?page=1" /></PaginationItem>
    <PaginationItem><PaginationLink href="/items?page=1" current>1</PaginationLink></PaginationItem>
    <PaginationItem><PaginationLink href="/items?page=2">2</PaginationLink></PaginationItem>
    <PaginationItem><PaginationNext href="/items?page=2" /></PaginationItem>
  </PaginationContent>
</Pagination>
```

### Svelte

```svelte
<script>
  import {
    Pagination,
    PaginationContent,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
  } from "@nnavales/ui/svelte";
</script>

<Pagination>
  <PaginationContent>
    <PaginationItem><PaginationPrevious href="/items?page=1" /></PaginationItem>
    <PaginationItem><PaginationLink href="/items?page=1" current>1</PaginationLink></PaginationItem>
    <PaginationItem><PaginationLink href="/items?page=2">2</PaginationLink></PaginationItem>
    <PaginationItem><PaginationNext href="/items?page=2" /></PaginationItem>
  </PaginationContent>
</Pagination>
```

## API

### Vanilla

This component has no vanilla methods or options. Use the CSS classes, attributes, and variables below.

### React

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `aria-label` | Prop | `string` | `"Pagination"` | Accessible label for the navigation. |
| `children` | Slot | `ReactNode` | - | Content rendered inside the component. |

#### Children and subcomponents

#### PaginationContent

List container (`ol`).

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `className` | Prop | `string` | - | Additional CSS classes. |

#### PaginationItem

List item (`li`).

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `className` | Prop | `string` | - | Additional CSS classes. |

#### PaginationLink

Page link or button.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `href` | Prop | `string` | - | Link target; renders the control as a link. |
| `current` | Prop | `boolean` | `false` | Marks the current page. |
| `disabled` | Prop | `boolean` | `false` | Disables the control. |
| `className` | Prop | `string` | - | Additional CSS classes. |

#### PaginationPrevious

Previous page control.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `aria-label` | Prop | `string` | `"Previous"` | Accessible label for the button. |
| `className` | Prop | `string` | - | Additional CSS classes. |

#### PaginationNext

Next page control.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `aria-label` | Prop | `string` | `"Next"` | Accessible label for the button. |
| `className` | Prop | `string` | - | Additional CSS classes. |

#### PaginationEllipsis

Ellipsis placeholder between pages.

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
| `aria-label` | Prop | `string` | `"Pagination"` | Accessible label for the navigation. |
| `children` | Slot | `Snippet` | - | Content rendered inside the component. |

#### Children and subcomponents

#### PaginationContent

List container (`ol`).

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `class` | Prop | `string` | - | Additional CSS classes. |

#### PaginationItem

List item (`li`).

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `class` | Prop | `string` | - | Additional CSS classes. |

#### PaginationLink

Page link or button.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `href` | Prop | `string` | - | Link target; renders the control as a link. |
| `current` | Prop | `boolean` | `false` | Marks the current page. |
| `disabled` | Prop | `boolean` | `false` | Disables the control. |
| `class` | Prop | `string` | - | Additional CSS classes. |

#### PaginationPrevious

Previous page control.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `aria-label` | Prop | `string` | `"Previous"` | Accessible label for the button. |
| `class` | Prop | `string` | - | Additional CSS classes. |

#### PaginationNext

Next page control.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `aria-label` | Prop | `string` | `"Next"` | Accessible label for the button. |
| `class` | Prop | `string` | - | Additional CSS classes. |

#### PaginationEllipsis

Ellipsis placeholder between pages.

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
| `.pagination` | Base | CSS-only pagination nav. |
| `.pagination-content` | Part | Content part of Pagination. |
| `.pagination-ellipsis` | Part | Ellipsis part of Pagination. |
| `.pagination-item` | Part | Item part of Pagination. |
| `.pagination-link` | Part | Link variant. |
| `.pagination-next` | Part | Next part of Pagination. |
| `.pagination-previous` | Part | Previous part of Pagination. |

### Data attributes

| Attribute | Values | Default |
| --- | --- | --- |
| `aria-current` | `page` | - |
| `aria-disabled` | `false`, `true` | `false` |

## Examples

### Vanilla

#### With ellipsis

```html
<nav class="pagination" aria-label="Pagination">
  <ul class="pagination-content">
    <li class="pagination-item"><a class="pagination-link pagination-previous" href="/items?page=1">Previous</a></li>
    <li class="pagination-item"><a class="pagination-link" href="/items?page=1">1</a></li>
    <li class="pagination-item"><a class="pagination-link" href="/items?page=2" aria-current="page">2</a></li>
    <li class="pagination-item"><a class="pagination-link" href="/items?page=3">3</a></li>
    <li class="pagination-item"><span class="pagination-ellipsis" aria-hidden="true">...</span></li>
    <li class="pagination-item"><a class="pagination-link" href="/items?page=12">12</a></li>
    <li class="pagination-item"><a class="pagination-link pagination-next" href="/items?page=3">Next</a></li>
  </ul>
</nav>
```

#### Disabled previous link

```html
<nav class="pagination" aria-label="Pagination">
  <ul class="pagination-content">
    <li class="pagination-item"><a class="pagination-link pagination-previous" href="/items?page=1" aria-disabled="true">Previous</a></li>
    <li class="pagination-item"><a class="pagination-link" href="/items?page=1" aria-current="page">1</a></li>
    <li class="pagination-item"><a class="pagination-link pagination-next" href="/items?page=2">Next</a></li>
  </ul>
</nav>
```

### React

#### With ellipsis

```tsx
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@nnavales/ui/react";

<Pagination aria-label="Results">
  <PaginationContent>
    <PaginationItem><PaginationPrevious href="/items?page=1" /></PaginationItem>
    <PaginationItem><PaginationLink href="/items?page=1">1</PaginationLink></PaginationItem>
    <PaginationItem><PaginationLink href="/items?page=2" current>2</PaginationLink></PaginationItem>
    <PaginationItem><PaginationEllipsis /></PaginationItem>
    <PaginationItem><PaginationLink href="/items?page=12">12</PaginationLink></PaginationItem>
    <PaginationItem><PaginationNext href="/items?page=3" /></PaginationItem>
  </PaginationContent>
</Pagination>
```

#### Disabled previous link

```tsx
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@nnavales/ui/react";

<Pagination>
  <PaginationContent>
    <PaginationItem><PaginationPrevious href="/items?page=1" disabled /></PaginationItem>
    <PaginationItem><PaginationLink href="/items?page=1" current>1</PaginationLink></PaginationItem>
    <PaginationItem><PaginationNext href="/items?page=2" /></PaginationItem>
  </PaginationContent>
</Pagination>
```

### Svelte

#### With ellipsis

```svelte
<script>
  import {
    Pagination,
    PaginationContent,
    PaginationEllipsis,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
  } from "@nnavales/ui/svelte";
</script>

<Pagination aria-label="Results">
  <PaginationContent>
    <PaginationItem><PaginationPrevious href="/items?page=1" /></PaginationItem>
    <PaginationItem><PaginationLink href="/items?page=1">1</PaginationLink></PaginationItem>
    <PaginationItem><PaginationLink href="/items?page=2" current>2</PaginationLink></PaginationItem>
    <PaginationItem><PaginationEllipsis /></PaginationItem>
    <PaginationItem><PaginationLink href="/items?page=12">12</PaginationLink></PaginationItem>
    <PaginationItem><PaginationNext href="/items?page=3" /></PaginationItem>
  </PaginationContent>
</Pagination>
```

#### Disabled previous link

```svelte
<script>
  import {
    Pagination,
    PaginationContent,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
  } from "@nnavales/ui/svelte";
</script>

<Pagination>
  <PaginationContent>
    <PaginationItem><PaginationPrevious href="/items?page=1" disabled /></PaginationItem>
    <PaginationItem><PaginationLink href="/items?page=1" current>1</PaginationLink></PaginationItem>
    <PaginationItem><PaginationNext href="/items?page=2" /></PaginationItem>
  </PaginationContent>
</Pagination>
```
