import { forwardRef } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "./internal.js";

export type PageLayoutProps = Omit<HTMLAttributes<HTMLDivElement>, "className"> & {
  /** Left rail, usually a `Sidebar`. */
  sidebar: ReactNode;
  /** Right rail, usually a `Toc`. Hidden below the wide breakpoint. */
  toc?: ReactNode;
  /** Mobile-only bar rendered above the content, for example a menu toggle. */
  bar?: ReactNode;
  className?: string;
  children?: ReactNode;
};

/**
 * Three-column app shell: sidebar, centered content and right rail.
 * The sidebar keeps its own mobile off-canvas behavior.
 */
export const PageLayout = forwardRef<HTMLDivElement, PageLayoutProps>(function PageLayout(
  { sidebar, toc, bar, className, children, ...rest },
  ref,
) {
  return (
    <div ref={ref} className={cx("page-layout", className)} {...rest}>
      {sidebar}
      <div className="page-layout-content">
        {bar ? <div className="page-layout-bar">{bar}</div> : null}
        <main className="page-layout-main">{children}</main>
      </div>
      {toc ? <div className="page-layout-toc">{toc}</div> : null}
    </div>
  );
});
