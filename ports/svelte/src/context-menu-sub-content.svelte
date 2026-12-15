<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export interface ContextMenuSubContentProps extends Omit<HTMLAttributes, "class"> {
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let { class: className, children, ...rest }: ContextMenuSubContentProps = $props();
</script>

<div class={cx("context-menu-sub-content", className)} {...rest}>
  {@render children?.()}
</div>
