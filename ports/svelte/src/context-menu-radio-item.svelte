<script lang="ts" module>
  import type { HTMLButtonAttributes } from "svelte/elements";

  export interface ContextMenuRadioItemProps extends Omit<HTMLButtonAttributes, "class" | "type"> {
    /** Initial checked state. Afterwards the engine owns `aria-checked`. */
    defaultChecked?: boolean;
    value?: string;
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let { defaultChecked = false, value, class: className, children, ...rest }: ContextMenuRadioItemProps = $props();
</script>

<button type="button" class={cx("context-menu-radio-item", className)} data-value={value} role="menuitemradio" aria-checked={defaultChecked} {...rest}>
  {@render children?.()}
</button>
