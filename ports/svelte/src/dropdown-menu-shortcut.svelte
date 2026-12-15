<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export interface DropdownMenuShortcutProps extends Omit<HTMLAttributes, "class"> {
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let { class: className, children, ...rest }: DropdownMenuShortcutProps = $props();
</script>

<span class={cx("dropdown-menu-shortcut", className)} {...rest}>
  {@render children?.()}
</span>
