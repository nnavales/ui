<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export interface ContainerProps extends Omit<HTMLAttributes<HTMLDivElement>, "class"> {
    /** Max width via --width, for example "calc(var(--u) * 80)" or "100%". */
    width?: string;
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let { width, class: className, children, ...rest }: ContainerProps = $props();
</script>

<div class={cx("container", className)} style:--width={width} {...rest}>
  {@render children?.()}
</div>
