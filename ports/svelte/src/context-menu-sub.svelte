<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export interface ContextMenuSubProps extends Omit<HTMLAttributes, "class"> {
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let { class: className, children, ...rest }: ContextMenuSubProps = $props();
</script>

<div class={cx("context-menu-sub", className)} {...rest}>
  {@render children?.()}
</div>
