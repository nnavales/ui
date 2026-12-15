<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";
  import type { Snippet } from "svelte";

  export interface CommandGroupProps extends Omit<HTMLAttributes, "class"> {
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
  }: CommandGroupProps = $props();
</script>

<div class={cx("command-group", className)} {...rest}>
  {#if label}
    <div class="command-label">
      {#if typeof label === "string"}{label}{:else}{@render label()}{/if}
    </div>
  {/if}
  {@render children?.()}
</div>
