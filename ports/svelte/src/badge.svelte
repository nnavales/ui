<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export interface BadgeProps extends Omit<HTMLAttributes, "class"> {
    /** Renders with `currentColor`, so set the color through `style`. */
    custom?: boolean;
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let { custom = false, children, class: className, ...rest }: BadgeProps = $props();
</script>

<span class={cx("badge", custom && "badge-custom", className)} {...rest}>{@render children?.()}</span>
