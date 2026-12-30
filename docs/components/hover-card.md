# HoverCard

Hover and focus preview card.

## When to use

- Use HoverCard to show a small preview when the pointer or focus rests on a link or name.
- Use it for user profiles, project summaries, and glossary terms.

## When not to use

- Do not put actions inside HoverCard. Use Popover for interactive content.
- Do not hide required information in HoverCard.

## Minimal usage

### Vanilla

```html
<span class="hover-card">
  <button class="btn btn-ghost" type="button">Ada Lovelace</button>
  <div class="hover-card-content">
    <strong>Ada Lovelace</strong>
    <p>Engineer and writer.</p>
  </div>
</span>
<script type="module">
  import { Popover } from "@nnavales/ui";
  Popover.init(document);
</script>
```

### React

```tsx
import { Button, HoverCard } from "@nnavales/ui/react";

<HoverCard
  trigger={<Button variant="ghost">Ada Lovelace</Button>}
  content={<div><strong>Ada Lovelace</strong><p>Engineer and writer.</p></div>}
/>
```

### Svelte

```svelte
<script>
  import { Button, HoverCard } from "@nnavales/ui/svelte";
</script>

<HoverCard content="Engineer and writer.">
  {#snippet trigger()}<Button variant="ghost">Ada Lovelace</Button>{/snippet}
</HoverCard>
```

## API

### Vanilla

This component has no vanilla methods or options. Use the CSS classes, attributes, and variables below.

### React

#### Props and events

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `content` (required) | Slot | `ReactNode` | - | Hover card content. |
| `trigger` (required) | Slot | `ReactNode` | - | Element that reveals the card on hover. |
| `open` | Prop | `boolean` | - | Controlled open state. |
| `defaultOpen` | Prop | `boolean` | `false` | The defaultOpen value. |
| `onOpenChange` | Event | `(detail: PopoverChangeDetail) => void` | - | Fires when visibility changes. |
| `side` | Prop | `PopoverSide` | - | The side value. Values: top, bottom, left, right. |
| `align` | Prop | `PopoverAlign` | - | The align value. Values: start, center, end. |
| `className` | Prop | `string` | - | Additional CSS classes. |

### Svelte

#### Props and events

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `content` (required) | Slot | `Snippet` | - | Hover card content. |
| `trigger` (required) | Slot | `Snippet` | - | Element that reveals the card on hover. |
| `open` | Prop | `boolean` | - | Controlled open state. |
| `defaultOpen` | Prop | `boolean` | `false` | The defaultOpen value. |
| `onOpenChange` | Event | `(detail: PopoverChangeDetail) => void` | - | Fires when visibility changes. |
| `side` | Prop | `PopoverSide` | - | The side value. Values: top, bottom, left, right. |
| `align` | Prop | `PopoverAlign` | - | The align value. Values: start, center, end. |
| `class` | Prop | `string` | - | Additional CSS classes. |

### CSS classes

| Class | Kind | Description |
| --- | --- | --- |
| `.hover-card` | Base | Hover and focus preview card. |
| `.hover-card-content` | Part | Content part of HoverCard. |

### Data attributes

| Attribute | Values | Default |
| --- | --- | --- |
| `data-align` | `center`, `end`, `start` | `center` |
| `data-side` | `bottom`, `left`, `right`, `top` | `bottom` |

## Examples

### Vanilla

#### Rich preview

```html
<span class="hover-card" data-side="right">
  <a class="btn btn-link" href="/people/ada">Ada Lovelace</a>
  <div class="hover-card-content">
    <div class="stack">
      <strong>Ada Lovelace</strong>
      <span class="caption">Product designer, joined 2024</span>
      <p>Worked on the design system and component library.</p>
    </div>
  </div>
</span>
<script type="module">
  import { Popover } from "@nnavales/ui";
  Popover.init(document);
</script>
```

#### Project preview

```html
<span class="hover-card" data-align="start">
  <a class="btn btn-link" href="/projects/alpha">alpha</a>
  <div class="hover-card-content">
    <strong>Project Alpha</strong>
    <p>Deployment dashboard for two environments.</p>
  </div>
</span>
<script type="module">
  import { Popover } from "@nnavales/ui";
  Popover.init(document);
</script>
```

### React

#### Rich preview

```tsx
import { HoverCard } from "@nnavales/ui/react";

<HoverCard
  side="right"
  trigger={<a className="btn btn-link" href="/people/ada">Ada Lovelace</a>}
  content={
    <div className="stack">
      <strong>Ada Lovelace</strong>
      <span className="caption">Product designer, joined 2024</span>
      <p>Worked on the design system and component library.</p>
    </div>
  }
/>
```

#### Project preview

```tsx
import { HoverCard } from "@nnavales/ui/react";

<HoverCard
  align="start"
  trigger={<a className="btn btn-link" href="/projects/alpha">alpha</a>}
  content={<div><strong>Project Alpha</strong><p>Deployment dashboard for two environments.</p></div>}
/>
```

### Svelte

#### Rich preview

```svelte
<script>
  import { HoverCard } from "@nnavales/ui/svelte";
</script>

<HoverCard side="right" content="Product designer. Worked on the design system.">
  {#snippet trigger()}<a class="btn btn-link" href="/people/ada">Ada Lovelace</a>{/snippet}
</HoverCard>
```

#### Project preview

```svelte
<script>
  import { HoverCard } from "@nnavales/ui/svelte";
</script>

<HoverCard align="start" content="Deployment dashboard for two environments.">
  {#snippet trigger()}<a class="btn btn-link" href="/projects/alpha">alpha</a>{/snippet}
</HoverCard>
```
