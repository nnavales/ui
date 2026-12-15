import { forwardRef, useRef } from "react";
import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode } from "react";
import { ContextMenu as ContextMenuEngine } from "../../../system/dist/esm/components/context-menu/context-menu.js";
import type {
  ContextMenuActionDetail,
  ContextMenuController,
} from "../../../system/dist/esm/components/context-menu/context-menu.js";
import type { ElementController } from "../../../system/dist/esm/internal/component.js";
import { cx, useUiComponent } from "./internal.js";

export type { ContextMenuActionDetail, ContextMenuController };

export type ContextMenuProps = Omit<HTMLAttributes<HTMLDivElement>, "className"> & {
  /** The area that opens the menu on right click. Rendered with class `context-menu-trigger`. */
  trigger: ReactNode;
  onAction?: (detail: ContextMenuActionDetail) => void;
  className?: string;
  children?: ReactNode;
};

/**
 * Right-click menu composed from the `ContextMenu*` parts below.
 * Checked state is uncontrolled, as in `DropdownMenu`. The ref
 * exposes the engine controller (`open(x, y)` included).
 */
export const ContextMenu = forwardRef<
  ElementController<ContextMenuController, HTMLElement>,
  ContextMenuProps
>(function ContextMenu({ trigger, onAction, className, children, ...rest }, ref) {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useUiComponent(hostRef, ContextMenuEngine, {
    events: { contextmenuaction: onAction },
    controllerRef: ref ?? undefined,
  });

  return (
    <div ref={hostRef} className={cx("context-menu", className)} {...rest}>
      <div className="context-menu-trigger">{trigger}</div>
      <div className="context-menu-content">{children}</div>
    </div>
  );
});

type ItemProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className" | "type" | "value"> & {
  value?: string;
  className?: string;
  children?: ReactNode;
};

export type ContextMenuItemProps = ItemProps & { destructive?: boolean };

export const ContextMenuItem = forwardRef<HTMLButtonElement, ContextMenuItemProps>(
  function ContextMenuItem({ value, destructive = false, className, children, ...rest }, ref) {
    return (
      <button
        ref={ref}
        type="button"
        className={cx(
          "context-menu-item",
          destructive && "context-menu-item-destructive",
          className,
        )}
        data-value={value}
        {...rest}
      >
        {children}
      </button>
    );
  },
);

export type ContextMenuCheckboxItemProps = ItemProps & { defaultChecked?: boolean };

export const ContextMenuCheckboxItem = forwardRef<
  HTMLButtonElement,
  ContextMenuCheckboxItemProps
>(function ContextMenuCheckboxItem(
  { value, defaultChecked = false, className, children, ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type="button"
      className={cx("context-menu-checkbox-item", className)}
      data-value={value}
      aria-checked={defaultChecked}
      {...rest}
    >
      {children}
    </button>
  );
});

export type ContextMenuRadioGroupProps = Omit<HTMLAttributes<HTMLDivElement>, "className"> & {
  className?: string;
  children?: ReactNode;
};

export const ContextMenuRadioGroup = forwardRef<HTMLDivElement, ContextMenuRadioGroupProps>(
  function ContextMenuRadioGroup({ className, children, ...rest }, ref) {
    return (
      <div ref={ref} className={cx("context-menu-radio-group", className)} {...rest}>
        {children}
      </div>
    );
  },
);

export type ContextMenuRadioItemProps = ItemProps & { defaultChecked?: boolean };

export const ContextMenuRadioItem = forwardRef<HTMLButtonElement, ContextMenuRadioItemProps>(
  function ContextMenuRadioItem(
    { value, defaultChecked = false, className, children, ...rest },
    ref,
  ) {
    return (
      <button
        ref={ref}
        type="button"
        className={cx("context-menu-radio-item", className)}
        data-value={value}
        aria-checked={defaultChecked}
        {...rest}
      >
        {children}
      </button>
    );
  },
);

export type ContextMenuSubProps = Omit<HTMLAttributes<HTMLDivElement>, "className"> & {
  className?: string;
  children?: ReactNode;
};

export const ContextMenuSub = forwardRef<HTMLDivElement, ContextMenuSubProps>(
  function ContextMenuSub({ className, children, ...rest }, ref) {
    return (
      <div ref={ref} className={cx("context-menu-sub", className)} {...rest}>
        {children}
      </div>
    );
  },
);

export type ContextMenuSubTriggerProps = ItemProps;

export const ContextMenuSubTrigger = forwardRef<HTMLButtonElement, ContextMenuSubTriggerProps>(
  function ContextMenuSubTrigger({ value, className, children, ...rest }, ref) {
    return (
      <button
        ref={ref}
        type="button"
        className={cx("context-menu-sub-trigger", className)}
        data-value={value}
        {...rest}
      >
        {children}
      </button>
    );
  },
);

export type ContextMenuSubContentProps = Omit<HTMLAttributes<HTMLDivElement>, "className"> & {
  className?: string;
  children?: ReactNode;
};

export const ContextMenuSubContent = forwardRef<HTMLDivElement, ContextMenuSubContentProps>(
  function ContextMenuSubContent({ className, children, ...rest }, ref) {
    return (
      <div ref={ref} className={cx("context-menu-sub-content", className)} {...rest}>
        {children}
      </div>
    );
  },
);

export type ContextMenuLabelProps = Omit<HTMLAttributes<HTMLDivElement>, "className"> & {
  className?: string;
  children?: ReactNode;
};

export const ContextMenuLabel = forwardRef<HTMLDivElement, ContextMenuLabelProps>(
  function ContextMenuLabel({ className, children, ...rest }, ref) {
    return (
      <div ref={ref} className={cx("context-menu-label", className)} {...rest}>
        {children}
      </div>
    );
  },
);

export type ContextMenuSeparatorProps = Omit<HTMLAttributes<HTMLDivElement>, "className"> & {
  className?: string;
};

export const ContextMenuSeparator = forwardRef<HTMLDivElement, ContextMenuSeparatorProps>(
  function ContextMenuSeparator({ className, ...rest }, ref) {
    return (
      <div
        ref={ref}
        role="separator"
        className={cx("context-menu-separator", className)}
        {...rest}
      />
    );
  },
);

export type ContextMenuShortcutProps = Omit<HTMLAttributes<HTMLSpanElement>, "className"> & {
  className?: string;
  children?: ReactNode;
};

export const ContextMenuShortcut = forwardRef<HTMLSpanElement, ContextMenuShortcutProps>(
  function ContextMenuShortcut({ className, children, ...rest }, ref) {
    return (
      <span ref={ref} className={cx("context-menu-shortcut", className)} {...rest}>
        {children}
      </span>
    );
  },
);
