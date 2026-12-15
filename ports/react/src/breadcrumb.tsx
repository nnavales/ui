import { Fragment, forwardRef } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "./internal.js";

export type BreadcrumbEntry =
  | {
      type: "page";
      label: ReactNode;
      href?: string;
      current?: boolean;
      icon?: ReactNode;
    }
  | { type: "ellipsis" };

export type BreadcrumbProps = Omit<HTMLAttributes<HTMLElement>, "className"> & {
  items: readonly BreadcrumbEntry[];
  className?: string;
};

/** CSS-only breadcrumb trail. The entry marked `current` renders as plain text with `aria-current="page"`. */
export const Breadcrumb = forwardRef<HTMLElement, BreadcrumbProps>(function Breadcrumb(
  { items, className, "aria-label": ariaLabel = "Breadcrumb", ...rest },
  ref,
) {
  return (
    <nav ref={ref} className={cx("breadcrumb", className)} aria-label={ariaLabel} {...rest}>
      <ol className="breadcrumb-list">
        {items.map((item, index) => (
          // Static navigation data: position is the identity.
          <Fragment key={index}>
            {index > 0 ? (
              <li className="breadcrumb-separator" aria-hidden="true">
                /
              </li>
            ) : null}
            {item.type === "ellipsis" ? (
              <li className="breadcrumb-item">
                <span className="breadcrumb-ellipsis" aria-hidden="true">
                  …
                </span>
              </li>
            ) : item.current ? (
              <li className="breadcrumb-item">
                <span className="breadcrumb-current" aria-current="page">
                  {item.icon}
                  <span>{item.label}</span>
                </span>
              </li>
            ) : (
              <li className="breadcrumb-item">
                <a className="breadcrumb-link" href={item.href}>
                  {item.icon}
                  <span>{item.label}</span>
                </a>
              </li>
            )}
          </Fragment>
        ))}
      </ol>
    </nav>
  );
});
