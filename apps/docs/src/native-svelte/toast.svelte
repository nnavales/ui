<script lang="ts">
  import { Button, Toast } from "@nnavales/ui/svelte";
</script>

<Button onclick={() => Toast.show({ title: "Saved" })}>Show toast</Button>
