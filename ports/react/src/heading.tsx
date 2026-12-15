import { forwardRef } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "./internal.js";

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

export type HeadingProps = Omit<HTMLAttributes<HTMLElement>, "className"> & {
  level?: HeadingLevel;
  className?: string;
  children?: ReactNode;
};

/** Typography heading from the library scale. */
export const Heading = forwardRef<HTMLElement, HeadingProps>(function Heading(
  { level = 2, className, children, ...rest },
  ref,
) {
  const classes = cx(`heading-${level}`, className);
  switch (level) {
    case 1:
      return <h1 ref={ref as never} className={classes} {...rest}>{children}</h1>;
    case 3:
      return <h3 ref={ref as never} className={classes} {...rest}>{children}</h3>;
    case 4:
      return <h4 ref={ref as never} className={classes} {...rest}>{children}</h4>;
    case 5:
      return <h5 ref={ref as never} className={classes} {...rest}>{children}</h5>;
    case 6:
      return <h6 ref={ref as never} className={classes} {...rest}>{children}</h6>;
    default:
      return <h2 ref={ref as never} className={classes} {...rest}>{children}</h2>;
  }
});
