<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export interface ContainerProps extends Omit<HTMLAttributes<HTMLDivElement>, "class"> {
    /** Maximum width, for example "calc(var(--u) * 80)". */
    maxWidth?: string;
    /** Maximum height, for example "calc(var(--u) * 120)". */
    maxHeight?: string;
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let { maxWidth, maxHeight, class: className, children, ...rest }: ContainerProps = $props();
</script>

<div
  class={cx("container", className)}
  style:--container-max-width={maxWidth}
  style:--container-max-height={maxHeight}
  {...rest}
>
  {@render children?.()}
</div>
