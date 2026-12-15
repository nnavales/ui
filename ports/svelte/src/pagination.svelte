<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export interface PaginationProps extends Omit<HTMLAttributes, "class"> {
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let { "aria-label": ariaLabel = "Pagination", children, class: className, ...rest }: PaginationProps = $props();
</script>

<nav class={cx("pagination", className)} aria-label={ariaLabel} {...rest}>{@render children?.()}</nav>
