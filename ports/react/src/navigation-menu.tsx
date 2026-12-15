import { forwardRef, useRef } from "react";
import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  HTMLAttributes,
  ReactNode,
} from "react";
import { NavigationMenu as NavigationMenuEngine } from "../../../system/dist/esm/components/navigation-menu/navigation-menu.js";
import type {
  NavigationMenuChangeDetail,
  NavigationMenuController,
} from "../../../system/dist/esm/components/navigation-menu/navigation-menu.js";
import type { ElementController } from "../../../system/dist/esm/internal/component.js";
import { cx, useUiComponent } from "./internal.js";

export type { NavigationMenuChangeDetail, NavigationMenuController };

export type NavigationMenuProps = Omit<HTMLAttributes<HTMLElement>, "className"> & {
  /** Renders the animated active-item indicator as the first child. */
  indicator?: boolean;
  onOpenChange?: (detail: NavigationMenuChangeDetail) => void;
  className?: string;
  children?: ReactNode;
};

/**
 * Navigation menu with hover and keyboard driven dropdown panels.
 * Compose items with the parts below. The ref exposes the engine
 * controller, which only supports `destroy`.
 */
export const NavigationMenu = forwardRef<
  ElementController<NavigationMenuController, HTMLElement>,
  NavigationMenuProps
>(function NavigationMenu(
  { indicator = false, onOpenChange, className, children, ...rest },
  ref,
) {
  const hostRef = useRef<HTMLElement | null>(null);

  useUiComponent(hostRef, NavigationMenuEngine, {
    events: { navigationmenuchange: onOpenChange },
    controllerRef: ref ?? undefined,
  });

  return (
    <nav ref={hostRef} className={cx("navigation-menu", className)} {...rest}>
      {indicator ? <span className="navigation-menu-indicator" aria-hidden="true" /> : null}
      {children}
    </nav>
  );
});

export type NavigationMenuItemProps = Omit<HTMLAttributes<HTMLDivElement>, "className"> & {
  className?: string;
  children?: ReactNode;
};

export const NavigationMenuItem = forwardRef<HTMLDivElement, NavigationMenuItemProps>(
  function NavigationMenuItem({ className, children, ...rest }, ref) {
    return (
      <div ref={ref} className={cx("navigation-menu-item", className)} {...rest}>
        {children}
      </div>
    );
  },
);

export type NavigationMenuLinkProps = Omit<
  AnchorHTMLAttributes<HTMLAnchorElement>,
  "className" | "aria-current"
> & {
  current?: boolean;
  className?: string;
  children?: ReactNode;
};

export const NavigationMenuLink = forwardRef<HTMLAnchorElement, NavigationMenuLinkProps>(
  function NavigationMenuLink({ current = false, className, children, ...rest }, ref) {
    return (
      <a
        ref={ref}
        className={cx("navigation-menu-link", className)}
        aria-current={current ? "page" : undefined}
        {...rest}
      >
        {children}
      </a>
    );
  },
);

export type NavigationMenuTriggerProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "className" | "type"
> & {
  className?: string;
  children?: ReactNode;
};

export const NavigationMenuTrigger = forwardRef<HTMLButtonElement, NavigationMenuTriggerProps>(
  function NavigationMenuTrigger({ className, children, ...rest }, ref) {
    return (
      <button ref={ref} type="button" className={cx("navigation-menu-trigger", className)} {...rest}>
        {children}
      </button>
    );
  },
);

export type NavigationMenuContentProps = Omit<HTMLAttributes<HTMLDivElement>, "className"> & {
  className?: string;
  children?: ReactNode;
};

export const NavigationMenuContent = forwardRef<HTMLDivElement, NavigationMenuContentProps>(
  function NavigationMenuContent({ className, children, ...rest }, ref) {
    return (
      <div ref={ref} className={cx("navigation-menu-content", className)} {...rest}>
        {children}
      </div>
    );
  },
);
