<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export interface ComboboxItemProps extends Omit<HTMLAttributes, "class"> {
    value: string;
    selected?: boolean;
    disabled?: boolean;
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let {
    value,
    selected = false,
    disabled = false,
    class: className,
    children,
    ...rest
  }: ComboboxItemProps = $props();
</script>

<div
  class={cx("combobox-item", className)}
  data-value={value}
  aria-selected={selected || undefined}
  aria-disabled={disabled || undefined}
  {...rest}
>
  {@render children?.()}
</div>
