# Empty

CSS-only empty state block.

## When to use

- Use Empty when a list, table, or panel has no items to show.
- Use it to explain the empty state and offer the next action.

## When not to use

- Do not use Empty for loading states. Use Skeleton or Spinner instead.
- Do not use Empty for error states unless the message tells the user what to do next.

## Minimal usage

### Vanilla

```html
<div class="empty">
  <h3 class="empty-title">No results</h3>
  <p class="empty-description">Try a different search term.</p>
</div>
```

### React

```tsx
import { Empty } from "@nnavales/ui/react";

<Empty title="No results" description="Try a different search term." />
```

### Svelte

```svelte
<script>
  import { Empty } from "@nnavales/ui/svelte";
</script>

<Empty title="No results" description="Try a different search term." />
```

## API

### Vanilla

This component has no vanilla methods or options. Use the CSS classes, attributes, and variables below.

### React

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `title` (required) | Slot | `ReactNode` | - | Empty state title. |
| `description` | Slot | `ReactNode` | - | Supporting text below the title. |
| `icon` | Slot | `ReactNode` | - | Icon shown above the title. |
| `children` | Slot | `ReactNode` | - | Actions rendered below the description. |
| `className` | Prop | `string` | - | Additional CSS classes. |

### Svelte

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `title` (required) | Slot | `Snippet` | - | Empty state title. |
| `description` | Slot | `Snippet` | - | Supporting text below the title. |
| `icon` | Slot | `Snippet` | - | Icon shown above the title. |
| `children` | Slot | `Snippet` | - | Actions rendered below the description. |
| `class` | Prop | `string` | - | Additional CSS classes. |

### CSS classes

| Class | Kind | Description |
| --- | --- | --- |
| `.empty` | Base | CSS-only empty state block. |
| `.empty-actions` | Part | Actions part of Empty. |
| `.empty-description` | Part | Description part of Empty. |
| `.empty-icon` | Part | Icon element. |
| `.empty-title` | Part | Title part of Empty. |

## Examples

### Vanilla

#### With action

```html
<div class="empty">
  <h3 class="empty-title">No projects yet</h3>
  <p class="empty-description">Create a project to start tracking work.</p>
  <div class="empty-actions">
    <button class="btn btn-action" type="button">New project</button>
  </div>
</div>
```

#### With icon

```html
<div class="empty">
  <span class="empty-icon" aria-hidden="true">?</span>
  <h3 class="empty-title">No matches</h3>
  <p class="empty-description">Clear the filters and try again.</p>
</div>
```

### React

#### With action

```tsx
import { Button, Empty } from "@nnavales/ui/react";

<Empty title="No projects yet" description="Create a project to start tracking work.">
  <Button variant="action">New project</Button>
</Empty>
```

#### With icon

```tsx
import { Empty } from "@nnavales/ui/react";

<Empty title="No matches" description="Clear the filters and try again." icon="?">
  <Empty> </Empty>
</Empty>
```

### Svelte

#### With action

```svelte
<script>
  import { Button, Empty } from "@nnavales/ui/svelte";
</script>

<Empty title="No projects yet" description="Create a project to start tracking work.">
  <Button variant="action">New project</Button>
</Empty>
```

#### With icon

```svelte
<script>
  import { Empty } from "@nnavales/ui/svelte";
</script>

<Empty>
  {#snippet icon()}<span aria-hidden="true">?</span>{/snippet}
  {#snippet title()}No matches{/snippet}
  {#snippet description()}Clear the filters and try again.{/snippet}
</Empty>
```
