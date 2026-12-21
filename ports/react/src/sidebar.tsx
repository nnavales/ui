import { forwardRef, useRef } from "react";
import type { AnchorHTMLAttributes, HTMLAttributes, ReactNode } from "react";
import { Sidebar as SidebarEngine } from "../../../system/dist/esm/components/sidebar/sidebar.js";
import type { SidebarController } from "../../../system/dist/esm/components/sidebar/sidebar.js";
import type { ElementController } from "../../../system/dist/esm/internal/component.js";
import { cx, useUiComponent } from "./internal.js";

export type { SidebarController };

export type SidebarProps = Omit<HTMLAttributes<HTMLElement>, "className"> & {
  /** Rendered as the header title when `header` is not provided. */
  title?: ReactNode;
  header?: ReactNode;
  /** Navigation content. Ignored when a custom `nav` node is provided. */
  children?: ReactNode;
  nav?: ReactNode;
  /** Id applied to the inner `<nav>` element. */
  navId?: string;
  footer?: ReactNode;
  className?: string;
};

/**
 * Application sidebar shell with collapsible groups. Group expansion
 * is uncontrolled and owned by the engine. Change the group structure
 * under a mounted sidebar by remounting it with a new key.
 */
export const Sidebar = forwardRef<
  ElementController<SidebarController, HTMLElement>,
  SidebarProps
>(function Sidebar({ title, header, children, nav, navId, footer, className, ...rest }, ref) {
  const hostRef = useRef<HTMLElement | null>(null);

  useUiComponent(hostRef, SidebarEngine, { controllerRef: ref ?? undefined });

  const headerContent =
    header ?? (title ? (
      <>
        <span className="sidebar-title">{title}</span>
        <button type="button" className="btn btn-icon btn-ghost" data-sidebar-toggle aria-label="Collapse sidebar" aria-expanded="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M9 3v18" /></svg>
        </button>
      </>
    ) : null);

  return (
    <aside ref={hostRef} className={cx("sidebar", className)} {...rest}>
      {headerContent ? <div className="sidebar-header">{headerContent}</div> : null}
      <nav className="sidebar-nav" id={navId}>{nav ?? children}</nav>
      {footer ? <div className="sidebar-footer">{footer}</div> : null}
    </aside>
  );
});

export type SidebarGroupProps = {
  label: ReactNode;
  defaultExpanded?: boolean;
  children?: ReactNode;
};

/** Collapsible sidebar group. The label text span is pre-rendered so the engine moves no nodes. */
export function SidebarGroup({ label, defaultExpanded = false, children }: SidebarGroupProps) {
  return (
    <div className="sidebar-group">
      <button
        type="button"
        className="sidebar-group-label"
        aria-expanded={defaultExpanded}
      >
        <span className="sidebar-group-label-text">{label}</span>
      </button>
      <div className="sidebar-group-content">{children}</div>
    </div>
  );
}

export type SidebarLinkProps = Omit<
  AnchorHTMLAttributes<HTMLAnchorElement>,
  "className" | "aria-current"
> & {
  current?: boolean;
  className?: string;
  children?: ReactNode;
};

export const SidebarLink = forwardRef<HTMLAnchorElement, SidebarLinkProps>(
  function SidebarLink({ current = false, className, children, ...rest }, ref) {
    return (
      <a
        ref={ref}
        className={cx("sidebar-link", className)}
        aria-current={current ? "page" : undefined}
        {...rest}
      >
        {children}
      </a>
    );
  },
);
