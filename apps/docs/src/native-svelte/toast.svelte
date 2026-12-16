<script lang="ts">
  import { Button, Toast } from "ui-library/svelte";
</script>

<Button onclick={() => Toast.show({ title: "Saved" })}>Show toast</Button>
