<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export interface GridProps extends Omit<HTMLAttributes<HTMLDivElement>, "class"> {
    /** Minimum track size for --grid-min, for example "calc(var(--u) * 80)". */
    min?: string;
    /** Spacing token step, applied as gap: var(--spacing-{gap}). */
    gap?: number;
    /** Cards variant: responsive grid capped at four columns. */
    cards?: boolean;
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let { min, gap, cards = false, class: className, children, ...rest }: GridProps = $props();
</script>

<div
  class={cx(cards ? "grid-cards" : "grid", className)}
  style:--grid-min={min}
  style:gap={gap !== undefined ? `var(--spacing-${gap})` : undefined}
  {...rest}
>
  {@render children?.()}
</div>
