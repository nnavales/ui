<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export interface CodeInlineProps extends Omit<HTMLAttributes<HTMLElement>, "class"> {
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let { class: className, children, ...rest }: CodeInlineProps = $props();
</script>

<code class={cx("code-inline", className)} {...rest}>{@render children?.()}</code>
