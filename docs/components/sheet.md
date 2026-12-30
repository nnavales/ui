# Sheet

Edge sheet built on the modal engine. The close button is created by the engine, so it is never rendered here. The host stays mounted and visibility is engine-owned.

## When to use

- Use Sheet for a side panel with filters, details, or a short form.
- Use it when content should stay in context while the main view remains visible.

## When not to use

- Do not use Sheet for a blocking confirmation. Use Dialog instead.
- Do not place multi-level navigation inside a Sheet.

## Minimal usage

### Vanilla

```html
<button class="btn modal-open" type="button" data-modal-target="filters-sheet">Filters</button>
<aside class="sheet sheet-right modal" id="filters-sheet" role="dialog" aria-modal="true" aria-labelledby="filters-title">
  <div class="sheet-header">
    <h2 class="sheet-title" id="filters-title">Filters</h2>
    <p class="sheet-description">Refine the results.</p>
  </div>
  <div class="sheet-content"><p>Sheet content.</p></div>
  <div class="sheet-footer">
    <button class="btn modal-close" type="button">Cancel</button>
    <button class="btn btn-action modal-close" type="button">Apply</button>
  </div>
</aside>
<script type="module">
  import { Modal } from "@nnavales/ui";
  Modal.init(document);
</script>
```

### React

```tsx
import { useState } from "react";
import { Button, Sheet } from "@nnavales/ui/react";

export function FiltersSheet() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Filters</Button>
      <Sheet
        open={open}
        onOpenChange={(detail) => setOpen(detail.open)}
        title="Filters"
        description="Refine the results."
        footer={<Button variant="action" onClick={() => setOpen(false)}>Apply</Button>}
      >
        <p>Sheet content.</p>
      </Sheet>
    </>
  );
}
```

### Svelte

```svelte
<script>
  import { Button, Sheet } from "@nnavales/ui/svelte";
  let open = $state(false);
</script>

<Button onclick={() => (open = true)}>Filters</Button>
<Sheet
  {open}
  onOpenChange={(detail) => (open = detail.open)}
  title="Filters"
  description="Refine the results."
>
  <p>Sheet content.</p>
  {#snippet footer()}
    <Button variant="action" onclick={() => (open = false)}>Apply</Button>
  {/snippet}
</Sheet>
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

#### Props and events

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `open` | Prop | `boolean` | - | Controlled open state. |
| `defaultOpen` | Prop | `boolean` | `false` | The defaultOpen value. |
| `onOpenChange` | Event | `(detail: ModalChangeDetail) => void` | - | Fires when visibility changes. |
| `side` | Prop | `SheetSide` | `"right"` | The side value. Values: right, left, top, bottom. |
| `floating` | Prop | `boolean` | `false` | The floating value. |
| `modal` | Prop | `boolean` | `true` | When false, no overlay or scroll lock. Defaults to true. |
| `description` | Slot | `ReactNode` | - | Supporting text below the title. |
| `footer` | Slot | `ReactNode` | - | Footer actions. |
| `title` | Slot | `ReactNode` | - | Sheet title. |
| `children` | Slot | `ReactNode` | - | Sheet body content. |
| `className` | Prop | `string` | - | Additional CSS classes. |

### Svelte

#### Props and events

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `open` | Prop | `boolean` | - | Controlled open state. |
| `defaultOpen` | Prop | `boolean` | `false` | The defaultOpen value. |
| `onOpenChange` | Event | `(detail: ModalChangeDetail) => void` | - | Fires when visibility changes. |
| `side` | Prop | `SheetSide` | `"right"` | The side value. Values: right, left, top, bottom. |
| `floating` | Prop | `boolean` | `false` | The floating value. |
| `modal` | Prop | `boolean` | `true` | When false, no overlay or scroll lock. Defaults to true. |
| `description` | Slot | `Snippet` | - | Supporting text below the title. |
| `footer` | Slot | `Snippet` | - | Footer actions. |
| `title` | Slot | `Snippet` | - | Sheet title. |
| `children` | Slot | `Snippet` | - | Sheet body content. |
| `class` | Prop | `string` | - | Additional CSS classes. |

### CSS classes

| Class | Kind | Description |
| --- | --- | --- |
| `.sheet` | Base | Edge sheet built on the modal engine. |
| `.sheet-bottom` | Part | Bottom part of Sheet. |
| `.sheet-content` | Part | Content part of Sheet. |
| `.sheet-description` | Part | Description part of Sheet. |
| `.sheet-floating` | Part | Floating part of Sheet. |
| `.sheet-footer` | Part | Footer part of Sheet. |
| `.sheet-header` | Part | Header part of Sheet. |
| `.sheet-left` | Part | Left part of Sheet. |
| `.sheet-right` | Part | Right part of Sheet. |
| `.sheet-title` | Part | Title part of Sheet. |
| `.sheet-top` | Part | Top part of Sheet. |

## Examples

### Vanilla

#### Left sheet

```html
<button class="btn modal-open" type="button" data-modal-target="nav-sheet">Open</button>
<aside class="sheet sheet-left modal" id="nav-sheet" role="dialog" aria-modal="true" aria-labelledby="nav-title">
  <div class="sheet-header">
    <h2 class="sheet-title" id="nav-title">Workspace</h2>
  </div>
  <div class="sheet-content"><p>Panel content.</p></div>
</aside>
<script type="module">
  import { Modal } from "@nnavales/ui";
  Modal.init(document);
</script>
```

#### Floating sheet

```html
<button class="btn modal-open" type="button" data-modal-target="detail-sheet">Open</button>
<aside class="sheet sheet-right sheet-floating modal" id="detail-sheet" role="dialog" aria-modal="true" aria-labelledby="detail-title">
  <div class="sheet-header">
    <h2 class="sheet-title" id="detail-title">Details</h2>
  </div>
  <div class="sheet-content"><p>Floating panel content.</p></div>
</aside>
<script type="module">
  import { Modal } from "@nnavales/ui";
  Modal.init(document);
</script>
```

### React

#### Left sheet

```tsx
import { useState } from "react";
import { Button, Sheet } from "@nnavales/ui/react";

export function NavSheet() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open</Button>
      <Sheet side="left" open={open} onOpenChange={(detail) => setOpen(detail.open)} title="Workspace">
        <p>Panel content.</p>
      </Sheet>
    </>
  );
}
```

#### Floating sheet

```tsx
import { useState } from "react";
import { Button, Sheet } from "@nnavales/ui/react";

export function DetailSheet() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open</Button>
      <Sheet floating open={open} onOpenChange={(detail) => setOpen(detail.open)} title="Details">
        <p>Floating panel content.</p>
      </Sheet>
    </>
  );
}
```

### Svelte

#### Left sheet

```svelte
<script>
  import { Button, Sheet } from "@nnavales/ui/svelte";
  let open = $state(false);
</script>

<Button onclick={() => (open = true)}>Open</Button>
<Sheet side="left" {open} onOpenChange={(detail) => (open = detail.open)} title="Workspace">
  <p>Panel content.</p>
</Sheet>
```

#### Floating sheet

```svelte
<script>
  import { Button, Sheet } from "@nnavales/ui/svelte";
  let open = $state(false);
</script>

<Button onclick={() => (open = true)}>Open</Button>
<Sheet floating {open} onOpenChange={(detail) => (open = detail.open)} title="Details">
  <p>Floating panel content.</p>
</Sheet>
```
