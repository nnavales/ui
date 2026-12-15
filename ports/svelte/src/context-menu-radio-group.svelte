<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export interface ContextMenuRadioGroupProps extends Omit<HTMLAttributes, "class"> {
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let { class: className, children, ...rest }: ContextMenuRadioGroupProps = $props();
</script>

<div class={cx("context-menu-radio-group", className)} {...rest}>
  {@render children?.()}
</div>
