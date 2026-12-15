<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export interface ResizableHandleProps extends Omit<HTMLAttributes, "class"> {
    /** Shows the grip affordance on the handle. */
    visible?: boolean;
    class?: string;
  }
</script>

<script lang="ts">
  import { cx } from "./internal.js";

  let {
    visible = true,
    class: className,
    ...rest
  }: ResizableHandleProps = $props();
</script>

<div
  class={cx("resizable-handle", visible && "resizable-handle-visible", className)}
  {...rest}
></div>
