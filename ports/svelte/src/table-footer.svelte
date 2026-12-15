<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export interface TableFooterProps extends Omit<HTMLAttributes, "class"> {
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let { children, class: className, ...rest }: TableFooterProps = $props();
</script>

<tfoot class={cx("table-footer", className)} {...rest}>{@render children?.()}</tfoot>
