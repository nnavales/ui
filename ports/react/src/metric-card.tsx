import { forwardRef, useRef } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { MetricCard as MetricCardEngine } from "../../../system/dist/esm/components/metric-card/metric-card.js";
import type { MetricCardController } from "../../../system/dist/esm/components/metric-card/metric-card.js";
import type { ElementController } from "../../../system/dist/esm/internal/component.js";
import { cx, useUiComponent } from "./internal.js";
import { Badge } from "./badge.js";

export type { MetricCardController };

export type MetricCardProps = Omit<HTMLAttributes<HTMLDivElement>, "className"> & {
  title: ReactNode;
  value: ReactNode;
  /** Icon node rendered in the media slot of the header. */
  icon?: ReactNode;
  /** Header action controls. Buttons may carry their own `data-action`. */
  actions?: ReactNode;
  /** Delta value shown in the trend badge (e.g. "+12%"). */
  change?: ReactNode;
  /** Context text next to the change badge (e.g. "vs last month"). */
  changeLabel?: ReactNode;
  trend?: "up" | "down";
  footer?: ReactNode;
  inverse?: boolean;
  size?: "sm";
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
    changeLabel,
    trend,
    footer,
    inverse = false,
    size,
    className,
    ...rest
  },
  ref,
) {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useUiComponent(hostRef, MetricCardEngine, {
    controllerRef: ref ?? undefined,
  });

  return (
    <div
      ref={hostRef}
      className={cx(
        "metric-card",
        size === "sm" && "metric-card-sm",
        className,
      )}
      {...rest}
    >
      <div className="metric-card-header">
        {icon ? <span className="metric-card-icon">{icon}</span> : null}
        <span className="metric-card-title">{title}</span>
        {actions ? <div className="metric-card-actions">{actions}</div> : null}
      </div>
      <div className="metric-card-value">{value}</div>
      {change ? (
        <div className="metric-card-change">
          <Badge
            custom={trend !== undefined}
            style={trend ? { color: trend === "up" ? (inverse ? "var(--destructive)" : "var(--success)") : (inverse ? "var(--success)" : "var(--destructive)") } : undefined}
          >
            {trend === "up" ? "↑ " : trend === "down" ? "↓ " : null}{change}
          </Badge>
          {changeLabel ? <span className="metric-card-change-label">{changeLabel}</span> : null}
        </div>
      ) : null}
      {footer ? <div className="metric-card-footer">{footer}</div> : null}
    </div>
  );
});
