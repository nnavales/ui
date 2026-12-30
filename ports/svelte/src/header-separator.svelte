<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export interface HeaderSeparatorProps extends Omit<HTMLAttributes, "class"> {
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let { class: className, ...rest }: HeaderSeparatorProps = $props();
</script>

<span class={cx("header-separator", className)} aria-hidden="true" {...rest}></span>
