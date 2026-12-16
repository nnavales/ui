<script lang="ts">
  import { Select } from "ui-library/svelte";
</script>

<Select
  items={[
    { value: "apple", label: "Apple" },
    { value: "banana", label: "Banana" },
    { value: "cherry", label: "Cherry" },
  ]}
  placeholder="Select a fruit"
/>
