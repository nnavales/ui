<script lang="ts" module>
  import type { HTMLButtonAttributes } from "svelte/elements";

  export interface DropdownMenuItemProps extends Omit<HTMLButtonAttributes, "class" | "type"> {
    destructive?: boolean;
    value?: string;
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let { destructive = false, value, class: className, children, ...rest }: DropdownMenuItemProps = $props();
</script>

<button type="button" class={cx("dropdown-menu-item", destructive && "dropdown-menu-item-destructive", className)} data-value={value} {...rest}>
  {@render children?.()}
</button>
