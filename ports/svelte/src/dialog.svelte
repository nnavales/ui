<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";
  import type { Snippet } from "svelte";
  import type { ModalChangeDetail } from "../../../system/dist/esm/components/modal/modal.js";
  import type { ModalHandle } from "./modal.svelte";

  export type { ModalChangeDetail, ModalHandle };

  let titleCounter = 0;

  export interface DialogProps
    extends Omit<HTMLAttributes, "class" | "id" | "aria-label" | "aria-labelledby"> {
    title: Snippet | string;
    description?: Snippet | string;
    icon?: Snippet;
    centered?: boolean;
    destructive?: boolean;
    footer?: Snippet;
    /** Controlled visibility. The engine toggles hidden; keep the host mounted. */
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (detail: ModalChangeDetail) => void;
    controller?: ModalHandle;
    class?: string;
  }
</script>

<script lang="ts">
  import { Modal as ModalEngine } from "../../../system/dist/esm/components/modal/modal.js";
  import type { ModalController } from "../../../system/dist/esm/components/modal/modal.js";
  import type { ElementController } from "../../../system/dist/esm/internal/component.js";
  import { createUiAction, cx } from "./internal.js";

  let {
    title,
    description,
    icon,
    centered = false,
    destructive = false,
    footer,
    open,
    defaultOpen = false,
    onOpenChange,
    controller = $bindable(undefined),
    class: className,
    children,
    ...rest
  }: DialogProps = $props();

  const titleId = `dialog-title-${++titleCounter}`;

  let host: HTMLElement | null = $state(null);
  let engineController = $state<ElementController<ModalController, HTMLElement> | undefined>(undefined);

  const mount = createUiAction(ModalEngine);

  const handle: ModalHandle = {
    open: (trigger) => {
      if (host) ModalEngine.open(host, trigger);
    },
    close: () => {
      ModalEngine.close(host);
    },
    toggle: (trigger) => {
      if (!host) return;
      if (engineController?.isOpen()) ModalEngine.close(host);
      else ModalEngine.open(host, trigger);
    },
    isOpen: () => engineController?.isOpen() ?? false,
  };

  $effect(() => {
    if (host) controller = handle;
  });

  $effect(() => {
    if (!engineController) return;
    if (open !== undefined) {
      if (engineController.isOpen() !== open) {
        if (open) engineController.open();
        else engineController.close();
      }
      return;
    }
    if (defaultOpen && !engineController.isOpen()) engineController.open();
  });
</script>

<div
  bind:this={host}
  role="dialog"
  aria-modal="true"
  aria-labelledby={titleId}
  class={cx(
    "dialog",
    centered && "dialog-centered",
    destructive && "dialog-destructive",
    className,
  )}
  use:mount={{
    events: { modalchange: onOpenChange },
    onController: (c) => {
      engineController = c;
    },
  }}
  {...rest}
>
  <div class="dialog-header">
    {#if icon}
      <span class="dialog-icon"><span>{@render icon()}</span></span>
    {/if}
    <h2 class="dialog-title" id={titleId}>
      {#if typeof title === "string"}{title}{:else}{@render title()}{/if}
    </h2>
    {#if description}
      <p class="dialog-description">
        {#if typeof description === "string"}{description}{:else}{@render description()}{/if}
      </p>
    {/if}
  </div>
  <div class="dialog-content">{@render children?.()}</div>
  {#if footer}
    <div class="dialog-footer">{@render footer()}</div>
  {/if}
</div>
