import { forwardRef } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { cx, mergeRefs } from "./internal.js";

export type ItemProps = Omit<HTMLAttributes<HTMLElement>, "className"> & {
  /** Icon node rendered in the media slot. Ignored when `imageSrc` is set. */
  media?: ReactNode;
  imageSrc?: string;
  imageAlt?: string;
  title: ReactNode;
  description?: ReactNode;
  /** Rendered in the actions slot. Omitting it on a link enables the CSS chevron. */
  actions?: ReactNode;
  /** When set, the whole item is a link. */
  href?: string;
  className?: string;
};

/** CSS-only list item. Renders an anchor when `href` is provided, a plain div otherwise. */
export const Item = forwardRef<HTMLElement, ItemProps>(function Item(
  {
    media,
    imageSrc,
    imageAlt = "",
    title,
    description,
    actions,
    href,
    className,
    ...rest
  },
  ref,
) {
  const classes = cx("item", href && "item-link", className);
  const content = (
    <>
      {imageSrc ? (
        <span className="item-media item-media-image">
          <img src={imageSrc} alt={imageAlt} />
        </span>
      ) : media ? (
        <span className="item-media">
          <span className="item-media-icon">{media}</span>
        </span>
      ) : null}
      <p className="item-title">{title}</p>
      {description ? <p className="item-description">{description}</p> : null}
      {actions ? <div className="item-actions">{actions}</div> : null}
    </>
  );

  if (href) {
    return (
      <a ref={mergeRefs(ref ?? undefined)} className={classes} href={href} {...rest}>
        {content}
      </a>
    );
  }
  return (
    <div ref={mergeRefs(ref ?? undefined)} className={classes} {...rest}>
      {content}
    </div>
  );
});
