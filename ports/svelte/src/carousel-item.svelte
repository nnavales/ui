<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export interface CarouselItemProps extends Omit<HTMLAttributes, "class"> {
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let { class: className, children, ...rest }: CarouselItemProps = $props();
</script>

<div class={cx("carousel-item", className)} {...rest}>
  {@render children?.()}
</div>
