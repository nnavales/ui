<script lang="ts" module>
  import type { HTMLOlAttributes } from "svelte/elements";

  export interface PaginationContentProps extends Omit<HTMLOlAttributes, "class"> {
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let { children, class: className, ...rest }: PaginationContentProps = $props();
</script>

<ol class={cx("pagination-content", className)} {...rest}>{@render children?.()}</ol>
