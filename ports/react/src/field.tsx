import { forwardRef } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "./internal.js";

export type FieldProps = Omit<HTMLAttributes<HTMLDivElement>, "className"> & {
  /** Title text. Rendered as a `<label>` when `htmlFor` is set, otherwise as a paragraph. */
  title?: ReactNode;
  /** Associates the title label with a control id. */
  htmlFor?: string;
  /** Helper text shown below the title. */
  description?: ReactNode;
  /** Error message shown below the control. */
  error?: ReactNode;
  /** Places title/content and control on the same row. */
  horizontal?: boolean;
  className?: string;
  /** The form control. Wire its `id` to `htmlFor` yourself when associating the title. */
  children?: ReactNode;
};

/**
 * CSS-only form field shell. Provide the title, description and error
 * as props and the control as children, in that visual order.
 */
export const Field = forwardRef<HTMLDivElement, FieldProps>(function Field(
  { title, htmlFor, description, error, horizontal = false, className, children, ...rest },
  ref,
) {
  return (
    <div
      ref={ref}
      className={cx("field", horizontal && "field-horizontal", className)}
      {...rest}
    >
      {title ? (
        <div className="field-content">
          {htmlFor ? (
            <label className="field-title" htmlFor={htmlFor}>
              {title}
            </label>
          ) : (
            <p className="field-title">{title}</p>
          )}
          {description ? <p className="field-description">{description}</p> : null}
        </div>
      ) : null}
      {children}
      {error ? <p className="field-error">{error}</p> : null}
    </div>
  );
});

export type FieldGroupProps = Omit<HTMLAttributes<HTMLDivElement>, "className"> & {
  className?: string;
  children?: ReactNode;
};

/** CSS-only stack for a group of related fields. */
export const FieldGroup = forwardRef<HTMLDivElement, FieldGroupProps>(function FieldGroup(
  { className, children, ...rest },
  ref,
) {
  return (
    <div ref={ref} className={cx("field-group", className)} {...rest}>
      {children}
    </div>
  );
});
