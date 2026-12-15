<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export interface ResizablePanelProps extends Omit<HTMLAttributes, "class"> {
    /** Initial percentage size. Read once at mount. */
    defaultSize?: number;
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let {
    defaultSize,
    class: className,
    children,
    ...rest
  }: ResizablePanelProps = $props();
</script>

<div class={cx("resizable-panel", className)} data-default-size={defaultSize} {...rest}>
  {@render children?.()}
</div>
