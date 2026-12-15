<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export interface SpinnerProps extends Omit<HTMLAttributes, "class"> {
    size?: "sm" | "md" | "lg";
    /** Paints the ring with `currentColor`, so set the color through `style`. */
    custom?: boolean;
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let { size = "md", custom = false, class: className, ...rest }: SpinnerProps = $props();
</script>

<span class={cx("spinner", size !== "md" && `spinner-${size}`, custom && "spinner-custom", className)} role="status" {...rest}></span>
