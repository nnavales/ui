import { forwardRef } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { Card as CardEngine } from "../../../system/dist/esm/components/card/card.js";
import type { CardController, CardOptions } from "../../../system/dist/esm/components/card/card.js";
import { cx } from "./internal.js";

export type { CardController, CardOptions };

/** Imperative helpers from the engine, for non-React construction. Prefer the `Card` component in JSX. */
export const createCard = CardEngine.create;
export const renderCard = CardEngine.render;
export const mountCard = CardEngine.mount;

export type CardProps = Omit<HTMLAttributes<HTMLDivElement>, "className" | "title"> & {
  image?: ReactNode;
  cover?: boolean;
  /** Free-form header content. Takes precedence over title/description/action. */
  header?: ReactNode;
  title?: ReactNode;
  description?: ReactNode;
  /** Action shown at the top-right of the header (e.g. icon button/menu). */
  action?: ReactNode;
  footer?: ReactNode;
  /** Shows a separator line above the footer. */
  footerSeparated?: boolean;
  size?: "compact" | "spacious";
  /** Adds hover/press feedback for clickable cards. */
  interactive?: boolean;
  className?: string;
  /** Goes into the content slot. */
  children?: ReactNode;
};

/**
 * Presentational card with image, header, content and footer slots.
 * The engine mount is a no-op, so this is pure JSX over the classes.
 */
export const Card = forwardRef<HTMLDivElement, CardProps>(function Card(
  {
    image,
    cover = false,
    header,
    title,
    description,
    action,
    footer,
    footerSeparated = false,
    size,
    interactive = false,
    className,
    children,
    ...rest
  },
  ref,
) {
  const headerNode =
    header ??
    (title || description || action ? (
      <div className="card-header-row">
        <div className="card-header-text">
          {title ? <div className="card-title">{title}</div> : null}
          {description ? <div className="card-description">{description}</div> : null}
        </div>
        {action ? <div className="card-action">{action}</div> : null}
      </div>
    ) : null);

  return (
    <div
      ref={ref}
      className={cx(
        "card",
        cover && "card-cover",
        size === "compact" && "card-compact",
        size === "spacious" && "card-spacious",
        interactive && "card-interactive",
        className,
      )}
      {...rest}
    >
      {image ? <div className="card-image">{image}</div> : null}
      {headerNode ? <div className="card-header">{headerNode}</div> : null}
      {children ? <div className="card-content">{children}</div> : null}
      {footer ? <div className={cx("card-footer", footerSeparated && "card-footer-separated")}>{footer}</div> : null}
    </div>
  );
});
