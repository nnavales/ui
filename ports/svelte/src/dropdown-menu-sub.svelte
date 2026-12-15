<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export interface DropdownMenuSubProps extends Omit<HTMLAttributes, "class"> {
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let { class: className, children, ...rest }: DropdownMenuSubProps = $props();
</script>

<div class={cx("dropdown-menu-sub", className)} {...rest}>
  {@render children?.()}
</div>
