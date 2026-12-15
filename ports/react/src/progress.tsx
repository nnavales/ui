import { forwardRef, useRef } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { Progress as ProgressEngine } from "../../../system/dist/esm/components/progress/progress.js";
import type {
  ProgressChangeDetail,
  ProgressController,
} from "../../../system/dist/esm/components/progress/progress.js";
import type { ElementController } from "../../../system/dist/esm/internal/component.js";
import { cx, useIsomorphicLayoutEffect, useUiComponent } from "./internal.js";

export type { ProgressChangeDetail, ProgressController };

export type ProgressProps = Omit<HTMLAttributes<HTMLDivElement>, "className"> & {
  /** Controlled value. When set, changes are synced through the engine controller. */
  value?: number;
  defaultValue?: number;
  max?: number;
  label?: ReactNode;
  showValue?: boolean;
  onValueChange?: (detail: ProgressChangeDetail) => void;
  className?: string;
};

/**
 * Progress bar with label and percentage output owned by the engine.
 * The ref exposes the engine controller (`getValue`/`setValue`).
 */
export const Progress = forwardRef<
  ElementController<ProgressController, HTMLElement>,
  ProgressProps
>(function Progress(
  {
    value,
    defaultValue = 0,
    max = 100,
    label,
    showValue = true,
    onValueChange,
    className,
    ...rest
  },
  ref,
) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<ElementController<ProgressController, HTMLElement> | null>(
    null,
  );

  useUiComponent(hostRef, ProgressEngine, {
    events: { progresschange: onValueChange },
    controllerRef: ref ?? undefined,
    onController: (controller) => {
      controllerRef.current = controller ?? null;
    },
    remountKey: max,
  });

  useIsomorphicLayoutEffect(() => {
    if (value === undefined) return;
    const controller = controllerRef.current;
    if (controller && controller.getValue() !== value) controller.setValue(value);
  }, [value]);

  const initialValue = value ?? defaultValue;
  return (
    <div ref={hostRef} className={cx("progress-wrapper", className)} {...rest}>
      {label !== undefined || showValue ? (
        <div className="progress-header">
          {label !== undefined ? <span className="progress-label">{label}</span> : null}
          {showValue ? (
            <span className="progress-value">
              {`${Math.round((initialValue / max) * 100)}%`}
            </span>
          ) : null}
        </div>
      ) : null}
      <progress className="progress" value={initialValue} max={max} />
    </div>
  );
});
