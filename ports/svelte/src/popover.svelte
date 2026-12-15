<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";
  import type { Snippet } from "svelte";
  import type { ElementController } from "../../../system/dist/esm/internal/component.js";
  import type {
    PopoverChangeDetail,
    PopoverController,
    PopoverVariant,
  } from "../../../system/dist/esm/components/popover/popover.js";

  export type { PopoverChangeDetail, PopoverController, PopoverVariant };

  import { Popover as PopoverEngineModule } from "../../../system/dist/esm/components/popover/popover.js";

  /** Imperative helpers from the engine, for non-component construction. Prefer the `Popover` component. */
  export const createPopover = PopoverEngineModule.create;
  export const mountPopover = PopoverEngineModule.mount;

  export type PopoverSide = "top" | "bottom" | "left" | "right";
  export type PopoverAlign = "start" | "center" | "end";

  export interface PopoverProps extends Omit<HTMLAttributes, "class"> {
    trigger: Snippet | string;
    content: Snippet | string;
    side?: PopoverSide;
    align?: PopoverAlign;
    /** Controlled open state. Synced through the engine controller when changed. */
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (detail: PopoverChangeDetail) => void;
    controller?: ElementController<PopoverController, HTMLElement>;
    class?: string;
  }
</script>

<script lang="ts">
  import { Popover as PopoverEngine } from "../../../system/dist/esm/components/popover/popover.js";
  import { createUiAction, cx } from "./internal.js";

  const variant = "popover" as const;

  let {
    trigger,
    content,
    side,
    align,
    open,
    defaultOpen = false,
    onOpenChange,
    controller = $bindable(undefined),
    class: className,
    ...rest
  }: PopoverProps = $props();

  const mount = createUiAction(PopoverEngine);

  $effect(() => {
    if (!controller) return;
    if (open !== undefined) {
      if (controller.isOpen() !== open) {
        if (open) controller.open();
        else controller.close();
      }
      return;
    }
    if (defaultOpen && !controller.isOpen()) controller.open();
  });
</script>

<div
  class={cx(variant, className)}
  data-side={side}
  data-align={align}
  use:mount={{
    events: { popoverchange: onOpenChange },
    onController: (c) => {
      controller = c;
    },
    remountKey: `${variant}:${side ?? ""}:${align ?? ""}`,
  }}
  {...rest}
>
  {#if typeof trigger === "string"}{trigger}{:else}{@render trigger()}{/if}
  <div class={`${variant}-content`}>{#if typeof content === "string"}{content}{:else}{@render content()}{/if}</div>
</div>
