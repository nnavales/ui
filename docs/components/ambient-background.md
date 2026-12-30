# AmbientBackground

Animated shader and grid backdrop layers prepended by the engine to this section host. Children render above the layers. Accent changes are pushed through the without remounting.

## When to use

- Use AmbientBackground as a decorative backdrop for hero sections and landing pages.
- Use it when a section needs motion and depth behind its content.

## When not to use

- Do not use AmbientBackground behind dense forms or long text. Use a plain surface instead.
- Do not place essential content in the layers. The engine owns them.

## Minimal usage

### Vanilla

```html
<section class="ambient hero" style="min-height: 100dvh">
  <div class="ambient-background-content stack">
    <h1>Build faster</h1>
    <p>Components for every screen.</p>
  </div>
</section>
<script type="module">
  import { AmbientBackground } from "@nnavales/ui";
  AmbientBackground.init(document);
</script>
```

### React

```tsx
import { AmbientBackground } from "@nnavales/ui/react";

<AmbientBackground>
  <h1>Build faster</h1>
  <p>Components for every screen.</p>
</AmbientBackground>
```

### Svelte

```svelte
<script>
  import { AmbientBackground } from "@nnavales/ui/svelte";
</script>

<AmbientBackground>
  <h1>Build faster</h1>
  <p>Components for every screen.</p>
</AmbientBackground>
```

## API

### Vanilla

#### Methods

| Method | Signature | Description |
| --- | --- | --- |
| `create` | `(options: AmbientBackgroundOptions = {}) => HTMLElement` | Creates a detached element from options. |
| `mount` | `(container: HTMLElement \| null, options: AmbientBackgroundOptions = {}) => AmbientBackgroundController \| null` | Mounts a component into a container. |
| `init` | `(root: Root = document) => AmbientBackgroundController[]` | Initializes component instances inside a root. |
| `of` | `(element: Element \| null \| undefined) => AmbientBackgroundController \| undefined` | Returns the controller attached to an element. |
| `destroy` | `(root: ParentNode = document) => void` | Destroys component instances inside a root. |
| `setAccent` | `(element: Element \| null \| undefined, hex: string \| null) => boolean` | Updates the accent color at runtime. |

### React

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `accent` | Prop | `string \| null` | - | The accent value. |
| `children` | Slot | `ReactNode` | - | Content rendered above the background. |
| `className` | Prop | `string` | - | Additional CSS classes. |

### Svelte

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `accent` | Prop | `string \| null` | - | The accent value. |
| `children` | Slot | `Snippet` | - | Content rendered above the background. |
| `class` | Prop | `string` | - | Additional CSS classes. |

### CSS classes

| Class | Kind | Description |
| --- | --- | --- |
| `.hero` | Base | Animated shader and grid backdrop layers prepended by the engine to this section host. |
| `.ambient-background-content` | Part | Ambient background content part of AmbientBackground. |

### Data attributes

| Attribute | Values | Default |
| --- | --- | --- |
| `data-accent` | - | - |

## Examples

### Vanilla

#### Custom accent

```html
<section class="ambient hero" id="hero" style="min-height: 60dvh">
  <div class="ambient-background-content stack">
    <h1>Ship with confidence</h1>
  </div>
</section>
<script type="module">
  import { AmbientBackground } from "@nnavales/ui";
  AmbientBackground.init(document);
  AmbientBackground.setAccent(document.getElementById("hero"), "#f97316");
</script>
```

#### Reset accent

```html
<section class="ambient hero" id="hero">
  <div class="ambient-background-content"><h1>Default accent</h1></div>
</section>
<script type="module">
  import { AmbientBackground } from "@nnavales/ui";
  AmbientBackground.init(document);
  AmbientBackground.setAccent(document.getElementById("hero"), null);
</script>
```

### React

#### Custom accent

```tsx
import { AmbientBackground } from "@nnavales/ui/react";

<AmbientBackground accent="#f97316" style={{ minHeight: "60dvh" }}>
  <h1>Ship with confidence</h1>
</AmbientBackground>
```

#### Default accent

```tsx
import { AmbientBackground } from "@nnavales/ui/react";

<AmbientBackground accent={null}>
  <h1>Default accent</h1>
</AmbientBackground>
```

### Svelte

#### Custom accent

```svelte
<script>
  import { AmbientBackground } from "@nnavales/ui/svelte";
</script>

<AmbientBackground accent="#f97316" style="min-height: 60dvh">
  <h1>Ship with confidence</h1>
</AmbientBackground>
```

#### Default accent

```svelte
<script>
  import { AmbientBackground } from "@nnavales/ui/svelte";
</script>

<AmbientBackground accent={null}>
  <h1>Default accent</h1>
</AmbientBackground>
```
