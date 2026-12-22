export default {
  slug: "dialog",
  when: [
    `Use Dialog to confirm an action, show a short form, or present focused content.`,
    `Use the destructive variant for irreversible actions.`,
  ],
  avoid: [
    `Do not use Dialog for long multi-step flows. Use Sheet or a separate page instead.`,
    `Do not use Dialog for passive notifications. Use Toast or Callout instead.`,
  ],
  minimal: {
    vanilla: `<div class="dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-title">
  <div class="dialog-header">
    <h2 class="dialog-title" id="dialog-title">Rename project</h2>
    <p class="dialog-description">Use a short name for the project.</p>
  </div>
  <div class="dialog-content"><p>Project name: Alpha</p></div>
  <div class="dialog-footer">
    <button class="btn modal-close" type="button">Cancel</button>
    <button class="btn btn-action modal-close" type="button">Save</button>
  </div>
</div>
<script type="module">
  import { Modal } from "@nnavales/ui";
  Modal.init(document);
</script>`,
    react: `import { useState } from "react";
import { Button, Dialog } from "@nnavales/ui/react";

export function RenameDialog() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Rename</Button>
      <Dialog
        open={open}
        onOpenChange={(detail) => setOpen(detail.open)}
        title="Rename project"
        description="Use a short name for the project."
        footer={<Button variant="action" onClick={() => setOpen(false)}>Save</Button>}
      >
        <p>Project name: Alpha</p>
      </Dialog>
    </>
  );
}`,
    svelte: `<script>
  import { Button, Dialog } from "@nnavales/ui/svelte";
  let open = $state(false);
</script>

<Button onclick={() => (open = true)}>Rename</Button>
<Dialog
  {open}
  onOpenChange={(detail) => (open = detail.open)}
  title="Rename project"
  description="Use a short name for the project."
>
  <p>Project name: Alpha</p>
  {#snippet footer()}
    <Button variant="action" onclick={() => (open = false)}>Save</Button>
  {/snippet}
</Dialog>`,
  },
  examples: {
    vanilla: [
      [`Destructive dialog`, `<div class="dialog dialog-destructive" role="dialog" aria-modal="true" aria-labelledby="delete-title">
  <div class="dialog-header">
    <span class="dialog-icon" aria-hidden="true">!</span>
    <h2 class="dialog-title" id="delete-title">Delete project</h2>
    <p class="dialog-description">This action cannot be undone.</p>
  </div>
  <div class="dialog-content"><p>All deployments and logs will be removed.</p></div>
  <div class="dialog-footer">
    <button class="btn modal-close" type="button">Cancel</button>
    <button class="btn btn-destructive modal-close" type="button">Delete project</button>
  </div>
</div>
<script type="module">
  import { Modal } from "@nnavales/ui";
  Modal.init(document);
</script>`],
      [`Centered dialog`, `<div class="dialog dialog-centered" role="dialog" aria-modal="true" aria-labelledby="invite-title">
  <div class="dialog-header">
    <h2 class="dialog-title" id="invite-title">Invite teammate</h2>
  </div>
  <div class="dialog-content"><p>Send an invite link to a teammate.</p></div>
  <div class="dialog-footer">
    <button class="btn modal-close" type="button">Close</button>
  </div>
</div>
<script type="module">
  import { Modal } from "@nnavales/ui";
  Modal.init(document);
</script>`],
    ],
    react: [
      [`Destructive dialog`, `import { useState } from "react";
import { Button, Dialog } from "@nnavales/ui/react";

export function DeleteDialog() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="destructive" onClick={() => setOpen(true)}>Delete project</Button>
      <Dialog
        open={open}
        onOpenChange={(detail) => setOpen(detail.open)}
        destructive
        title="Delete project"
        description="This action cannot be undone."
        icon="!"
        footer={<Button variant="destructive" onClick={() => setOpen(false)}>Delete project</Button>}
      >
        <p>All deployments and logs will be removed.</p>
      </Dialog>
    </>
  );
}`],
      [`Centered dialog`, `import { useState } from "react";
import { Button, Dialog } from "@nnavales/ui/react";

export function InviteDialog() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Invite</Button>
      <Dialog open={open} onOpenChange={(detail) => setOpen(detail.open)} centered title="Invite teammate">
        <p>Send an invite link to a teammate.</p>
      </Dialog>
    </>
  );
}`],
    ],
    svelte: [
      [`Destructive dialog`, `<script>
  import { Button, Dialog } from "@nnavales/ui/svelte";
  let open = $state(false);
</script>

<Button variant="destructive" onclick={() => (open = true)}>Delete project</Button>
<Dialog
  {open}
  onOpenChange={(detail) => (open = detail.open)}
  destructive
  title="Delete project"
  description="This action cannot be undone."
>
  <p>All deployments and logs will be removed.</p>
  {#snippet icon()}!{/snippet}
  {#snippet footer()}
    <Button variant="destructive" onclick={() => (open = false)}>Delete project</Button>
  {/snippet}
</Dialog>`],
      [`Centered dialog`, `<script>
  import { Button, Dialog } from "@nnavales/ui/svelte";
  let open = $state(false);
</script>

<Button onclick={() => (open = true)}>Invite</Button>
<Dialog {open} onOpenChange={(detail) => (open = detail.open)} centered title="Invite teammate">
  <p>Send an invite link to a teammate.</p>
</Dialog>`],
    ],
  },
};
