<script lang="ts" module>
  import type { HTMLTdAttributes } from "svelte/elements";

  export interface TableCellProps extends Omit<HTMLTdAttributes, "class"> {
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let { children, class: className, ...rest }: TableCellProps = $props();
</script>

<td class={cx("table-cell", className)} {...rest}>{@render children?.()}</td>
