<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export interface ContextMenuSeparatorProps extends Omit<HTMLAttributes, "class"> {
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let { class: className, children, ...rest }: ContextMenuSeparatorProps = $props();
</script>

<div class={cx("context-menu-separator", className)} role="separator" {...rest}>
  {@render children?.()}
</div>
