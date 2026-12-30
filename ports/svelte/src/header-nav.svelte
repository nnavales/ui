<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export interface HeaderNavProps extends Omit<HTMLAttributes, "class"> {
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let {
    "aria-label": ariaLabel = "Primary",
    class: className,
    children,
    ...rest
  }: HeaderNavProps = $props();
</script>

<nav class={cx("header-nav", className)} aria-label={ariaLabel} {...rest}>
  {@render children?.()}
</nav>
