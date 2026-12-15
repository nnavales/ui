<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export interface KbdProps extends Omit<HTMLAttributes, "class"> {
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let { children, class: className, ...rest }: KbdProps = $props();
</script>

<kbd class={cx("kbd", className)} {...rest}>{@render children?.()}</kbd>
