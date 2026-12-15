<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";
  import type { ElementController } from "../../../system/dist/esm/internal/component.js";
  import type {
    NavigationMenuChangeDetail,
    NavigationMenuController,
  } from "../../../system/dist/esm/components/navigation-menu/navigation-menu.js";

  export type { NavigationMenuChangeDetail, NavigationMenuController };

  export interface NavigationMenuProps extends Omit<HTMLAttributes, "class"> {
    /** Renders the animated active-item indicator as the first child. */
    indicator?: boolean;
    onOpenChange?: (detail: NavigationMenuChangeDetail) => void;
    controller?: ElementController<NavigationMenuController, HTMLElement>;
    class?: string;
  }
</script>

<script lang="ts">
  import { NavigationMenu as NavigationMenuEngine } from "../../../system/dist/esm/components/navigation-menu/navigation-menu.js";
  import { createUiAction, cx } from "./internal.js";

  let {
    indicator = false,
    onOpenChange,
    controller = $bindable(undefined),
    class: className,
    children,
    ...rest
  }: NavigationMenuProps = $props();

  const mount = createUiAction(NavigationMenuEngine);
</script>

<nav
  class={cx("navigation-menu", className)}
  use:mount={{
    events: { navigationmenuchange: onOpenChange },
    onController: (c) => {
      controller = c;
    },
  }}
  {...rest}
>
  {#if indicator}
    <span class="navigation-menu-indicator" aria-hidden="true"></span>
  {/if}
  {@render children?.()}
</nav>
