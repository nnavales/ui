<script lang="ts" module>
  import type { HTMLButtonAttributes } from "svelte/elements";

  export interface ContextMenuItemProps extends Omit<HTMLButtonAttributes, "class" | "type"> {
    destructive?: boolean;
    value?: string;
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let { destructive = false, value, class: className, children, ...rest }: ContextMenuItemProps = $props();
</script>

<button type="button" class={cx("context-menu-item", destructive && "context-menu-item-destructive", className)} data-value={value} {...rest}>
  {@render children?.()}
</button>
