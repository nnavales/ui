<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";
  import type {
    ModalChangeDetail,
    ModalController,
  } from "../../../system/dist/esm/components/modal/modal.js";

  export type { ModalChangeDetail, ModalController };

  /**
   * Imperative handle for `Modal`, `Dialog` and `Sheet`.
   * `open` accepts the trigger element so focus returns to it on close,
   * which the engine controller's argument-free `open` cannot do.
   */
  export type ModalHandle = {
    open(trigger?: HTMLElement): void;
    close(): void;
    toggle(trigger?: HTMLElement): void;
    isOpen(): boolean;
  };

  export interface ModalProps extends Omit<HTMLAttributes, "class"> {
    /** Accessible name when no visible title is rendered inside. */
    label?: string;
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
  import type { ElementController } from "../../../system/dist/esm/internal/component.js";
  import { createUiAction, cx } from "./internal.js";

  let {
    label,
    open,
    defaultOpen = false,
    onOpenChange,
    controller = $bindable(undefined),
    class: className,
    "aria-label": ariaLabel,
    children,
    ...rest
  }: ModalProps = $props();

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
  aria-label={label ?? ariaLabel}
  class={cx("modal", className)}
  use:mount={{
    events: { modalchange: onOpenChange },
    onController: (c) => {
      engineController = c;
    },
  }}
  {...rest}
>
  {@render children?.()}
</div>
