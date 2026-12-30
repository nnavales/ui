# Sidebar

Application sidebar shell with collapsible groups. Change the group structure under a mounted sidebar by remounting it with a new key.

## When to use

- Use Sidebar to give an application a persistent navigation shell.
- Use collapsible groups for sections with several links.

## When not to use

- Do not use Sidebar for in-page anchors. Use Toc instead.
- Do not put primary page actions in the sidebar footer.

## Minimal usage

### Vanilla

```html
<aside class="sidebar">
  <div class="sidebar-header"><span class="sidebar-title">Workspace</span></div>
  <nav class="sidebar-nav" aria-label="Main">
    <div class="sidebar-group">
      <span class="sidebar-group-label">General</span>
      <div class="sidebar-group-content">
        <a class="sidebar-link" href="/dashboard" aria-current="page">Dashboard</a>
        <a class="sidebar-link" href="/projects">Projects</a>
      </div>
    </div>
  </nav>
</aside>
<script type="module">
  import { Sidebar } from "@nnavales/ui";
  Sidebar.init(document);
</script>
```

### React

```tsx
import { Sidebar, SidebarGroup, SidebarLink } from "@nnavales/ui/react";

<Sidebar>
  <SidebarGroup label="General" defaultExpanded>
    <SidebarLink href="/dashboard" current>Dashboard</SidebarLink>
    <SidebarLink href="/projects">Projects</SidebarLink>
  </SidebarGroup>
</Sidebar>
```

### Svelte

```svelte
<script>
  import { Sidebar, SidebarGroup, SidebarLink } from "@nnavales/ui/svelte";
</script>

<Sidebar title="Workspace">
  <SidebarGroup label="General" defaultExpanded>
    <SidebarLink href="/dashboard" current>Dashboard</SidebarLink>
    <SidebarLink href="/projects">Projects</SidebarLink>
  </SidebarGroup>
</Sidebar>
```

## API

### Vanilla

#### Methods

| Method | Signature | Description |
| --- | --- | --- |
| `init` | `(root?: ParentNode) => ComponentController[]` | Initializes component instances inside a root. |
| `of` | `(element: Element \| null \| undefined) => ComponentController \| undefined` | Returns the controller attached to an element. |
| `destroy` | `(root?: ParentNode) => void` | Destroys component instances inside a root. |

### React

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `navId` | Prop | `string` | - | Id applied to the inner `<nav>` element. |
| `footer` | Slot | `ReactNode` | - | Footer content. |
| `header` | Slot | `ReactNode` | - | Free-form header content. Takes precedence over title, description and action. |
| `nav` | Slot | `ReactNode` | - | Navigation content. |
| `title` | Slot | `ReactNode` | - | Title content. |
| `children` | Slot | `ReactNode` | - | Navigation content. |

#### Children and subcomponents

#### SidebarGroup

Collapsible navigation group.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `label` (required) | Prop | `ReactNode` | - | Group label content. |
| `defaultExpanded` | Prop | `boolean` | `false` | Initial expanded state. |

#### SidebarLink

Navigation link.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `href` | Prop | `string` | - | Link target. |
| `current` | Prop | `boolean` | `false` | Marks the current page. |
| `className` | Prop | `string` | - | Additional CSS classes. |

#### Advanced props and events

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `className` | Prop | `string` | - | Additional CSS classes. |

### Svelte

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `navId` | Prop | `string` | - | Id applied to the inner `<nav>` element. |
| `footer` | Slot | `Snippet` | - | Footer content. |
| `header` | Slot | `Snippet` | - | Free-form header content. Takes precedence over title, description and action. |
| `nav` | Slot | `Snippet` | - | Navigation content. |
| `title` | Slot | `Snippet` | - | Title content. |
| `children` | Slot | `Snippet` | - | Navigation content. |

#### Children and subcomponents

#### SidebarGroup

Collapsible navigation group.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `label` (required) | Prop | `Snippet` | - | Group label content. |
| `defaultExpanded` | Prop | `boolean` | `false` | Initial expanded state. |

#### SidebarLink

Navigation link.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `href` | Prop | `string` | - | Link target. |
| `current` | Prop | `boolean` | `false` | Marks the current page. |
| `class` | Prop | `string` | - | Additional CSS classes. |

#### Advanced props and events

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `class` | Prop | `string` | - | Additional CSS classes. |

### CSS classes

| Class | Kind | Description |
| --- | --- | --- |
| `.sidebar` | Base | Application sidebar shell with collapsible groups. |
| `.sidebar-actions` | Part | Actions part of Sidebar. |
| `.sidebar-footer` | Part | Footer part of Sidebar. |
| `.sidebar-group` | Part | Group part of Sidebar. |
| `.sidebar-group-content` | Part | Group content part of Sidebar. |
| `.sidebar-group-label` | Part | Group label part of Sidebar. |
| `.sidebar-header` | Part | Header part of Sidebar. |
| `.sidebar-link` | Part | Link variant. |
| `.sidebar-nav` | Part | Nav part of Sidebar. |
| `.sidebar-title` | Part | Title part of Sidebar. |

### Data attributes

| Attribute | Values | Default |
| --- | --- | --- |
| `aria-current` | `page` | - |

### CSS variables

| Variable | Value |
| --- | --- |
| `--width` | `calc(var(--u) * 60) \| calc(var(--u) * 15)` |

## Examples

### Vanilla

#### Collapsible group

```html
<aside class="sidebar">
  <div class="sidebar-header"><span class="sidebar-title">Docs</span></div>
  <nav class="sidebar-nav" aria-label="Docs">
    <div class="sidebar-group">
      <button class="sidebar-group-label" type="button" aria-expanded="true">Components</button>
      <div class="sidebar-group-content">
        <a class="sidebar-link" href="/components/button" aria-current="page">Button</a>
        <a class="sidebar-link" href="/components/dialog">Dialog</a>
      </div>
    </div>
  </nav>
  <div class="sidebar-footer"><span class="caption">Maintained by the UI team</span></div>
</aside>
<script type="module">
  import { Sidebar } from "@nnavales/ui";
  Sidebar.init(document);
</script>
```

#### Actions in header

```html
<aside class="sidebar">
  <div class="sidebar-header">
    <span class="sidebar-title">Workspace</span>
    <div class="sidebar-actions"><a class="btn btn-sm btn-ghost" href="/new">New</a></div>
  </div>
  <nav class="sidebar-nav" aria-label="Main">
    <div class="sidebar-group">
      <span class="sidebar-group-label">General</span>
      <div class="sidebar-group-content">
        <a class="sidebar-link" href="/dashboard">Dashboard</a>
      </div>
    </div>
  </nav>
</aside>
<script type="module">
  import { Sidebar } from "@nnavales/ui";
  Sidebar.init(document);
</script>
```

### React

#### Multiple groups

```tsx
import { Sidebar, SidebarGroup, SidebarLink } from "@nnavales/ui/react";

<Sidebar>
  <SidebarGroup label="General" defaultExpanded>
    <SidebarLink href="/dashboard" current>Dashboard</SidebarLink>
    <SidebarLink href="/projects">Projects</SidebarLink>
  </SidebarGroup>
  <SidebarGroup label="Settings">
    <SidebarLink href="/settings/billing">Billing</SidebarLink>
    <SidebarLink href="/settings/team">Team</SidebarLink>
  </SidebarGroup>
</Sidebar>
```

#### Collapsed second group

```tsx
import { Sidebar, SidebarGroup, SidebarLink } from "@nnavales/ui/react";

<Sidebar>
  <SidebarGroup label="Guides">
    <SidebarLink href="/guides/start">Getting started</SidebarLink>
    <SidebarLink href="/guides/tokens">Tokens</SidebarLink>
  </SidebarGroup>
</Sidebar>
```

### Svelte

#### Multiple groups

```svelte
<script>
  import { Sidebar, SidebarGroup, SidebarLink } from "@nnavales/ui/svelte";
</script>

<Sidebar title="Workspace">
  <SidebarGroup label="General" defaultExpanded>
    <SidebarLink href="/dashboard" current>Dashboard</SidebarLink>
    <SidebarLink href="/projects">Projects</SidebarLink>
  </SidebarGroup>
  <SidebarGroup label="Settings">
    <SidebarLink href="/settings/billing">Billing</SidebarLink>
    <SidebarLink href="/settings/team">Team</SidebarLink>
  </SidebarGroup>
</Sidebar>
```

#### Collapsed second group

```svelte
<script>
  import { Sidebar, SidebarGroup, SidebarLink } from "@nnavales/ui/svelte";
</script>

<Sidebar title="Docs">
  <SidebarGroup label="Guides">
    <SidebarLink href="/guides/start">Getting started</SidebarLink>
    <SidebarLink href="/guides/tokens">Tokens</SidebarLink>
  </SidebarGroup>
</Sidebar>
```
