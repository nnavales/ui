<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export interface ComboboxEmptyProps extends Omit<HTMLAttributes, "class"> {
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let { class: className, children, ...rest }: ComboboxEmptyProps = $props();
</script>

<div class={cx("combobox-empty", className)} {...rest}>
  {@render children?.()}
</div>
