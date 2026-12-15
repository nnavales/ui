<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";
  import type { Snippet } from "svelte";
  import type { ElementController } from "../../../system/dist/esm/internal/component.js";
  import type { SidebarController } from "../../../system/dist/esm/components/sidebar/sidebar.js";

  export type { SidebarController };

  export interface SidebarProps extends Omit<HTMLAttributes, "class"> {
    /** Rendered as the header title when `header` is not provided. */
    title?: Snippet | string;
    header?: Snippet;
    /** Navigation content. Ignored when a custom `nav` node is provided. */
    nav?: Snippet;
    /** Id applied to the inner `<nav>` element. */
    navId?: string;
    footer?: Snippet;
    controller?: ElementController<SidebarController, HTMLElement>;
    class?: string;
  }
</script>

<script lang="ts">
  import { Sidebar as SidebarEngine } from "../../../system/dist/esm/components/sidebar/sidebar.js";
  import { createUiAction, cx } from "./internal.js";

  let {
    title,
    header,
    nav,
    navId,
    footer,
    controller = $bindable(undefined),
    class: className,
    children,
    ...rest
  }: SidebarProps = $props();

  const mount = createUiAction(SidebarEngine);
</script>

<aside
  class={cx("sidebar", className)}
  use:mount={{
    onController: (c) => {
      controller = c;
    },
  }}
  {...rest}
>
  {#if header}
    <div class="sidebar-header">{@render header()}</div>
  {:else if title}
    <div class="sidebar-header">
      <span class="sidebar-title">
        {#if typeof title === "string"}{title}{:else}{@render title()}{/if}
      </span>
    </div>
  {/if}
  <nav class="sidebar-nav" id={navId}>
    {#if nav}
      {@render nav()}
    {:else}
      {@render children?.()}
    {/if}
  </nav>
  {#if footer}
    <div class="sidebar-footer">{@render footer()}</div>
  {/if}
</aside>
