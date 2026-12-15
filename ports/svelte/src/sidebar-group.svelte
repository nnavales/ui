<script lang="ts" module>
  import type { Snippet } from "svelte";

  export interface SidebarGroupProps {
    label: Snippet | string;
    defaultExpanded?: boolean;
  }
</script>

<script lang="ts">
  let {
    label,
    defaultExpanded = false,
    children,
  }: SidebarGroupProps = $props();
</script>

<div class="sidebar-group">
  <button type="button" class="sidebar-group-label" aria-expanded={defaultExpanded}>
    <span class="sidebar-group-label-text">
      {#if typeof label === "string"}{label}{:else}{@render label()}{/if}
    </span>
  </button>
  <div class="sidebar-group-content">{@render children?.()}</div>
</div>
