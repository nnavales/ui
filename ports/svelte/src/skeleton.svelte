<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export interface SkeletonProps extends Omit<HTMLAttributes, "class"> {
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let { class: className, ...rest }: SkeletonProps = $props();
</script>

<span class={cx("skeleton", className)} {...rest}></span>
