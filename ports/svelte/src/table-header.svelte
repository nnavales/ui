<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export interface TableHeaderProps extends Omit<HTMLAttributes, "class"> {
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let { children, class: className, ...rest }: TableHeaderProps = $props();
</script>

<thead class={cx("table-header", className)} {...rest}>{@render children?.()}</thead>
