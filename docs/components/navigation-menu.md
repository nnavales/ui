# NavigationMenu

Navigation menu with hover and keyboard driven dropdown panels. Compose items with the parts below.

## When to use

- Use NavigationMenu for the primary navigation of a site or application shell.
- Use trigger panels for grouped links to sections.

## When not to use

- Do not use NavigationMenu for in-page table of contents. Use Toc instead.
- Do not include more than two levels of nested panels.

## Minimal usage

### Vanilla

```html
<nav class="navigation-menu" aria-label="Main">
  <ul class="navigation-menu-list">
    <li class="navigation-menu-item"><a class="navigation-menu-link" href="/" aria-current="page">Home</a></li>
    <li class="navigation-menu-item">
      <button class="navigation-menu-trigger" type="button">Products</button>
      <div class="navigation-menu-content">
        <a class="navigation-menu-link" href="/analytics">Analytics</a>
        <a class="navigation-menu-link" href="/automation">Automation</a>
      </div>
    </li>
  </ul>
</nav>
<script type="module">
  import { NavigationMenu } from "@nnavales/ui";
  NavigationMenu.init(document);
</script>
```

### React

```tsx
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuTrigger,
} from "@nnavales/ui/react";

<NavigationMenu aria-label="Main">
  <NavigationMenuItem><NavigationMenuLink href="/" current>Home</NavigationMenuLink></NavigationMenuItem>
  <NavigationMenuItem>
    <NavigationMenuTrigger>Products</NavigationMenuTrigger>
    <NavigationMenuContent>
      <NavigationMenuLink href="/analytics">Analytics</NavigationMenuLink>
      <NavigationMenuLink href="/automation">Automation</NavigationMenuLink>
    </NavigationMenuContent>
  </NavigationMenuItem>
</NavigationMenu>
```

### Svelte

```svelte
<script>
  import {
    NavigationMenu,
    NavigationMenuContent,
    NavigationMenuItem,
    NavigationMenuLink,
    NavigationMenuTrigger,
  } from "@nnavales/ui/svelte";
</script>

<NavigationMenu aria-label="Main">
  <NavigationMenuItem><NavigationMenuLink href="/" current>Home</NavigationMenuLink></NavigationMenuItem>
  <NavigationMenuItem>
    <NavigationMenuTrigger>Products</NavigationMenuTrigger>
    <NavigationMenuContent>
      <NavigationMenuLink href="/analytics">Analytics</NavigationMenuLink>
      <NavigationMenuLink href="/automation">Automation</NavigationMenuLink>
    </NavigationMenuContent>
  </NavigationMenuItem>
</NavigationMenu>
```

## API

### Vanilla

#### Methods

| Method | Signature | Description |
| --- | --- | --- |
| `init` | `(root?: ParentNode) => ComponentController[]` | Initializes component instances inside a root. |
| `of` | `(element: Element \| null \| undefined) => ComponentController \| undefined` | Returns the controller attached to an element. |
| `destroy` | `(root?: ParentNode) => void` | Destroys component instances inside a root. |

#### Events

| Event | Description |
| --- | --- |
| `navigationmenuchange` | Custom event dispatched from the component element. |

### React

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `indicator` | Prop | `boolean` | `false` | Renders the animated active-item indicator as the first child. |
| `onOpenChange` | Event | `(detail: NavigationMenuChangeDetail) => void` | - | Fires when visibility changes. |
| `children` | Slot | `ReactNode` | - | Content rendered inside the component. |

#### Children and subcomponents

#### NavigationMenuItem

Menu item wrapper.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `className` | Prop | `string` | - | Additional CSS classes. |

#### NavigationMenuTrigger

Trigger button that opens a menu panel.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `className` | Prop | `string` | - | Additional CSS classes. |

#### NavigationMenuContent

Dropdown panel content.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `className` | Prop | `string` | - | Additional CSS classes. |

#### NavigationMenuLink

Link inside a menu item or panel.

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
| `indicator` | Prop | `boolean` | `false` | Renders the animated active-item indicator as the first child. |
| `onOpenChange` | Event | `(detail: NavigationMenuChangeDetail) => void` | - | Fires when visibility changes. |
| `children` | Slot | `Snippet` | - | Content rendered inside the component. |

#### Children and subcomponents

#### NavigationMenuItem

Menu item wrapper.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `class` | Prop | `string` | - | Additional CSS classes. |

#### NavigationMenuTrigger

Trigger button that opens a menu panel.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `class` | Prop | `string` | - | Additional CSS classes. |

#### NavigationMenuContent

Dropdown panel content.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `class` | Prop | `string` | - | Additional CSS classes. |

#### NavigationMenuLink

Link inside a menu item or panel.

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
| `.navigation-menu` | Base | Navigation menu with hover and keyboard driven dropdown panels. |
| `.navigation-menu-content` | Part | Content part of NavigationMenu. |
| `.navigation-menu-item` | Part | Item part of NavigationMenu. |
| `.navigation-menu-link` | Part | Link variant. |
| `.navigation-menu-list` | Part | List part of NavigationMenu. |
| `.navigation-menu-trigger` | Part | Trigger part of NavigationMenu. |

### Data attributes

| Attribute | Values | Default |
| --- | --- | --- |
| `aria-current` | `page` | - |

## Examples

### Vanilla

#### With indicator

```html
<nav class="navigation-menu" aria-label="Main">
  <ul class="navigation-menu-list">
    <li class="navigation-menu-item"><a class="navigation-menu-link" href="/" aria-current="page">Home</a></li>
    <li class="navigation-menu-item"><a class="navigation-menu-link" href="/pricing">Pricing</a></li>
  </ul>
</nav>
<script type="module">
  import { NavigationMenu } from "@nnavales/ui";
  NavigationMenu.init(document);
</script>
```

#### Single link and panel

```html
<nav class="navigation-menu" aria-label="Docs">
  <ul class="navigation-menu-list">
    <li class="navigation-menu-item">
      <button class="navigation-menu-trigger" type="button">Resources</button>
      <div class="navigation-menu-content">
        <a class="navigation-menu-link" href="/docs">Docs</a>
        <a class="navigation-menu-link" href="/blog">Blog</a>
      </div>
    </li>
  </ul>
</nav>
<script type="module">
  import { NavigationMenu } from "@nnavales/ui";
  NavigationMenu.init(document);
</script>
```

### React

#### Indicator

```tsx
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
} from "@nnavales/ui/react";

<NavigationMenu indicator aria-label="Main">
  <NavigationMenuItem><NavigationMenuLink href="/" current>Home</NavigationMenuLink></NavigationMenuItem>
  <NavigationMenuItem><NavigationMenuLink href="/pricing">Pricing</NavigationMenuLink></NavigationMenuItem>
</NavigationMenu>
```

#### Open change handler

```tsx
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuTrigger,
} from "@nnavales/ui/react";

<NavigationMenu aria-label="Docs" onOpenChange={(detail) => console.log(detail.open)}>
  <NavigationMenuItem>
    <NavigationMenuTrigger>Resources</NavigationMenuTrigger>
    <NavigationMenuContent>
      <NavigationMenuLink href="/docs">Docs</NavigationMenuLink>
      <NavigationMenuLink href="/blog">Blog</NavigationMenuLink>
    </NavigationMenuContent>
  </NavigationMenuItem>
</NavigationMenu>
```

### Svelte

#### Indicator

```svelte
<script>
  import {
    NavigationMenu,
    NavigationMenuItem,
    NavigationMenuLink,
  } from "@nnavales/ui/svelte";
</script>

<NavigationMenu indicator aria-label="Main">
  <NavigationMenuItem><NavigationMenuLink href="/" current>Home</NavigationMenuLink></NavigationMenuItem>
  <NavigationMenuItem><NavigationMenuLink href="/pricing">Pricing</NavigationMenuLink></NavigationMenuItem>
</NavigationMenu>
```

#### Open change handler

```svelte
<script>
  import {
    NavigationMenu,
    NavigationMenuContent,
    NavigationMenuItem,
    NavigationMenuLink,
    NavigationMenuTrigger,
  } from "@nnavales/ui/svelte";
</script>

<NavigationMenu aria-label="Docs" onOpenChange={(detail) => console.log(detail.open)}>
  <NavigationMenuItem>
    <NavigationMenuTrigger>Resources</NavigationMenuTrigger>
    <NavigationMenuContent>
      <NavigationMenuLink href="/docs">Docs</NavigationMenuLink>
      <NavigationMenuLink href="/blog">Blog</NavigationMenuLink>
    </NavigationMenuContent>
  </NavigationMenuItem>
</NavigationMenu>
```
