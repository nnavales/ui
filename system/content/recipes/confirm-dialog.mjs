export default {
  slug: "confirm-dialog",
  title: `Confirm dialog`,
  summary: `Ask for confirmation before a destructive action with Dialog and Button.`,
  description: `This recipe shows a delete action. The page opens a destructive Dialog, waits for explicit confirmation, then reports the result with Toast.`,
  components: [
    `Dialog`,
    `Button`,
    `Toast`,
  ],
  code: {
    vanilla: `<button class="btn btn-destructive modal-open" type="button" data-modal-target="delete-dialog">Delete project</button>
<div class="dialog dialog-destructive modal" id="delete-dialog" role="dialog" aria-modal="true" aria-labelledby="delete-title" hidden>
  <div class="dialog-header">
    <span class="dialog-icon" aria-hidden="true">!</span>
    <h2 class="dialog-title" id="delete-title">Delete project</h2>
    <p class="dialog-description">This action cannot be undone.</p>
  </div>
  <div class="dialog-content"><p>All deployments and logs will be removed.</p></div>
  <div class="dialog-footer">
    <button class="btn modal-close" type="button">Cancel</button>
    <button class="btn btn-destructive" id="confirm-delete" type="button">Delete project</button>
  </div>
</div>
<script type="module">
  import { Modal, Toast } from "@nnavales/ui";
  Modal.init(document);

  document.getElementById("confirm-delete").addEventListener("click", () => {
    Modal.close(document.getElementById("delete-dialog"));
    Toast.show({ type: "success", title: "Project deleted" });
  });
</script>`,
    react: `import { useState } from "react";
import { Button, Dialog, Toast } from "@nnavales/ui/react";

export function DeleteProject() {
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
        footer={
          <>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button
              variant="destructive"
              onClick={() => {
                setOpen(false);
                Toast.show({ type: "success", title: "Project deleted" });
              }}
            >
              Delete project
            </Button>
          </>
        }
      >
        <p>All deployments and logs will be removed.</p>
      </Dialog>
    </>
  );
}`,
    svelte: `<script lang="ts">
  import { Button, Dialog, Toast } from "@nnavales/ui/svelte";
  let open = $state(false);

  function confirmDelete() {
    open = false;
    Toast.show({ type: "success", title: "Project deleted" });
  }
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
    <Button onclick={() => (open = false)}>Cancel</Button>
    <Button variant="destructive" onclick={confirmDelete}>Delete project</Button>
  {/snippet}
</Dialog>`,
  },
  notes: [
    `Use the destructive variant for the trigger and the confirm button.`,
    `Name the consequence in the description and in the confirm button.`,
    `Keep the cancel action first in the footer.`,
    `Close the dialog before showing the result toast.`,
    `The modal blocks background interaction until the user chooses an action.`,
  ],
};
