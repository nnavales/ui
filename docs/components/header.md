# Header

Site header with logo, navigation, and action areas. Compose it with the header-* classes in vanilla or the HeaderLogo, HeaderNav, HeaderLink, HeaderSeparator, and HeaderIconButton subcomponents in React and Svelte.

## When to use

- Use Header for the top bar of a site or app, with branding, navigation, and actions.
- Use it as a layout shell. Put your own links, buttons, or menus inside its slots.

## When not to use

- Do not use Header for in-page section headings. Use Heading instead.
- Do not put primary page content inside the header.

## Minimal usage

### Vanilla

```html
<header class="header">
  <div class="header-inner">
    <div class="header-start">
      <a class="header-logo" href="/" aria-label="Home"><span class="header-logo-mark"></span></a>
    </div>
    <div class="header-center">
      <nav class="header-nav" aria-label="Primary">
        <a class="header-link" href="/products">Products</a>
        <a class="header-link" href="/pricing">Pricing</a>
      </nav>
    </div>
    <div class="header-end">
      <button class="header-icon-btn" type="button" aria-label="Open menu">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
      </button>
    </div>
  </div>
</header>
```

### React

```tsx
import { Header, HeaderIconButton, HeaderLink, HeaderLogo, HeaderNav } from "@nnavales/ui/react";

<Header
  start={<HeaderLogo href="/" aria-label="Home" />}
  end={
    <HeaderIconButton aria-label="Open menu">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 6h16M4 12h16M4 18h16" />
      </svg>
    </HeaderIconButton>
  }
>
  <HeaderNav aria-label="Primary">
    <HeaderLink href="/products">Products</HeaderLink>
    <HeaderLink href="/pricing">Pricing</HeaderLink>
  </HeaderNav>
</Header>
```

### Svelte

```svelte
<script>
  import { Header, HeaderIconButton, HeaderLink, HeaderLogo, HeaderNav } from "@nnavales/ui/svelte";
</script>

<Header>
  {#snippet start()}
    <HeaderLogo href="/" aria-label="Home" />
  {/snippet}

  <HeaderNav aria-label="Primary">
    <HeaderLink href="/products">Products</HeaderLink>
    <HeaderLink href="/pricing">Pricing</HeaderLink>
  </HeaderNav>

  {#snippet end()}
    <HeaderIconButton aria-label="Open menu">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
    </HeaderIconButton>
  {/snippet}
</Header>
```

## API

### Vanilla

#### Methods

| Method | Signature | Description |
| --- | --- | --- |
| `init` | `(root?: ParentNode) => ComponentController[]` | Initializes component instances inside a root. |
| `of` | `(element: Element \| null \| undefined) => ComponentController \| undefined` | Returns the controller attached to an element. |
| `destroy` | `(root?: ParentNode) => void` | Destroys component instances inside a root. |
| `create` | `() => HTMLElement` | Creates a detached element from options. |

### React

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `end` | Slot | `ReactNode` | - | Action controls. |
| `start` | Slot | `ReactNode` | - | Brand or logo content. |
| `children` | Slot | `ReactNode` | - | Center navigation content. |

#### Children and subcomponents

#### HeaderLogo

Brand or logo link. Renders the default logo mark when no content is provided.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `href` | Prop | `string` | - | Link target. |
| `className` | Prop | `string` | - | Additional CSS classes. |

#### HeaderNav

Navigation group wrapper.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `aria-label` | Prop | `string` | `"Primary"` | Accessible label for the navigation group. |
| `className` | Prop | `string` | - | Additional CSS classes. |

#### HeaderLink

Navigation link. `current` marks the active page; `external` adds the arrow.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `href` | Prop | `string` | - | Link target. |
| `current` | Prop | `boolean` | `false` | Marks the current page. |
| `external` | Prop | `boolean` | `false` | Marks the link as external and renders an arrow. |
| `className` | Prop | `string` | - | Additional CSS classes. |

#### HeaderSeparator

Visual separator between navigation groups.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `className` | Prop | `string` | - | Additional CSS classes. |

#### HeaderIconButton

Icon-only action button. Defaults to `type="button"`.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `aria-label` | Prop | `string` | - | Accessible label for the button. |
| `className` | Prop | `string` | - | Additional CSS classes. |

#### Advanced props and events

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `className` | Prop | `string` | - | Additional CSS classes. |

### Svelte

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `end` | Slot | `Snippet` | - | Action controls. |
| `start` | Slot | `Snippet` | - | Brand or logo content. |
| `children` | Slot | `Snippet` | - | Center navigation content. |

#### Children and subcomponents

#### HeaderLogo

Brand or logo link. Renders the default logo mark when no content is provided.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `href` | Prop | `string` | - | Link target. |
| `class` | Prop | `string` | - | Additional CSS classes. |

#### HeaderNav

Navigation group wrapper.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `aria-label` | Prop | `string` | `"Primary"` | Accessible label for the navigation group. |
| `class` | Prop | `string` | - | Additional CSS classes. |

#### HeaderLink

Navigation link. `current` marks the active page; `external` adds the arrow.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `href` | Prop | `string` | - | Link target. |
| `current` | Prop | `boolean` | `false` | Marks the current page. |
| `external` | Prop | `boolean` | `false` | Marks the link as external and renders an arrow. |
| `class` | Prop | `string` | - | Additional CSS classes. |

#### HeaderSeparator

Visual separator between navigation groups.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `class` | Prop | `string` | - | Additional CSS classes. |

#### HeaderIconButton

Icon-only action button. Defaults to `type="button"`.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `aria-label` | Prop | `string` | - | Accessible label for the button. |
| `class` | Prop | `string` | - | Additional CSS classes. |

#### Advanced props and events

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `class` | Prop | `string` | - | Additional CSS classes. |

### CSS classes

| Class | Kind | Description |
| --- | --- | --- |
| `.header` | Base | Site header root. |
| `.header-link-external` | Variant | Marks a link as external. |
| `.header-center` | Layout | Center slot for navigation. |
| `.header-end` | Layout | End slot for actions. |
| `.header-start` | Layout | Start slot for brand/logo. |
| `.header-icon-btn` | Part | Icon button action. |
| `.header-inner` | Part | Width-constrained inner layout. |
| `.header-link` | Part | Navigation link. |
| `.header-link-arrow` | Part | Arrow icon for an external link. |
| `.header-logo` | Part | Brand/logo link. |
| `.header-logo-mark` | Part | Visual mark inside the logo. |
| `.header-nav` | Part | Navigation group. |
| `.header-separator` | Part | Visual separator between nav groups. |

### Data attributes

| Attribute | Values | Default |
| --- | --- | --- |
| `aria-current` | `page` | - |
| `aria-hidden` | `true` | - |
| `aria-label` | `string` | - |

## Examples

### Vanilla

#### With separated nav groups

```html
<header class="header">
  <div class="header-inner">
    <div class="header-start">
      <a class="header-logo" href="/" aria-label="Home"><span class="header-logo-mark"></span></a>
    </div>
    <div class="header-center">
      <nav class="header-nav" aria-label="Primary">
        <a class="header-link" href="#">Products</a>
        <a class="header-link" href="#" aria-current="page">Solutions</a>
        <a class="header-link" href="#">Pricing</a>
      </nav>
      <span class="header-separator" aria-hidden="true"></span>
      <nav class="header-nav" aria-label="Secondary">
        <a class="header-link header-link-external" href="#">GitHub
          <svg class="header-link-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>
        </a>
      </nav>
    </div>
    <div class="header-end">
      <button class="header-icon-btn" type="button" aria-label="Open menu">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
      </button>
    </div>
  </div>
</header>
```

### React

#### With separated nav groups

```tsx
import { Header, HeaderIconButton, HeaderLink, HeaderLogo, HeaderNav, HeaderSeparator } from "@nnavales/ui/react";

<Header
  start={<HeaderLogo href="/" aria-label="Home" />}
  end={
    <HeaderIconButton aria-label="Open menu">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 6h16M4 12h16M4 18h16" />
      </svg>
    </HeaderIconButton>
  }
>
  <HeaderNav aria-label="Primary">
    <HeaderLink href="#">Products</HeaderLink>
    <HeaderLink href="#" current>Solutions</HeaderLink>
    <HeaderLink href="#">Pricing</HeaderLink>
  </HeaderNav>
  <HeaderSeparator />
  <HeaderNav aria-label="Secondary">
    <HeaderLink href="#" external>GitHub</HeaderLink>
  </HeaderNav>
</Header>
```

### Svelte

#### With separated nav groups

```svelte
<script>
  import { Header, HeaderIconButton, HeaderLink, HeaderLogo, HeaderNav, HeaderSeparator } from "@nnavales/ui/svelte";
</script>

<Header>
  {#snippet start()}
    <HeaderLogo href="/" aria-label="Home" />
  {/snippet}

  <HeaderNav aria-label="Primary">
    <HeaderLink href="#">Products</HeaderLink>
    <HeaderLink href="#" current>Solutions</HeaderLink>
    <HeaderLink href="#">Pricing</HeaderLink>
  </HeaderNav>
  <HeaderSeparator />
  <HeaderNav aria-label="Secondary">
    <HeaderLink href="#" external>GitHub</HeaderLink>
  </HeaderNav>

  {#snippet end()}
    <HeaderIconButton aria-label="Open menu">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
    </HeaderIconButton>
  {/snippet}
</Header>
```
