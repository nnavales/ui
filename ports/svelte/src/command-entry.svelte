<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export interface CommandEntryProps extends Omit<HTMLAttributes, "class"> {
    value: string;
    disabled?: boolean;
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let {
    value,
    disabled = false,
    class: className,
    children,
    ...rest
  }: CommandEntryProps = $props();
</script>

<div
  class={cx("command-item", className)}
  data-value={value}
  aria-disabled={disabled || undefined}
  {...rest}
>
  {@render children?.()}
</div>
