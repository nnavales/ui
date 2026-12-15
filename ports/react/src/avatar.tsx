import { forwardRef } from "react";
import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import { cx } from "./internal.js";

export type AvatarSize = "sm" | "md" | "lg";

export type AvatarProps = Omit<HTMLAttributes<HTMLSpanElement>, "className" | "style"> & {
  size?: AvatarSize;
  /** When set, renders a bare `<img>` instead of `children`. */
  src?: string;
  alt?: string;
  /** Presence dot. Its color is set through `statusColor`. */
  status?: boolean;
  statusColor?: string;
  style?: CSSProperties;
  className?: string;
  /** Initials or other fallback content when `src` is not set. */
  children?: ReactNode;
};

const sizeClass = (size: AvatarSize): string | false =>
  size === "sm" ? "avatar-sm" : size === "lg" ? "avatar-lg" : false;

/** CSS-only avatar with image or initials content and an optional status dot. */
export const Avatar = forwardRef<HTMLSpanElement, AvatarProps>(function Avatar(
  { size = "md", src, alt = "", status = false, statusColor, style, className, children, ...rest },
  ref,
) {
  return (
    <span ref={ref} className={cx("avatar", sizeClass(size), className)} style={style} {...rest}>
      {src ? <img src={src} alt={alt} /> : children}
      {status ? (
        <span className="avatar-status" style={{ color: statusColor }} aria-hidden="true" />
      ) : null}
    </span>
  );
});

export type AvatarGroupProps = Omit<HTMLAttributes<HTMLSpanElement>, "className"> & {
  size?: AvatarSize;
  className?: string;
  children?: ReactNode;
};

/** Overlapping row of avatars. */
export const AvatarGroup = forwardRef<HTMLSpanElement, AvatarGroupProps>(function AvatarGroup(
  { size = "md", className, children, ...rest },
  ref,
) {
  return (
    <span ref={ref} className={cx("avatar-group", sizeClass(size), className)} {...rest}>
      {children}
    </span>
  );
});

export type AvatarMoreProps = Omit<HTMLAttributes<HTMLSpanElement>, "className"> & {
  className?: string;
  children?: ReactNode;
};

/** Trailing "+N" tile inside an `AvatarGroup`. */
export const AvatarMore = forwardRef<HTMLSpanElement, AvatarMoreProps>(function AvatarMore(
  { className, children, ...rest },
  ref,
) {
  return (
    <span ref={ref} className={cx("avatar-more", className)} {...rest}>
      {children}
    </span>
  );
});
