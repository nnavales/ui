<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export interface CenterProps extends Omit<HTMLAttributes<HTMLDivElement>, "class"> {
    /** Centers in the viewport (min-height 100dvh). */
    screen?: boolean;
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let { screen = false, class: className, children, ...rest }: CenterProps = $props();
</script>

<div class={cx("center", screen && "center-screen", className)} {...rest}>
  {@render children?.()}
</div>
