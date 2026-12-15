<script lang="ts" module>
  import type { HTMLButtonAttributes } from "svelte/elements";

  export interface DropdownMenuSubTriggerProps extends Omit<HTMLButtonAttributes, "class" | "type"> {
    value?: string;
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let { value, class: className, children, ...rest }: DropdownMenuSubTriggerProps = $props();
</script>

<button type="button" class={cx("dropdown-menu-sub-trigger", className)} data-value={value} {...rest}>
  {@render children?.()}
</button>
