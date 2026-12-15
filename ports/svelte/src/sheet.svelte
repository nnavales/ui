<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";
  import type { Snippet } from "svelte";
  import type { ModalChangeDetail } from "../../../system/dist/esm/components/modal/modal.js";
  import type { SheetController } from "../../../system/dist/esm/components/sheet/sheet.js";
  import type { ModalHandle } from "./modal.svelte";

  export type { ModalChangeDetail, ModalHandle, SheetController };

  let titleCounter = 0;

  export type SheetSide = "right" | "left" | "top" | "bottom";

  export interface SheetProps
    extends Omit<HTMLAttributes, "class" | "id" | "aria-label" | "aria-labelledby"> {
    side?: SheetSide;
    floating?: boolean;
    /** When false, no overlay or scroll lock. Defaults to true. */
    modal?: boolean;
    title?: Snippet | string;
    description?: Snippet | string;
    footer?: Snippet;
    /** Controlled open state. Synced through the engine when changed. */
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (detail: ModalChangeDetail) => void;
    controller?: ModalHandle;
    class?: string;
  }
</script>

<script lang="ts">
  import { Sheet as SheetEngine } from "../../../system/dist/esm/components/sheet/sheet.js";
  import { Modal as ModalEngine } from "../../../system/dist/esm/components/modal/modal.js";
  import type { ElementController } from "../../../system/dist/esm/internal/component.js";
  import { untrack } from "svelte";
  import { cx } from "./internal.js";

  let {
    side = "right",
    floating = false,
    modal = true,
    title,
    description,
    footer,
    open,
    defaultOpen = false,
    onOpenChange,
    controller = $bindable(undefined),
    class: className,
    children,
    ...rest
  }: SheetProps = $props();

  const titleId = `sheet-title-${++titleCounter}`;

  let host: HTMLElement | null = $state(null);
  let sheetController = $state<ElementController<SheetController, HTMLElement> | undefined>(undefined);
  let latestOnOpenChange = untrack(() => onOpenChange);

  $effect.pre(() => {
    latestOnOpenChange = onOpenChange;
  });

  const handle: ModalHandle = {
    open: (trigger) => {
      if (host) ModalEngine.open(host, trigger);
    },
    close: () => {
      ModalEngine.close(host);
    },
    toggle: (trigger) => {
      if (!host) return;
      if (sheetController?.isOpen()) ModalEngine.close(host);
      else ModalEngine.open(host, trigger);
    },
    isOpen: () => sheetController?.isOpen() ?? false,
  };

  $effect(() => {
    if (!host) return;
    const [mounted] = SheetEngine.init(host);
    sheetController = mounted;
    if (modal) ModalEngine.init(host);
    controller = handle;

    const onModalChange = (event: Event): void => {
      if (event instanceof CustomEvent) {
        latestOnOpenChange?.(event.detail as ModalChangeDetail);
      }
    };
    host.addEventListener("modalchange", onModalChange);

    return () => {
      host.removeEventListener("modalchange", onModalChange);
      mounted?.close();
      if (modal) ModalEngine.destroy(host);
      else mounted?.destroy();
      sheetController = undefined;
      controller = undefined;
    };
    // The modal flag is structural markup, read once at mount.
  });

  $effect(() => {
    if (!sheetController) return;
    if (open !== undefined) {
      if (sheetController.isOpen() !== open) {
        if (open) sheetController.open();
        else sheetController.close();
      }
      return;
    }
    if (defaultOpen && !sheetController.isOpen()) sheetController.open();
  });
</script>

<aside
  bind:this={host}
  role="dialog"
  aria-modal={modal ? "true" : undefined}
  aria-labelledby={title ? titleId : undefined}
  class={cx(
    "sheet",
    `sheet-${side}`,
    floating && "sheet-floating",
    modal && "modal",
    className,
  )}
  {...rest}
>
  {#if title || description}
    <div class="sheet-header">
      {#if title}
        <h2 class="sheet-title" id={titleId}>
          {#if typeof title === "string"}{title}{:else}{@render title()}{/if}
        </h2>
      {/if}
      {#if description}
        <p class="sheet-description">
          {#if typeof description === "string"}{description}{:else}{@render description()}{/if}
        </p>
      {/if}
    </div>
  {/if}
  <div class="sheet-content">{@render children?.()}</div>
  {#if footer}
    <div class="sheet-footer">{@render footer()}</div>
  {/if}
</aside>
