<script lang="ts" module>
  import type { HTMLButtonAttributes } from "svelte/elements";

  export interface DropdownMenuRadioItemProps extends Omit<HTMLButtonAttributes, "class" | "type"> {
    /** Initial checked state. Afterwards the engine owns `aria-checked`. */
    defaultChecked?: boolean;
    value?: string;
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let { defaultChecked = false, value, class: className, children, ...rest }: DropdownMenuRadioItemProps = $props();
</script>

<button type="button" class={cx("dropdown-menu-radio-item", className)} data-value={value} role="menuitemradio" aria-checked={defaultChecked} {...rest}>
  {@render children?.()}
</button>
