import { forwardRef, useRef } from "react";
import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import { ScrollArea as ScrollAreaEngine } from "../../../system/dist/esm/components/scroll-area/scroll-area.js";
import type { ScrollAreaHandle } from "../../../system/dist/esm/components/scroll-area/scroll-area.js";
import type { ElementController } from "../../../system/dist/esm/internal/component.js";
import { cx, useUiComponent } from "./internal.js";

export type { ScrollAreaHandle };

export type ScrollAreaProps = Omit<
  HTMLAttributes<HTMLDivElement>,
  "className" | "tabIndex" | "role"
> & {
  orientation?: "vertical" | "horizontal";
  tabIndex?: number;
  role?: string;
  className?: string;
  children?: ReactNode;
};

/**
 * Scrollable region. Overflow defaults are rendered by the wrapper so
 * orientation changes apply immediately; the engine fills in the
 * localized accessible name on mount when none is provided.
 */
export const ScrollArea = forwardRef<
  ElementController<ScrollAreaHandle, HTMLElement>,
  ScrollAreaProps
>(function ScrollArea(
  {
    orientation = "vertical",
    tabIndex = 0,
    role = "region",
    style,
    className,
    children,
    ...rest
  },
  ref,
) {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useUiComponent(hostRef, ScrollAreaEngine, { controllerRef: ref ?? undefined });

  const mergedStyle: CSSProperties = {
    overflowX: orientation === "horizontal" ? "auto" : undefined,
    overflowY: orientation === "vertical" ? "auto" : undefined,
    ...style,
  };

  return (
    <div
      ref={hostRef}
      tabIndex={tabIndex}
      role={role}
      className={cx("scroll-area", className)}
      style={mergedStyle}
      {...rest}
    >
      {children}
    </div>
  );
});
