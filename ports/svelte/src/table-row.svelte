<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export interface TableRowProps extends Omit<HTMLAttributes, "class"> {
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let { children, class: className, ...rest }: TableRowProps = $props();
</script>

<tr class={cx("table-row", className)} {...rest}>{@render children?.()}</tr>
