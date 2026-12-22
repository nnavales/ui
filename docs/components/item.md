# Item

Row item with media, title and actions. Use an anchor with .item-link for the interactive form, a div otherwise.

## When to use

- Use Item to show a row with media, title, description, and actions.
- Use the link form when the row opens a detail view.

## When not to use

- Do not use Item for a selectable list option. Use a listbox or Select instead.
- Do not pack more than one primary action into a row.

## Minimal usage

### Vanilla

```html
<div class="item">
  <span class="item-media" aria-hidden="true">A</span>
  <p class="item-title">Deploy finished</p>
  <p class="item-description">Build 482 passed all checks.</p>
  <div class="item-actions">
    <button class="btn btn-icon btn-ghost" type="button" aria-label="More actions">...</button>
  </div>
</div>
```

### React

```tsx
import { Button, Item } from "@nnavales/ui/react";

<Item
  icon="A"
  title="Deploy finished"
  description="Build 482 passed all checks."
  actions={<Button variant="ghost" icon aria-label="More actions">...</Button>}
/>
```

### Svelte

```svelte
<script>
  import { Button, Item } from "@nnavales/ui/svelte";
</script>

<Item
  icon="A"
  title="Deploy finished"
  description="Build 482 passed all checks."
>
  {#snippet actions()}
    <Button variant="ghost" icon aria-label="More actions">...</Button>
  {/snippet}
</Item>
```

## API

### Vanilla

This component has no vanilla methods or options. Use the CSS classes, attributes, and variables below.

### React

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `title` (required) | Slot | `ReactNode` | - | Item title. |
| `imageSrc` | Prop | `string` | - | Image URL for the leading media. |
| `imageAlt` | Prop | `string` | `""` | Alt text for imageSrc. |
| `href` | Prop | `string` | - | When set, renders the item as a link. |
| `actions` | Slot | `ReactNode` | - | Trailing actions. |
| `description` | Slot | `ReactNode` | - | Secondary text below the title. |
| `icon` | Slot | `ReactNode` | - | Leading icon. Ignored when `imageSrc` is set. |
| `className` | Prop | `string` | - | Additional CSS classes. |

### Svelte

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `title` (required) | Slot | `Snippet` | - | Item title. |
| `imageSrc` | Prop | `string` | - | Image URL for the leading media. |
| `imageAlt` | Prop | `string` | `""` | Alt text for imageSrc. |
| `href` | Prop | `string` | - | When set, renders the item as a link. |
| `actions` | Slot | `Snippet` | - | Trailing actions. |
| `description` | Slot | `Snippet` | - | Secondary text below the title. |
| `icon` | Slot | `Snippet` | - | Leading icon. Ignored when `imageSrc` is set. |
| `class` | Prop | `string` | - | Additional CSS classes. |

### CSS classes

| Class | Kind | Description |
| --- | --- | --- |
| `.item` | Base | Row item with media, title and actions. |
| `.item-actions` | Part | Actions part of Item. |
| `.item-description` | Part | Description part of Item. |
| `.item-link` | Part | Link variant. |
| `.item-media` | Part | Media part of Item. |
| `.item-media-icon` | Part | Square media box that holds an icon. |
| `.item-media-image` | Part | Media image part of Item. |
| `.item-title` | Part | Title part of Item. |

## Examples

### Vanilla

#### Linked item

```html
<a class="item item-link" href="/projects/alpha">
  <span class="item-media item-media-image"><img src="/covers/alpha.png" alt=""></span>
  <p class="item-title">Alpha</p>
  <p class="item-description">Deployment dashboard</p>
</a>
```

#### Item with media icon

```html
<div class="item">
  <span class="item-media item-media-icon" aria-hidden="true">?</span>
  <p class="item-title">Help center</p>
  <p class="item-description">Guides and answers</p>
</div>
```

### React

#### Linked item

```tsx
import { Item } from "@nnavales/ui/react";

<Item
  href="/projects/alpha"
  imageSrc="/covers/alpha.png"
  title="Alpha"
  description="Deployment dashboard"
/>
```

#### Item with media icon

```tsx
import { Item } from "@nnavales/ui/react";

<Item icon="?" title="Help center" description="Guides and answers" />
```

### Svelte

#### Linked item

```svelte
<script>
  import { Item } from "@nnavales/ui/svelte";
</script>

<Item
  href="/projects/alpha"
  imageSrc="/covers/alpha.png"
  title="Alpha"
  description="Deployment dashboard"
/>
```

#### Item with media icon

```svelte
<script>
  import { Item } from "@nnavales/ui/svelte";
</script>

<Item icon="?" title="Help center" description="Guides and answers" />
```
