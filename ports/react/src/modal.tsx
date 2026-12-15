import { forwardRef, useId, useImperativeHandle, useRef } from "react";
import type { HTMLAttributes, ReactNode, Ref } from "react";
import { Modal as ModalEngine } from "../../../system/dist/esm/components/modal/modal.js";
import type {
  ModalChangeDetail,
  ModalController,
} from "../../../system/dist/esm/components/modal/modal.js";
import type { ElementController } from "../../../system/dist/esm/internal/component.js";
import { cx, useIsomorphicLayoutEffect, useUiComponent } from "./internal.js";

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

type ModalStateProps = {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (detail: ModalChangeDetail) => void;
};

function useModalHost(
  ref: Ref<ModalHandle> | undefined,
  { open, defaultOpen = false, onOpenChange }: ModalStateProps,
) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<ElementController<ModalController, HTMLElement> | null>(null);

  useUiComponent(hostRef, ModalEngine, {
    events: { modalchange: onOpenChange },
    onController: (controller) => {
      controllerRef.current = controller ?? null;
    },
  });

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

  useImperativeHandle(ref, (): ModalHandle => {
    const host = () => hostRef.current;
    return {
      open: (trigger) => {
        const el = host();
        if (el) ModalEngine.open(el, trigger);
      },
      close: () => {
        ModalEngine.close(host());
      },
      toggle: (trigger) => {
        const el = host();
        if (!el) return;
        if (controllerRef.current?.isOpen()) ModalEngine.close(el);
        else ModalEngine.open(el, trigger);
      },
      isOpen: () => controllerRef.current?.isOpen() ?? false,
    };
  });

  return hostRef;
}

export type ModalProps = Omit<HTMLAttributes<HTMLDivElement>, "className"> & {
  /** Accessible name when no visible title is rendered inside. */
  label?: string;
  className?: string;
  children?: ReactNode;
} & ModalStateProps;

/**
 * Modal dialog primitive. The host stays mounted and the engine
 * toggles its visibility, so never gate it with conditional
 * rendering. Buttons inside with class `modal-close` close it
 * without an `onClick`. Drive it from the ref handle or the
 * controlled `open` prop. The host carries no panel styling of its
 * own: give the inner content the fixed panel treatment, as the
 * vanilla stories do, or use `Dialog` for the styled variant.
 */
export const Modal = forwardRef<ModalHandle, ModalProps>(function Modal(
  {
    open,
    defaultOpen,
    onOpenChange,
    label,
    className,
    "aria-label": ariaLabel,
    children,
    ...rest
  },
  ref,
) {
  const hostRef = useModalHost(ref ?? undefined, { open, defaultOpen, onOpenChange });

  return (
    <div
      ref={hostRef}
      role="dialog"
      aria-modal="true"
      aria-label={label ?? ariaLabel}
      className={cx("modal", className)}
      {...rest}
    >
      {children}
    </div>
  );
});

export type DialogProps = Omit<
  HTMLAttributes<HTMLDivElement>,
  "className" | "id" | "aria-label" | "aria-labelledby"
> & {
  title: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  centered?: boolean;
  destructive?: boolean;
  footer?: ReactNode;
  className?: string;
  children?: ReactNode;
} & ModalStateProps;

/**
 * Structured dialog built on the modal engine: header with optional
 * icon, scrollable content and footer actions. The ref exposes the
 * same handle as `Modal`.
 */
export const Dialog = forwardRef<ModalHandle, DialogProps>(function Dialog(
  {
    open,
    defaultOpen,
    onOpenChange,
    title,
    description,
    icon,
    centered = false,
    destructive = false,
    footer,
    className,
    children,
    ...rest
  },
  ref,
) {
  const hostRef = useModalHost(ref ?? undefined, { open, defaultOpen, onOpenChange });
  const titleId = useId().replace(/[^A-Za-z0-9_-]/g, "");

  return (
    <div
      ref={hostRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className={cx(
        "dialog",
        centered && "dialog-centered",
        destructive && "dialog-destructive",
        className,
      )}
      {...rest}
    >
      <div className="dialog-header">
        {icon ? (
          <span className="dialog-icon">
            <span>{icon}</span>
          </span>
        ) : null}
        <h2 className="dialog-title" id={titleId}>
          {title}
        </h2>
        {description ? <p className="dialog-description">{description}</p> : null}
      </div>
      <div className="dialog-content">{children}</div>
      {footer ? <div className="dialog-footer">{footer}</div> : null}
    </div>
  );
});
