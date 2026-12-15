<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";
  import type { Snippet } from "svelte";
  import type { ElementController } from "../../../system/dist/esm/internal/component.js";
  import type {
    DropdownMenuActionDetail,
    DropdownMenuController,
  } from "../../../system/dist/esm/components/dropdown-menu/dropdown-menu.js";

  export type { DropdownMenuActionDetail, DropdownMenuController };

  export type DropdownMenuAlign = "start" | "center" | "end";

  export interface DropdownMenuProps extends Omit<HTMLAttributes, "class"> {
    trigger: Snippet;
    align?: DropdownMenuAlign;
    defaultOpen?: boolean;
    onAction?: (detail: DropdownMenuActionDetail) => void;
    controller?: ElementController<DropdownMenuController, HTMLElement>;
    class?: string;
  }
</script>

<script lang="ts">
  import { DropdownMenu as DropdownMenuEngine } from "../../../system/dist/esm/components/dropdown-menu/dropdown-menu.js";
  import { createUiAction, cx } from "./internal.js";

  let {
    trigger,
    align,
    defaultOpen = false,
    onAction,
    controller = $bindable(undefined),
    class: className,
    children,
    ...rest
  }: DropdownMenuProps = $props();

  const mount = createUiAction(DropdownMenuEngine);

  $effect(() => {
    if (defaultOpen && controller && !controller.isOpen()) controller.open();
  });
</script>

<div
  class={cx("dropdown-menu", className)}
  data-align={align}
  use:mount={{
    events: { dropdownmenuaction: onAction },
    onController: (c) => {
      controller = c;
    },
  }}
  {...rest}
>
  {@render trigger()}
  <div class="dropdown-menu-content">{@render children?.()}</div>
</div>
