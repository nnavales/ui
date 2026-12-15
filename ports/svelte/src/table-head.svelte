<script lang="ts" module>
  import type { HTMLThAttributes } from "svelte/elements";

  export interface TableHeadProps extends Omit<HTMLThAttributes, "class" | "scope"> {
    scope?: "col" | "row" | "colgroup" | "rowgroup";
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let { scope = "col", class: className, children, ...rest }: TableHeadProps = $props();
</script>

<th {scope} class={cx("table-head", className)} {...rest}>
  {@render children?.()}
</th>
