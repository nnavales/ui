<script lang="ts" module>
  import type { HTMLTableAttributes } from "svelte/elements";

  export interface TableProps extends Omit<HTMLTableAttributes, "class"> {
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let { children, class: className, ...rest }: TableProps = $props();
</script>

<table class={cx("table", className)} {...rest}>{@render children?.()}</table>
