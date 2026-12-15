<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export interface DropdownMenuRadioGroupProps extends Omit<HTMLAttributes, "class"> {
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let { class: className, children, ...rest }: DropdownMenuRadioGroupProps = $props();
</script>

<div class={cx("dropdown-menu-radio-group", className)} {...rest}>
  {@render children?.()}
</div>
