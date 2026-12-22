# Card

Presentational card with image, header, content and footer slots.

## When to use

- Use Card to group related content and actions in one surface.
- Use the interactive form when the whole card opens a detail view.

## When not to use

- Do not nest cards inside cards. Use sections or separators instead.
- Do not put a single short value in a Card. Use MetricCard instead.

## Minimal usage

### Vanilla

```html
<div class="card">
  <div class="card-header">
    <h3 class="card-title">Project status</h3>
    <p class="card-description">Last updated today.</p>
  </div>
  <div class="card-content"><p>All checks passed.</p></div>
  <div class="card-footer"><button class="btn" type="button">View details</button></div>
</div>
```

### React

```tsx
import { Card, Button } from "@nnavales/ui/react";

<Card
  title="Project status"
  description="Last updated today."
  footer={<Button>View details</Button>}
>
  <p>All checks passed.</p>
</Card>
```

### Svelte

```svelte
<script>
  import { Card, Button } from "@nnavales/ui/svelte";
</script>

<Card title="Project status" description="Last updated today.">
  <p>All checks passed.</p>
  {#snippet footer()}
    <Button>View details</Button>
  {/snippet}
</Card>
```

## API

### Vanilla

#### Methods

| Method | Signature | Description |
| --- | --- | --- |
| `init` | `(root?: ParentNode) => ElementController<TController, TElement>[]` | Initializes component instances inside a root. |
| `of` | `(element: Element \| null \| undefined) => ElementController<TController, TElement> \| undefined` | Returns the controller attached to an element. |
| `destroy` | `(root?: ParentNode) => void` | Destroys component instances inside a root. |
| `create` | `(options?: CardOptions) => HTMLElement` | Creates a detached element from options. |
| `render` | `(el: HTMLElement \| null, options?: CardOptions) => HTMLElement \| null` | Renders the component into an element. |
| `mount` | `(container: HTMLElement \| null, options?: CardOptions) => ElementController<CardController> \| null` | Mounts a component into a container. |

### React

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `cover` | Prop | `boolean` | `false` | Makes the image fill the card as a cover background. |
| `footerSeparated` | Prop | `boolean` | `false` | Shows a separator line above the footer. |
| `size` | Prop | `"compact" \| "spacious"` | - | Padding size. Values: compact, spacious. |
| `interactive` | Prop | `boolean` | `false` | Adds hover/press feedback for clickable cards. |
| `action` | Slot | `ReactNode` | - | Action shown at the top-right of the header. |
| `description` | Slot | `ReactNode` | - | Structured header description. |
| `footer` | Slot | `ReactNode` | - | Footer content. |
| `header` | Slot | `ReactNode` | - | Free-form header content. Takes precedence over title, description and action. |
| `image` | Slot | `ReactNode` | - | Image shown at the top of the card (or as cover background). |
| `title` | Slot | `ReactNode` | - | Structured header title. |
| `children` | Slot | `ReactNode` | - | Main card content. |
| `className` | Prop | `string` | - | Additional CSS classes. |

### Svelte

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `cover` | Prop | `boolean` | `false` | Makes the image fill the card as a cover background. |
| `footerSeparated` | Prop | `boolean` | `false` | Shows a separator line above the footer. |
| `size` | Prop | `"compact" \| "spacious"` | - | Padding size. Values: compact, spacious. |
| `interactive` | Prop | `boolean` | `false` | Adds hover/press feedback for clickable cards. |
| `action` | Slot | `Snippet` | - | Action shown at the top-right of the header. |
| `description` | Slot | `Snippet` | - | Structured header description. |
| `footer` | Slot | `Snippet` | - | Footer content. |
| `header` | Slot | `Snippet` | - | Free-form header content. Takes precedence over title, description and action. |
| `image` | Slot | `Snippet` | - | Image shown at the top of the card (or as cover background). |
| `title` | Slot | `Snippet` | - | Structured header title. |
| `children` | Slot | `Snippet` | - | Main card content. |
| `class` | Prop | `string` | - | Additional CSS classes. |

### CSS classes

| Class | Kind | Description |
| --- | --- | --- |
| `.card` | Base | Presentational card with image, header, content and footer slots. |
| `.card-compact` | Variant | Compact padding. |
| `.card-cover` | Variant | Cover layout: image fills the card behind content. |
| `.card-footer-separated` | Variant | Shows a separator line above the footer. |
| `.card-spacious` | Variant | Spacious padding. |
| `.card-action` | Part | Action area at the top-right of the header. |
| `.card-content` | Part | Main content area. |
| `.card-description` | Part | Description inside the header. |
| `.card-footer` | Part | Footer container. |
| `.card-header` | Part | Header container. |
| `.card-image` | Part | Image/media area. |
| `.card-inset` | Part | Nested block using the opposite surface tone. |
| `.card-title` | Part | Title inside the header. |
| `.card-interactive` | State | Adds hover/press feedback for clickable cards. |

## Examples

### Vanilla

#### Interactive card

```html
<a class="card card-interactive card-cover" href="/projects/alpha">
  <img class="card-image" src="/covers/alpha.png" alt="Alpha preview">
  <div class="card-header">
    <h3 class="card-title">Alpha</h3>
    <p class="card-description">Deployment dashboard</p>
  </div>
  <div class="card-content"><p>2 environments, 4 services.</p></div>
</a>
```

#### Compact card with action

```html
<div class="card card-compact">
  <div class="card-header">
    <h3 class="card-title">Invoice 1042</h3>
    <div class="card-action"><button class="btn btn-ghost btn-icon" aria-label="More actions">...</button></div>
  </div>
  <div class="card-content"><p>Paid on 12 March 2026.</p></div>
</div>
```

### React

#### Interactive card

```tsx
import { Card } from "@nnavales/ui/react";

<a className="card card-interactive card-cover" href="/projects/alpha">
  <Card
    cover
    interactive
    image={<img src="/covers/alpha.png" alt="Alpha preview" />}
    title="Alpha"
    description="Deployment dashboard"
  >
    <p>2 environments, 4 services.</p>
  </Card>
</a>
```

#### Compact card with action

```tsx
import { Button, Card } from "@nnavales/ui/react";

<Card
  size="compact"
  title="Invoice 1042"
  action={<Button variant="ghost" icon aria-label="More actions">...</Button>}
  footerSeparated
>
  <p>Paid on 12 March 2026.</p>
</Card>
```

### Svelte

#### Interactive card

```svelte
<script>
  import { Card } from "@nnavales/ui/svelte";
</script>

<a class="card card-interactive card-cover" href="/projects/alpha">
  <Card
    cover
    interactive
    title="Alpha"
    description="Deployment dashboard"
  >
    {#snippet image()}<img src="/covers/alpha.png" alt="Alpha preview">{/snippet}
    <p>2 environments, 4 services.</p>
  </Card>
</a>
```

#### Compact card with action

```svelte
<script>
  import { Button, Card } from "@nnavales/ui/svelte";
</script>

<Card size="compact" title="Invoice 1042" footerSeparated>
  {#snippet action()}
    <Button variant="ghost" icon aria-label="More actions">...</Button>
  {/snippet}
  <p>Paid on 12 March 2026.</p>
</Card>
```
