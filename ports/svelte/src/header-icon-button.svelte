<script lang="ts" module>
  import type { HTMLButtonAttributes } from "svelte/elements";

  export interface HeaderIconButtonProps extends Omit<HTMLButtonAttributes, "class" | "type"> {
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let { class: className, children, ...rest }: HeaderIconButtonProps = $props();
</script>

<button type="button" class={cx("header-icon-btn", className)} {...rest}>
  {@render children?.()}
</button>
