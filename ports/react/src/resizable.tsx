import { forwardRef, useRef } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { Resizable as ResizableEngine } from "../../../system/dist/esm/components/resizable/resizable.js";
import type { ResizableController } from "../../../system/dist/esm/components/resizable/resizable.js";
import type { ElementController } from "../../../system/dist/esm/internal/component.js";
import { cx, useUiComponent } from "./internal.js";

export type { ResizableController };

export type ResizableGroupProps = Omit<HTMLAttributes<HTMLDivElement>, "className"> & {
  vertical?: boolean;
  className?: string;
  /** `ResizablePanel` and `ResizableHandle` children, alternating, starting and ending with a panel. */
  children?: ReactNode;
};

/**
 * Split panels with draggable handles. Sizes are uncontrolled and
 * owned by the engine after mount. The ref exposes the engine
 * controller, which only supports `destroy`.
 */
export const ResizableGroup = forwardRef<
  ElementController<ResizableController, HTMLElement>,
  ResizableGroupProps
>(function ResizableGroup({ vertical = false, className, children, ...rest }, ref) {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useUiComponent(hostRef, ResizableEngine, { controllerRef: ref ?? undefined });

  return (
    <div
      ref={hostRef}
      className={cx("resizable-group", vertical && "resizable-vertical", className)}
      {...rest}
    >
      {children}
    </div>
  );
});

export type ResizablePanelProps = Omit<HTMLAttributes<HTMLDivElement>, "className"> & {
  /** Initial percentage size. Read once at mount. */
  defaultSize?: number;
  className?: string;
  children?: ReactNode;
};

export const ResizablePanel = forwardRef<HTMLDivElement, ResizablePanelProps>(
  function ResizablePanel({ defaultSize, className, children, ...rest }, ref) {
    return (
      <div
        ref={ref}
        className={cx("resizable-panel", className)}
        data-default-size={defaultSize}
        {...rest}
      >
        {children}
      </div>
    );
  },
);

export type ResizableHandleProps = Omit<HTMLAttributes<HTMLDivElement>, "className"> & {
  /** Shows the grip affordance on the handle. */
  visible?: boolean;
  className?: string;
};

export const ResizableHandle = forwardRef<HTMLDivElement, ResizableHandleProps>(
  function ResizableHandle({ visible = true, className, ...rest }, ref) {
    return (
      <div
        ref={ref}
        className={cx(
          "resizable-handle",
          visible && "resizable-handle-visible",
          className,
        )}
        {...rest}
      />
    );
  },
);
