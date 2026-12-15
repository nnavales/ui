<script lang="ts" module>
  import type { HTMLButtonAttributes } from "svelte/elements";

  export interface PaginationPreviousProps extends Omit<HTMLButtonAttributes, "class" | "type"> {
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let { "aria-label": ariaLabel = "Previous", class: className, children, ...rest }: PaginationPreviousProps = $props();
</script>

<button type="button" class={cx("pagination-previous", className)} aria-label={ariaLabel} {...rest}>
  {@render children?.()}
</button>
