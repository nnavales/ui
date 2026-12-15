<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export interface DropdownMenuSubContentProps extends Omit<HTMLAttributes, "class"> {
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let { class: className, children, ...rest }: DropdownMenuSubContentProps = $props();
</script>

<div class={cx("dropdown-menu-sub-content", className)} {...rest}>
  {@render children?.()}
</div>
