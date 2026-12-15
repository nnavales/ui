<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";
  import type { ElementController } from "../../../system/dist/esm/internal/component.js";
  import type { ScrollAreaHandle } from "../../../system/dist/esm/components/scroll-area/scroll-area.js";

  export type { ScrollAreaHandle };

  export interface ScrollAreaProps extends Omit<HTMLAttributes, "class" | "tabindex" | "role"> {
    orientation?: "horizontal" | "vertical";
    tabindex?: number;
    role?: string;
    controller?: ElementController<ScrollAreaHandle, HTMLElement>;
    class?: string;
  }
</script>

<script lang="ts">
  import { ScrollArea as ScrollAreaEngine } from "../../../system/dist/esm/components/scroll-area/scroll-area.js";
  import { createUiAction, cx } from "./internal.js";

  let {
    orientation = "vertical",
    tabindex = 0,
    role = "region",
    style,
    controller = $bindable(undefined),
    class: className,
    children,
    ...rest
  }: ScrollAreaProps = $props();

  const mount = createUiAction(ScrollAreaEngine);

  const mergedStyle = $derived(
    [
      orientation === "horizontal" ? "overflow-x:auto" : null,
      orientation === "vertical" ? "overflow-y:auto" : null,
      typeof style === "string" ? style : null,
    ]
      .filter(Boolean)
      .join(";"),
  );
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div
  {tabindex}
  {role}
  class={cx("scroll-area", className)}
  style={mergedStyle}
  use:mount={{
    onController: (c) => {
      controller = c;
    },
  }}
  {...rest}
>
  {@render children?.()}
</div>
