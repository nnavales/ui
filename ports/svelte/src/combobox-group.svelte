<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";
  import type { Snippet } from "svelte";

  export interface ComboboxGroupProps extends Omit<HTMLAttributes, "class"> {
    label?: Snippet | string;
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let {
    label,
    class: className,
    children,
    ...rest
  }: ComboboxGroupProps = $props();
</script>

<div class={cx("combobox-group", className)} {...rest}>
  {#if label}
    <div class="combobox-group-label">
      {#if typeof label === "string"}{label}{:else}{@render label()}{/if}
    </div>
  {/if}
  {@render children?.()}
</div>
