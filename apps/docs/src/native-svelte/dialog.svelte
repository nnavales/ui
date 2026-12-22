<script lang="ts">
  import { Button, Dialog } from "@nnavales/ui/svelte";

  let open = $state(false);
</script>

<Button onclick={() => (open = true)}>Open dialog</Button>
<Dialog {open} onOpenChange={(detail) => (open = detail.open)} title="Dialog title">
  Dialog content
</Dialog>
