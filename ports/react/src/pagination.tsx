import { forwardRef } from "react";
import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  HTMLAttributes,
  LiHTMLAttributes,
  OlHTMLAttributes,
  ReactNode,
} from "react";
import { cx } from "./internal.js";

export type PaginationProps = Omit<HTMLAttributes<HTMLElement>, "className"> & {
  className?: string;
  children?: ReactNode;
};

/** CSS-only pagination nav. Compose it with the parts below. */
export const Pagination = forwardRef<HTMLElement, PaginationProps>(function Pagination(
  { className, "aria-label": ariaLabel = "Pagination", children, ...rest },
  ref,
) {
  return (
    <nav ref={ref} className={cx("pagination", className)} aria-label={ariaLabel} {...rest}>
      {children}
    </nav>
  );
});

export type PaginationContentProps = Omit<OlHTMLAttributes<HTMLOListElement>, "className"> & {
  className?: string;
  children?: ReactNode;
};

export const PaginationContent = forwardRef<HTMLOListElement, PaginationContentProps>(
  function PaginationContent({ className, children, ...rest }, ref) {
    return (
      <ol ref={ref} className={cx("pagination-content", className)} {...rest}>
        {children}
      </ol>
    );
  },
);

export type PaginationItemProps = Omit<LiHTMLAttributes<HTMLLIElement>, "className"> & {
  className?: string;
  children?: ReactNode;
};

export const PaginationItem = forwardRef<HTMLLIElement, PaginationItemProps>(
  function PaginationItem({ className, children, ...rest }, ref) {
    return (
      <li ref={ref} className={cx("pagination-item", className)} {...rest}>
        {children}
      </li>
    );
  },
);

export type PaginationLinkProps = Omit<
  AnchorHTMLAttributes<HTMLAnchorElement>,
  "className" | "href" | "aria-current" | "aria-disabled"
> & {
  href?: string;
  current?: boolean;
  disabled?: boolean;
  className?: string;
  children?: ReactNode;
};

/** Page link. `current` adds `aria-current="page"`, `disabled` adds `aria-disabled="true"`. */
export const PaginationLink = forwardRef<HTMLAnchorElement, PaginationLinkProps>(
  function PaginationLink({ href, current = false, disabled = false, className, children, ...rest }, ref) {
    return (
      <a
        ref={ref}
        className={cx("pagination-link", className)}
        href={href}
        aria-current={current ? "page" : undefined}
        aria-disabled={disabled ? true : undefined}
        {...rest}
      >
        {children}
      </a>
    );
  },
);

export type PaginationPreviousProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "className" | "type"
> & {
  className?: string;
  children?: ReactNode;
};

/** Previous-page button. The chevron comes from CSS, so children are optional. */
export const PaginationPrevious = forwardRef<HTMLButtonElement, PaginationPreviousProps>(
  function PaginationPrevious({ className, "aria-label": ariaLabel = "Previous", children, ...rest }, ref) {
    return (
      <button
        ref={ref}
        type="button"
        className={cx("pagination-previous", className)}
        aria-label={ariaLabel}
        {...rest}
      >
        {children}
      </button>
    );
  },
);

export type PaginationNextProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "className" | "type"
> & {
  className?: string;
  children?: ReactNode;
};

/** Next-page button. The chevron comes from CSS, so children are optional. */
export const PaginationNext = forwardRef<HTMLButtonElement, PaginationNextProps>(
  function PaginationNext({ className, "aria-label": ariaLabel = "Next", children, ...rest }, ref) {
    return (
      <button
        ref={ref}
        type="button"
        className={cx("pagination-next", className)}
        aria-label={ariaLabel}
        {...rest}
      >
        {children}
      </button>
    );
  },
);

export type PaginationEllipsisProps = Omit<HTMLAttributes<HTMLSpanElement>, "className"> & {
  className?: string;
  children?: ReactNode;
};

export const PaginationEllipsis = forwardRef<HTMLSpanElement, PaginationEllipsisProps>(
  function PaginationEllipsis({ className, children = "…", ...rest }, ref) {
    return (
      <span ref={ref} className={cx("pagination-ellipsis", className)} aria-hidden="true" {...rest}>
        {children}
      </span>
    );
  },
);
