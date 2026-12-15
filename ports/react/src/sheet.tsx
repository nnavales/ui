import { forwardRef, useId, useImperativeHandle, useRef } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { Sheet as SheetEngine } from "../../../system/dist/esm/components/sheet/sheet.js";
import type { SheetController } from "../../../system/dist/esm/components/sheet/sheet.js";
import { Modal as ModalEngine } from "../../../system/dist/esm/components/modal/modal.js";
import type { ModalChangeDetail } from "../../../system/dist/esm/components/modal/modal.js";
import type { ElementController } from "../../../system/dist/esm/internal/component.js";
import { cx, useIsomorphicLayoutEffect } from "./internal.js";
import type { ModalHandle } from "./modal.js";

export type { SheetController };
export type { ModalHandle };

export type SheetSide = "right" | "left" | "top" | "bottom";

export type SheetProps = Omit<
  HTMLAttributes<HTMLElement>,
  "className" | "id" | "aria-label" | "aria-labelledby"
> & {
  side?: SheetSide;
  floating?: boolean;
  /** When false, no overlay or scroll lock. Defaults to true. */
  modal?: boolean;
  title?: ReactNode;
  description?: ReactNode;
  footer?: ReactNode;
  /** Controlled open state. Synced through the engine when changed. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (detail: ModalChangeDetail) => void;
  className?: string;
  children?: ReactNode;
};

/**
 * Edge sheet built on the modal engine. The close button is created
 * by the engine, so it is never rendered here. The host stays mounted
 * and visibility is engine-owned. The ref exposes a `ModalHandle`.
 */
export const Sheet = forwardRef<ModalHandle, SheetProps>(function Sheet(
  {
    side = "right",
    floating = false,
    modal = true,
    title,
    description,
    footer,
    open,
    defaultOpen = false,
    onOpenChange,
    className,
    children,
    ...rest
  },
  ref,
) {
  const hostRef = useRef<HTMLElement | null>(null);
  const controllerRef = useRef<ElementController<SheetController, HTMLElement> | null>(null);
  const onOpenChangeRef = useRef(onOpenChange);
  const titleId = useId().replace(/[^A-Za-z0-9_-]/g, "");

  useIsomorphicLayoutEffect(() => {
    onOpenChangeRef.current = onOpenChange;
  });

  useIsomorphicLayoutEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const [sheetController] = SheetEngine.init(host);
    if (modal) ModalEngine.init(host);
    controllerRef.current = sheetController ?? null;

    const onModalChange = (event: Event): void => {
      if (event instanceof CustomEvent) {
        onOpenChangeRef.current?.(event.detail as ModalChangeDetail);
      }
    };
    host.addEventListener("modalchange", onModalChange);

    return () => {
      host.removeEventListener("modalchange", onModalChange);
      sheetController?.close();
      if (modal) ModalEngine.destroy(host);
      else sheetController?.destroy();
      controllerRef.current = null;
    };
    // The modal flag is structural markup, read once at mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useIsomorphicLayoutEffect(() => {
    const controller = controllerRef.current;
    if (!controller) return;
    if (open !== undefined) {
      if (controller.isOpen() !== open) {
        if (open) controller.open();
        else controller.close();
      }
      return;
    }
    if (defaultOpen && !controller.isOpen()) {
      controller.open();
    }
  }, [open, defaultOpen]);

  useImperativeHandle(ref, (): ModalHandle => ({
    open: (trigger) => {
      const host = hostRef.current;
      if (host) ModalEngine.open(host, trigger);
    },
    close: () => {
      ModalEngine.close(hostRef.current);
    },
    toggle: (trigger) => {
      const host = hostRef.current;
      if (!host) return;
      if (controllerRef.current?.isOpen()) ModalEngine.close(host);
      else ModalEngine.open(host, trigger);
    },
    isOpen: () => controllerRef.current?.isOpen() ?? false,
  }));

  return (
    <aside
      ref={hostRef}
      role="dialog"
      aria-modal={modal ? "true" : undefined}
      aria-labelledby={title ? titleId : undefined}
      className={cx(
        "sheet",
        `sheet-${side}`,
        floating && "sheet-floating",
        modal && "modal",
        className,
      )}
      {...rest}
    >
      {title || description ? (
        <div className="sheet-header">
          {title ? (
            <h2 className="sheet-title" id={titleId}>
              {title}
            </h2>
          ) : null}
          {description ? <p className="sheet-description">{description}</p> : null}
        </div>
      ) : null}
      <div className="sheet-content">{children}</div>
      {footer ? <div className="sheet-footer">{footer}</div> : null}
    </aside>
  );
});
