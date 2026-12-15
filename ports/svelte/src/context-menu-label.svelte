<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export interface ContextMenuLabelProps extends Omit<HTMLAttributes, "class"> {
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let { class: className, children, ...rest }: ContextMenuLabelProps = $props();
</script>

<div class={cx("context-menu-label", className)} {...rest}>
  {@render children?.()}
</div>
