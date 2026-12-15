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

export type CardProps = Omit<HTMLAttributes<HTMLDivElement>, "className"> & {
  image?: ReactNode;
  cover?: boolean;
  header?: ReactNode;
  footer?: ReactNode;
  className?: string;
  /** Goes into the content slot. Takes precedence over the `content` concept in markup composition. */
  children?: ReactNode;
};

/**
 * Presentational card with header, content and footer slots.
 * The engine mount is a no-op, so this is pure JSX over the classes.
 */
export const Card = forwardRef<HTMLDivElement, CardProps>(function Card(
  { image, cover = false, header, footer, className, children, ...rest },
  ref,
) {
  return (
    <div ref={ref} className={cx("card", cover && "card-cover", className)} {...rest}>
      {image ? <div className="card-image">{image}</div> : null}
      {header ? <div className="card-header">{header}</div> : null}
      {children ? <div className="card-content">{children}</div> : null}
      {footer ? <div className="card-footer">{footer}</div> : null}
    </div>
  );
});
