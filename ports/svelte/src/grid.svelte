<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export interface GridProps extends Omit<HTMLAttributes<HTMLDivElement>, "class"> {
    /** Optional gap. Use any spacing token. */
    gap?: number;
    /** Minimum column width, for example "calc(var(--u) * 80)". */
    minColumnWidth?: string;
    /** Maximum number of columns. */
    maxColumns?: number;
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let { gap, minColumnWidth, maxColumns, class: className, children, ...rest }: GridProps = $props();
</script>

<div
  class={cx("grid", className)}
  style:--grid-min-column-width={minColumnWidth}
  style:--grid-gap={gap !== undefined ? `var(--spacing-${gap})` : undefined}
  style:--grid-max-columns={maxColumns !== undefined ? String(maxColumns) : undefined}
  {...rest}
>
  {@render children?.()}
</div>
