import { forwardRef } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "./internal.js";

export type AttachmentState = "done" | "uploading" | "error";

export type AttachmentProps = Omit<HTMLAttributes<HTMLDivElement>, "className"> & {
  state?: AttachmentState;
  /** Icon node rendered inside the media slot. */
  media: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  /** Action controls rendered above the hover overlay. */
  actions?: ReactNode;
  /**
   * When set, renders the full-card overlay link or button.
   * Provide `triggerHref` for a link, otherwise a button is rendered.
   */
  triggerLabel?: string;
  triggerHref?: string;
  className?: string;
};

/**
 * CSS-only file attachment row. State styling follows the `state` prop.
 * The optional trigger makes the whole card clickable on hover.
 */
export const Attachment = forwardRef<HTMLDivElement, AttachmentProps>(function Attachment(
  {
    state = "done",
    media,
    title,
    description,
    actions,
    triggerLabel,
    triggerHref,
    className,
    children,
    ...rest
  },
  ref,
) {
  return (
    <div
      ref={ref}
      className={cx("attachment", `attachment-${state}`, className)}
      {...rest}
    >
      <span className="attachment-media">
        <span>{media}</span>
      </span>
      <div className="attachment-content">
        <span className="attachment-title">{title}</span>
        {description ? <span className="attachment-description">{description}</span> : null}
      </div>
      {children}
      {actions ? <div className="attachment-actions">{actions}</div> : null}
      {triggerLabel ? (
        triggerHref ? (
          <a className="attachment-trigger" href={triggerHref} aria-label={triggerLabel} />
        ) : (
          <button
            type="button"
            className="attachment-trigger"
            aria-label={triggerLabel}
          />
        )
      ) : null}
    </div>
  );
});
