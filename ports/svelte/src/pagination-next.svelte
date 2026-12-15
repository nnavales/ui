<script lang="ts" module>
  import type { HTMLButtonAttributes } from "svelte/elements";

  export interface PaginationNextProps extends Omit<HTMLButtonAttributes, "class" | "type"> {
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let { "aria-label": ariaLabel = "Next", class: className, children, ...rest }: PaginationNextProps = $props();
</script>

<button type="button" class={cx("pagination-next", className)} aria-label={ariaLabel} {...rest}>
  {@render children?.()}
</button>
