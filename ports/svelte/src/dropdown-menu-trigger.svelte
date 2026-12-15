<script lang="ts" module>
  import type { HTMLButtonAttributes } from "svelte/elements";

  export interface DropdownMenuTriggerProps extends Omit<HTMLButtonAttributes, "class" | "type"> {
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let { class: className, children, ...rest }: DropdownMenuTriggerProps = $props();
</script>

<button type="button" class={cx("dropdown-menu-trigger", className)} {...rest}>
  {@render children?.()}
</button>
