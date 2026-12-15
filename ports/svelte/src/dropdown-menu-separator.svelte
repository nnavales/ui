<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export interface DropdownMenuSeparatorProps extends Omit<HTMLAttributes, "class"> {
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let { class: className, children, ...rest }: DropdownMenuSeparatorProps = $props();
</script>

<div class={cx("dropdown-menu-separator", className)} role="separator" {...rest}>
  {@render children?.()}
</div>
