import { forwardRef } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "./internal.js";

export type EmptyProps = Omit<HTMLAttributes<HTMLDivElement>, "className"> & {
  /** Icon node rendered in the media slot above the title. */
  media?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  className?: string;
  /** Action controls rendered below the description. */
  children?: ReactNode;
};

/** CSS-only empty state block. */
export const Empty = forwardRef<HTMLDivElement, EmptyProps>(function Empty(
  { media, title, description, className, children, ...rest },
  ref,
) {
  return (
    <div ref={ref} className={cx("empty", className)} {...rest}>
      {media ? (
        <span className="empty-media">
          <span>{media}</span>
        </span>
      ) : null}
      <h3 className="empty-title">{title}</h3>
      {description ? <p className="empty-description">{description}</p> : null}
      {children ? <div className="empty-content">{children}</div> : null}
    </div>
  );
});
