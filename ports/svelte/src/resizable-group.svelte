<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";
  import type { ElementController } from "../../../system/dist/esm/internal/component.js";
  import type { ResizableController } from "../../../system/dist/esm/components/resizable/resizable.js";

  export type { ResizableController };

  export interface ResizableGroupProps extends Omit<HTMLAttributes, "class"> {
    vertical?: boolean;
    controller?: ElementController<ResizableController, HTMLElement>;
    class?: string;
  }
</script>

<script lang="ts">
  import { Resizable as ResizableEngine } from "../../../system/dist/esm/components/resizable/resizable.js";
  import { createUiAction, cx } from "./internal.js";

  let {
    vertical = false,
    controller = $bindable(undefined),
    class: className,
    children,
    ...rest
  }: ResizableGroupProps = $props();

  const mount = createUiAction(ResizableEngine);
</script>

<div
  class={cx("resizable-group", vertical && "resizable-vertical", className)}
  use:mount={{
    onController: (c) => {
      controller = c;
    },
  }}
  {...rest}
>
  {@render children?.()}
</div>
