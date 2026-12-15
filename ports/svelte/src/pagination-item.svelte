<script lang="ts" module>
  import type { HTMLLiAttributes } from "svelte/elements";

  export interface PaginationItemProps extends Omit<HTMLLiAttributes, "class"> {
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let { children, class: className, ...rest }: PaginationItemProps = $props();
</script>

<li class={cx("pagination-item", className)} {...rest}>{@render children?.()}</li>
