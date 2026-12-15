<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export interface NavigationMenuItemProps extends Omit<HTMLAttributes, "class"> {
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let { class: className, children, ...rest }: NavigationMenuItemProps = $props();
</script>

<div class={cx("navigation-menu-item", className)} {...rest}>
  {@render children?.()}
</div>
