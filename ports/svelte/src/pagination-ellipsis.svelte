<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export interface PaginationEllipsisProps extends Omit<HTMLAttributes, "class"> {
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let { class: className, children, ...rest }: PaginationEllipsisProps = $props();
</script>

<span class={cx("pagination-ellipsis", className)} aria-hidden="true" {...rest}>
  {#if children}{@render children()}{:else}…{/if}
</span>
