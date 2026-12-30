# Modal

Modal dialog primitive. The host stays mounted and the engine toggles its visibility, so never gate it with conditional rendering. Buttons inside with modal-close` close it without an `onClick`. The host carries no panel styling of its own: give the inner content the fixed panel treatment or use `Dialog` for the styled variant.

## When to use

- Use Modal to build a custom overlay, such as a command palette or a complex form.
- Use it when you need the modal behavior but not the Dialog or Sheet design.

## When not to use

- Do not use Modal when Dialog or Sheet fits. Prefer the styled variants.
- Do not conditionally render Modal. Keep the host mounted and control visibility.

## Minimal usage

### Vanilla

```html
<button class="btn modal-open" type="button" data-modal-target="example-modal">Open modal</button>
<div class="modal" id="example-modal" role="dialog" aria-modal="true" aria-label="Example modal" hidden>
  <div class="card">
    <div class="card-header"><h2 class="card-title">Example modal</h2></div>
    <div class="card-content"><p>Modal content.</p></div>
    <div class="card-footer"><button class="btn modal-close" type="button">Close</button></div>
  </div>
</div>
<script type="module">
  import { Modal } from "@nnavales/ui";
  Modal.init(document);
</script>
```

### React

```tsx
import { useState } from "react";
import { Button, Modal } from "@nnavales/ui/react";

export function ExampleModal() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open modal</Button>
      <Modal label="Example modal" open={open} onOpenChange={(detail) => setOpen(detail.open)}>
        <div className="card">
          <div className="card-content"><p>Modal content.</p></div>
          <div className="card-footer"><Button>Close</Button></div>
        </div>
      </Modal>
    </>
  );
}
```

### Svelte

```svelte
<script>
  import { Button, Modal } from "@nnavales/ui/svelte";
  let open = $state(false);
</script>

<Button onclick={() => (open = true)}>Open modal</Button>
<Modal label="Example modal" {open} onOpenChange={(detail) => (open = detail.open)}>
  <div class="card">
    <div class="card-content"><p>Modal content.</p></div>
    <div class="card-footer"><Button>Close</Button></div>
  </div>
</Modal>
```

## API

### Vanilla

#### Methods

| Method | Signature | Description |
| --- | --- | --- |
| `init` | `(root?: ParentNode) => ComponentController[]` | Initializes component instances inside a root. |
| `of` | `(element: Element \| null \| undefined) => ComponentController \| undefined` | Returns the controller attached to an element. |
| `destroy` | `(root?: ParentNode) => void` | Destroys component instances inside a root. |
| `open` | `(host: HTMLElement \| null \| undefined, trigger?: HTMLElement \| null) => void` | Opens the component. |
| `close` | `(host: HTMLElement \| null \| undefined) => void` | Closes the component. |
| `create` | `(options?: ModalOptions) => HTMLElement` | Creates a detached element from options. |
| `mount` | `(container: HTMLElement \| null, options?: ModalOptions) => ModalController \| null` | Mounts a component into a container. |

#### Events

| Event | Description |
| --- | --- |
| `modalchange` | Custom event dispatched from the component element. |

### React

#### Props and events

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `label` | Prop | `string` | - | Accessible name when no visible title is rendered inside. |
| `open` | Prop | `boolean` | - | Controlled visibility. The engine toggles hidden; keep the host mounted. |
| `defaultOpen` | Prop | `boolean` | `false` | The defaultOpen value. |
| `onOpenChange` | Event | `(detail: ModalChangeDetail) => void` | - | Fires when visibility changes. |
| `children` | Slot | `ReactNode` | - | Modal content. |
| `className` | Prop | `string` | - | Additional CSS classes. |

### Svelte

#### Props and events

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `label` | Prop | `string` | - | Accessible name when no visible title is rendered inside. |
| `open` | Prop | `boolean` | - | Controlled visibility. The engine toggles hidden; keep the host mounted. |
| `defaultOpen` | Prop | `boolean` | `false` | The defaultOpen value. |
| `onOpenChange` | Event | `(detail: ModalChangeDetail) => void` | - | Fires when visibility changes. |
| `children` | Slot | `Snippet` | - | Modal content. |
| `class` | Prop | `string` | - | Additional CSS classes. |

### CSS classes

| Class | Kind | Description |
| --- | --- | --- |
| `.modal` | Base | Modal dialog primitive. |
| `.modal-close` | Part | Close part of Modal. |
| `.modal-open` | State | Open state. |

## Examples

### Vanilla

#### Modal with close button

```html
<button class="btn modal-open" type="button" data-modal-target="confirm-modal">Open</button>
<div class="modal" id="confirm-modal" role="dialog" aria-modal="true" aria-label="Confirm" hidden>
  <div class="stack">
    <h2>Confirm action</h2>
    <p>This change applies to all team members.</p>
    <div class="cluster">
      <button class="btn modal-close" type="button">Cancel</button>
      <button class="btn btn-action modal-close" type="button">Confirm</button>
    </div>
  </div>
</div>
<script type="module">
  import { Modal } from "@nnavales/ui";
  Modal.init(document);
</script>
```

#### Open from script

```html
<button class="btn" id="open-modal" type="button">Open</button>
<div class="modal" id="script-modal" role="dialog" aria-modal="true" aria-label="Details" hidden>
  <div class="card"><div class="card-content"><p>Opened from a controller.</p></div></div>
</div>
<script type="module">
  import { Modal } from "@nnavales/ui";
  Modal.init(document);
  const trigger = document.getElementById("open-modal");
  const host = document.getElementById("script-modal");
  trigger.addEventListener("click", () => Modal.open(host, trigger));
</script>
```

### React

#### Close on button

```tsx
import { useState } from "react";
import { Button, Modal } from "@nnavales/ui/react";

export function ConfirmModal() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open</Button>
      <Modal label="Confirm" open={open} onOpenChange={(detail) => setOpen(detail.open)}>
        <div className="stack">
          <h2>Confirm action</h2>
          <p>This change applies to all team members.</p>
          <div className="cluster">
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button variant="action" onClick={() => setOpen(false)}>Confirm</Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
```

#### Form inside modal

```tsx
import { useState } from "react";
import { Button, Input, Label, Modal } from "@nnavales/ui/react";

export function SettingsModal() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Settings</Button>
      <Modal label="Workspace settings" open={open} onOpenChange={(detail) => setOpen(detail.open)}>
        <div className="stack">
          <Label htmlFor="workspace-name">Workspace name</Label>
          <Input id="workspace-name" defaultValue="Acme" />
          <Button onClick={() => setOpen(false)}>Save</Button>
        </div>
      </Modal>
    </>
  );
}
```

### Svelte

#### Close on button

```svelte
<script>
  import { Button, Modal } from "@nnavales/ui/svelte";
  let open = $state(false);
</script>

<Button onclick={() => (open = true)}>Open</Button>
<Modal label="Confirm" {open} onOpenChange={(detail) => (open = detail.open)}>
  <div class="stack">
    <h2>Confirm action</h2>
    <p>This change applies to all team members.</p>
    <div class="cluster">
      <Button onclick={() => (open = false)}>Cancel</Button>
      <Button variant="action" onclick={() => (open = false)}>Confirm</Button>
    </div>
  </div>
</Modal>
```

#### Form inside modal

```svelte
<script>
  import { Button, Input, Label, Modal } from "@nnavales/ui/svelte";
  let open = $state(false);
</script>

<Button onclick={() => (open = true)}>Settings</Button>
<Modal label="Workspace settings" {open} onOpenChange={(detail) => (open = detail.open)}>
  <div class="stack">
    <Label htmlFor="workspace-name">Workspace name</Label>
    <Input id="workspace-name" defaultValue="Acme" />
    <Button onclick={() => (open = false)}>Save</Button>
  </div>
</Modal>
```
