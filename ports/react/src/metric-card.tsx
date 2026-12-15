import { forwardRef, useRef } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { MetricCard as MetricCardEngine } from "../../../system/dist/esm/components/metric-card/metric-card.js";
import type {
  MetricCardActionDetail,
  MetricCardController,
} from "../../../system/dist/esm/components/metric-card/metric-card.js";
import type { ElementController } from "../../../system/dist/esm/internal/component.js";
import { cx, useUiComponent } from "./internal.js";

export type { MetricCardActionDetail, MetricCardController };

export type MetricCardProps = Omit<HTMLAttributes<HTMLDivElement>, "className"> & {
  title: ReactNode;
  value: ReactNode;
  /** Icon node rendered in the media slot of the header. */
  icon?: ReactNode;
  /** Header action controls. Buttons may carry their own `data-action`. */
  actions?: ReactNode;
  change?: ReactNode;
  trend?: "up" | "down";
  error?: ReactNode;
  footer?: ReactNode;
  accent?: boolean;
  inverse?: boolean;
  /** When set, the whole card acts as a button with this action name. */
  action?: string;
  onAction?: (detail: MetricCardActionDetail) => void;
  className?: string;
};

/**
 * Metric summary card. Click handling is delegated by the engine, so
 * dynamically rendered action buttons keep working. The ref exposes
 * the engine controller.
 */
export const MetricCard = forwardRef<
  ElementController<MetricCardController, HTMLElement>,
  MetricCardProps
>(function MetricCard(
  {
    title,
    value,
    icon,
    actions,
    change,
    trend,
    error,
    footer,
    accent = false,
    inverse = false,
    action,
    onAction,
    className,
    "aria-label": ariaLabel,
    ...rest
  },
  ref,
) {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useUiComponent(hostRef, MetricCardEngine, {
    events: { metriccardaction: onAction },
    controllerRef: ref ?? undefined,
    remountKey: `${action !== undefined}:${ariaLabel ?? ""}`,
  });

  return (
    <div
      ref={hostRef}
      className={cx(
        "metric-card",
        accent && "metric-card-accent",
        inverse && "metric-card-inverse",
        className,
      )}
      data-action={action}
      aria-label={ariaLabel}
      {...rest}
    >
      <div className="metric-card-header">
        {icon ? <span className="metric-card-media">{icon}</span> : null}
        <span className="metric-card-title">{title}</span>
        {actions ? <div className="metric-card-actions">{actions}</div> : null}
      </div>
      <div className="metric-card-value">{value}</div>
      {error ? (
        <div className="metric-card-error">{error}</div>
      ) : change ? (
        <div className={cx("metric-card-change", trend && `metric-card-trend-${trend}`)}>
          {change}
        </div>
      ) : null}
      {footer ? <div className="metric-card-footer">{footer}</div> : null}
    </div>
  );
});
