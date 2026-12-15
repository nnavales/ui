<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export interface TableScrollProps extends Omit<HTMLAttributes, "class" | "tabindex" | "role"> {
    tabindex?: number;
    role?: string;
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let { tabindex = 0, role = "region", class: className, children, ...rest }: TableScrollProps = $props();
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div {tabindex} {role} class={cx("table-scroll", className)} {...rest}>
  {@render children?.()}
</div>
