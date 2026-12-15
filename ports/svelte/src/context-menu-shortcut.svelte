<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export interface ContextMenuShortcutProps extends Omit<HTMLAttributes, "class"> {
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let { class: className, children, ...rest }: ContextMenuShortcutProps = $props();
</script>

<span class={cx("context-menu-shortcut", className)} {...rest}>
  {@render children?.()}
</span>
