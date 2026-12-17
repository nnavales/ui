import { forwardRef, useRef } from "react";
import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import { ScrollArea as ScrollAreaEngine } from "../../../system/dist/esm/components/scroll-area/scroll-area.js";
import type { ScrollAreaHandle } from "../../../system/dist/esm/components/scroll-area/scroll-area.js";
import type { ElementController } from "../../../system/dist/esm/internal/component.js";
import { cx, useUiComponent } from "./internal.js";

export type { ScrollAreaHandle };

export type ScrollAreaProps = Omit<HTMLAttributes<HTMLDivElement>, "className"> & {
  orientation?: "vertical" | "horizontal";
  className?: string;
  children?: ReactNode;
};

/**
 * Scrollable region. The engine fills in the localized accessible name on mount when none is provided.
 */
export const ScrollArea = forwardRef<
  ElementController<ScrollAreaHandle, HTMLElement>,
  ScrollAreaProps
>(function ScrollArea(
  {
    orientation = "vertical",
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
      tabIndex={0}
      role="region"
      aria-orientation={orientation}
      className={cx("scroll-area", className)}
      style={mergedStyle}
      {...rest}
    >
      {children}
    </div>
  );
});
