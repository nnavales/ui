import { forwardRef, useRef } from "react";
import type {
  ButtonHTMLAttributes,
  HTMLAttributes,
  ReactNode,
} from "react";
import { DropdownMenu as DropdownMenuEngine } from "../../../system/dist/esm/components/dropdown-menu/dropdown-menu.js";
import type {
  DropdownMenuActionDetail,
  DropdownMenuController,
} from "../../../system/dist/esm/components/dropdown-menu/dropdown-menu.js";
import type { ElementController } from "../../../system/dist/esm/internal/component.js";
import { cx, useIsomorphicLayoutEffect, useUiComponent } from "./internal.js";

export type { DropdownMenuActionDetail, DropdownMenuController };

export type DropdownMenuAlign = "start" | "center" | "end";

export type DropdownMenuProps = Omit<HTMLAttributes<HTMLDivElement>, "className"> & {
  trigger: ReactNode;
  align?: DropdownMenuAlign;
  defaultOpen?: boolean;
  onAction?: (detail: DropdownMenuActionDetail) => void;
  className?: string;
  children?: ReactNode;
};

/**
 * Dropdown menu composed from the `DropdownMenu*` parts below.
 * Checked state is uncontrolled: the engine mutates `aria-checked`
 * and reports the new value through `onAction`. The ref exposes the
 * engine controller.
 */
export const DropdownMenu = forwardRef<
  ElementController<DropdownMenuController, HTMLElement>,
  DropdownMenuProps
>(function DropdownMenu(
  { trigger, align, defaultOpen = false, onAction, className, children, ...rest },
  ref,
) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<ElementController<DropdownMenuController, HTMLElement> | null>(
    null,
  );

  useUiComponent(hostRef, DropdownMenuEngine, {
    events: { dropdownmenuaction: onAction },
    controllerRef: ref ?? undefined,
    onController: (controller) => {
      controllerRef.current = controller ?? null;
    },
  });

  useIsomorphicLayoutEffect(() => {
    const controller = controllerRef.current;
    if (defaultOpen && controller && !controller.isOpen()) controller.open();
  }, [defaultOpen]);

  return (
    <div
      ref={hostRef}
      className={cx("dropdown-menu", className)}
      data-align={align}
      {...rest}
    >
      {trigger}
      <div className="dropdown-menu-content">{children}</div>
    </div>
  );
});

type ItemProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className" | "type" | "value"> & {
  value?: string;
  className?: string;
  children?: ReactNode;
};

export type DropdownMenuItemProps = ItemProps & { destructive?: boolean };

export const DropdownMenuItem = forwardRef<HTMLButtonElement, DropdownMenuItemProps>(
  function DropdownMenuItem({ value, destructive = false, className, children, ...rest }, ref) {
    return (
      <button
        ref={ref}
        type="button"
        className={cx(
          "dropdown-menu-item",
          destructive && "dropdown-menu-item-destructive",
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

export type DropdownMenuCheckboxItemProps = ItemProps & {
  /** Initial checked state. Afterwards the engine owns `aria-checked`. */
  defaultChecked?: boolean;
};

export const DropdownMenuCheckboxItem = forwardRef<
  HTMLButtonElement,
  DropdownMenuCheckboxItemProps
>(function DropdownMenuCheckboxItem(
  { value, defaultChecked = false, className, children, ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type="button"
      className={cx("dropdown-menu-checkbox-item", className)}
      data-value={value}
      aria-checked={defaultChecked}
      {...rest}
    >
      {children}
    </button>
  );
});

export type DropdownMenuRadioGroupProps = Omit<
  HTMLAttributes<HTMLDivElement>,
  "className"
> & {
  className?: string;
  children?: ReactNode;
};

export const DropdownMenuRadioGroup = forwardRef<HTMLDivElement, DropdownMenuRadioGroupProps>(
  function DropdownMenuRadioGroup({ className, children, ...rest }, ref) {
    return (
      <div ref={ref} className={cx("dropdown-menu-radio-group", className)} {...rest}>
        {children}
      </div>
    );
  },
);

export type DropdownMenuRadioItemProps = ItemProps & {
  /** Initial checked state. Afterwards the engine owns `aria-checked`. */
  defaultChecked?: boolean;
};

export const DropdownMenuRadioItem = forwardRef<HTMLButtonElement, DropdownMenuRadioItemProps>(
  function DropdownMenuRadioItem(
    { value, defaultChecked = false, className, children, ...rest },
    ref,
  ) {
    return (
      <button
        ref={ref}
        type="button"
        className={cx("dropdown-menu-radio-item", className)}
        data-value={value}
        aria-checked={defaultChecked}
        {...rest}
      >
        {children}
      </button>
    );
  },
);

export type DropdownMenuSubProps = Omit<HTMLAttributes<HTMLDivElement>, "className"> & {
  className?: string;
  children?: ReactNode;
};

export const DropdownMenuSub = forwardRef<HTMLDivElement, DropdownMenuSubProps>(
  function DropdownMenuSub({ className, children, ...rest }, ref) {
    return (
      <div ref={ref} className={cx("dropdown-menu-sub", className)} {...rest}>
        {children}
      </div>
    );
  },
);

export type DropdownMenuSubTriggerProps = ItemProps;

export const DropdownMenuSubTrigger = forwardRef<HTMLButtonElement, DropdownMenuSubTriggerProps>(
  function DropdownMenuSubTrigger({ value, className, children, ...rest }, ref) {
    return (
      <button
        ref={ref}
        type="button"
        className={cx("dropdown-menu-sub-trigger", className)}
        data-value={value}
        {...rest}
      >
        {children}
      </button>
    );
  },
);

export type DropdownMenuSubContentProps = Omit<HTMLAttributes<HTMLDivElement>, "className"> & {
  className?: string;
  children?: ReactNode;
};

export const DropdownMenuSubContent = forwardRef<HTMLDivElement, DropdownMenuSubContentProps>(
  function DropdownMenuSubContent({ className, children, ...rest }, ref) {
    return (
      <div ref={ref} className={cx("dropdown-menu-sub-content", className)} {...rest}>
        {children}
      </div>
    );
  },
);

export type DropdownMenuLabelProps = Omit<HTMLAttributes<HTMLDivElement>, "className"> & {
  className?: string;
  children?: ReactNode;
};

export const DropdownMenuLabel = forwardRef<HTMLDivElement, DropdownMenuLabelProps>(
  function DropdownMenuLabel({ className, children, ...rest }, ref) {
    return (
      <div ref={ref} className={cx("dropdown-menu-label", className)} {...rest}>
        {children}
      </div>
    );
  },
);

export type DropdownMenuSeparatorProps = Omit<HTMLAttributes<HTMLDivElement>, "className"> & {
  className?: string;
};

export const DropdownMenuSeparator = forwardRef<HTMLDivElement, DropdownMenuSeparatorProps>(
  function DropdownMenuSeparator({ className, ...rest }, ref) {
    return (
      <div
        ref={ref}
        role="separator"
        className={cx("dropdown-menu-separator", className)}
        {...rest}
      />
    );
  },
);

export type DropdownMenuShortcutProps = Omit<HTMLAttributes<HTMLSpanElement>, "className"> & {
  className?: string;
  children?: ReactNode;
};

export const DropdownMenuShortcut = forwardRef<HTMLSpanElement, DropdownMenuShortcutProps>(
  function DropdownMenuShortcut({ className, children, ...rest }, ref) {
    return (
      <span ref={ref} className={cx("dropdown-menu-shortcut", className)} {...rest}>
        {children}
      </span>
    );
  },
);

export type DropdownMenuTriggerProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "className" | "type"
> & {
  className?: string;
  children?: ReactNode;
};

/** Default trigger button. Any element works as a trigger when passed to the `trigger` prop. */
export const DropdownMenuTrigger = forwardRef<HTMLButtonElement, DropdownMenuTriggerProps>(
  function DropdownMenuTrigger({ className, children, ...rest }, ref) {
    return (
      <button
        ref={ref}
        type="button"
        className={cx("dropdown-menu-trigger", className)}
        {...rest}
      >
        {children}
      </button>
    );
  },
);
