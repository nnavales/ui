<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";
  import type { Snippet } from "svelte";
  import type { ElementController } from "../../../system/dist/esm/internal/component.js";
  import type {
    ContextMenuActionDetail,
    ContextMenuController,
  } from "../../../system/dist/esm/components/context-menu/context-menu.js";

  export type { ContextMenuActionDetail, ContextMenuController };

  export interface ContextMenuProps extends Omit<HTMLAttributes, "class"> {
    /** The area that opens the menu on right click. Rendered with class `context-menu-trigger`. */
    trigger: Snippet;
    onAction?: (detail: ContextMenuActionDetail) => void;
    controller?: ElementController<ContextMenuController, HTMLElement>;
    class?: string;
  }
</script>

<script lang="ts">
  import { ContextMenu as ContextMenuEngine } from "../../../system/dist/esm/components/context-menu/context-menu.js";
  import { createUiAction, cx } from "./internal.js";

  let {
    trigger,
    onAction,
    controller = $bindable(undefined),
    class: className,
    children,
    ...rest
  }: ContextMenuProps = $props();

  const mount = createUiAction(ContextMenuEngine);
</script>

<div
  class={cx("context-menu", className)}
  use:mount={{
    events: { contextmenuaction: onAction },
    onController: (c) => {
      controller = c;
    },
  }}
  {...rest}
>
  <div class="context-menu-trigger">{@render trigger()}</div>
  <div class="context-menu-content">{@render children?.()}</div>
</div>
