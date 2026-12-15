<script lang="ts" module>
  import type { HTMLButtonAttributes } from "svelte/elements";

  export interface DataTableSortButtonProps
    extends Omit<HTMLButtonAttributes, "class" | "type"> {
    /** Renders the sort glyph after the label. Defaults to true. */
    icon?: boolean;
    class?: string;
  }
</script>

<script lang="ts">
  import Glyph from "./glyph.svelte";
  import { cx } from "./internal.js";

  let {
    icon = true,
    class: className,
    children,
    ...rest
  }: DataTableSortButtonProps = $props();
</script>

<button type="button" class={cx("data-table-sort", className)} {...rest}>
  {@render children?.()}
  {#if icon}
    <Glyph name="sort" className="data-table-sort-icon" />
  {/if}
</button>
