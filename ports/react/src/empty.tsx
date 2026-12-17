import { forwardRef } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "./internal.js";

export type EmptyProps = Omit<HTMLAttributes<HTMLDivElement>, "className"> & {
  /** Icon shown above the title. */
  icon?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  className?: string;
  /** Actions rendered below the description. */
  children?: ReactNode;
};

/** CSS-only empty state block. */
export const Empty = forwardRef<HTMLDivElement, EmptyProps>(function Empty(
  { icon, title, description, className, children, ...rest },
  ref,
) {
  return (
    <div ref={ref} className={cx("empty", className)} {...rest}>
      {icon ? (
        <span className="empty-icon">
          <span>{icon}</span>
        </span>
      ) : null}
      <h3 className="empty-title">{title}</h3>
      {description ? <p className="empty-description">{description}</p> : null}
      {children ? <div className="empty-actions">{children}</div> : null}
    </div>
  );
});
