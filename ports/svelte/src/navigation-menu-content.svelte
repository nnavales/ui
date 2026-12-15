<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export interface NavigationMenuContentProps extends Omit<HTMLAttributes, "class"> {
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let { class: className, children, ...rest }: NavigationMenuContentProps = $props();
</script>

<div class={cx("navigation-menu-content", className)} {...rest}>
  {@render children?.()}
</div>
