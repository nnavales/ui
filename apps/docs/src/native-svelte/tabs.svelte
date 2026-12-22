<script lang="ts">
  import { Tabs } from "@nnavales/ui/svelte";
</script>

{#snippet first()}First panel{/snippet}
{#snippet second()}Second panel{/snippet}

<Tabs
  items={[
    { value: "alpha", label: "Alpha", content: first },
    { value: "beta", label: "Beta", content: second },
  ]}
/>
