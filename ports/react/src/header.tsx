import { forwardRef } from "react";
import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  HTMLAttributes,
  ReactNode,
} from "react";
import { cx } from "./internal.js";

export type HeaderProps = Omit<HTMLAttributes<HTMLElement>, "className"> & {
  /** Left slot (brand/logo). */
  start?: ReactNode;
  /** Right slot (actions). */
  end?: ReactNode;
  className?: string;
  /** Center slot (navigation). */
  children?: ReactNode;
};

/** Site header with start, center, and end slots. */
export const Header = forwardRef<HTMLElement, HeaderProps>(function Header(
  { start, end, className, children, ...rest },
  ref,
) {
  return (
    <header ref={ref} className={cx("header", className)} {...rest}>
      <div className="header-inner">
        {start ? <div className="header-start">{start}</div> : null}
        {children ? <div className="header-center">{children}</div> : null}
        {end ? <div className="header-end">{end}</div> : null}
      </div>
    </header>
  );
});

export type HeaderLogoProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "className"> & {
  className?: string;
  children?: ReactNode;
};

/** Brand link. Renders the default logo mark when no children are provided. */
export const HeaderLogo = forwardRef<HTMLAnchorElement, HeaderLogoProps>(function HeaderLogo(
  { className, children, ...rest },
  ref,
) {
  return (
    <a ref={ref} className={cx("header-logo", className)} {...rest}>
      {children ?? <span className="header-logo-mark" />}
    </a>
  );
});

export type HeaderNavProps = Omit<HTMLAttributes<HTMLElement>, "className"> & {
  className?: string;
  children?: ReactNode;
};

/** Navigation group inside the header. */
export const HeaderNav = forwardRef<HTMLElement, HeaderNavProps>(function HeaderNav(
  { className, "aria-label": ariaLabel = "Primary", children, ...rest },
  ref,
) {
  return (
    <nav ref={ref} className={cx("header-nav", className)} aria-label={ariaLabel} {...rest}>
      {children}
    </nav>
  );
});

export type HeaderLinkProps = Omit<
  AnchorHTMLAttributes<HTMLAnchorElement>,
  "className" | "aria-current"
> & {
  current?: boolean;
  external?: boolean;
  className?: string;
  children?: ReactNode;
};

/** Header navigation link. `external` adds the external class and arrow icon. */
export const HeaderLink = forwardRef<HTMLAnchorElement, HeaderLinkProps>(function HeaderLink(
  { current = false, external = false, className, children, ...rest },
  ref,
) {
  return (
    <a
      ref={ref}
      className={cx("header-link", external && "header-link-external", className)}
      aria-current={current ? "page" : undefined}
      {...rest}
    >
      {children}
      {external ? (
        <svg
          className="header-link-arrow"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M7 17 17 7" />
          <path d="M7 7h10v10" />
        </svg>
      ) : null}
    </a>
  );
});

export type HeaderSeparatorProps = Omit<HTMLAttributes<HTMLSpanElement>, "className"> & {
  className?: string;
};

/** Visual separator between header navigation groups. */
export const HeaderSeparator = forwardRef<HTMLSpanElement, HeaderSeparatorProps>(
  function HeaderSeparator({ className, ...rest }, ref) {
    return (
      <span ref={ref} className={cx("header-separator", className)} aria-hidden="true" {...rest} />
    );
  },
);

export type HeaderIconButtonProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "className" | "type"
> & {
  className?: string;
  children?: ReactNode;
};

/** Icon-only header action button. */
export const HeaderIconButton = forwardRef<HTMLButtonElement, HeaderIconButtonProps>(
  function HeaderIconButton({ className, children, ...rest }, ref) {
    return (
      <button ref={ref} type="button" className={cx("header-icon-btn", className)} {...rest}>
        {children}
      </button>
    );
  },
);
