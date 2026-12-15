<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export interface DropdownMenuLabelProps extends Omit<HTMLAttributes, "class"> {
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let { class: className, children, ...rest }: DropdownMenuLabelProps = $props();
</script>

<div class={cx("dropdown-menu-label", className)} {...rest}>
  {@render children?.()}
</div>
