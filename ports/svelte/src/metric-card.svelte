<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";
  import type { Snippet } from "svelte";
  import type { ElementController } from "../../../system/dist/esm/internal/component.js";
  import type { MetricCardController } from "../../../system/dist/esm/components/metric-card/metric-card.js";

  export type { MetricCardController };

  export interface MetricCardProps extends Omit<HTMLAttributes, "class"> {
    title: Snippet | string;
    value: Snippet | string;
    /** Icon node rendered in the media slot of the header. */
    icon?: Snippet | string;
    /** Header action controls. Buttons may carry their own `data-action`. */
    actions?: Snippet;
    /** Delta value shown in the trend badge (e.g. "+12%"). */
    change?: Snippet | string;
    /** Context text next to the change badge (e.g. "vs last month"). */
    changeLabel?: Snippet | string;
    trend?: "up" | "down";
    footer?: Snippet | string;
    inverse?: boolean;
    size?: "sm";
    controller?: ElementController<MetricCardController, HTMLElement>;
    class?: string;
  }
</script>

<script lang="ts">
  import { MetricCard as MetricCardEngine } from "../../../system/dist/esm/components/metric-card/metric-card.js";
  import { createUiAction, cx } from "./internal.js";
  import Badge from "./badge.svelte";

  let {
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
    controller = $bindable(undefined),
    class: className,
    ...rest
  }: MetricCardProps = $props();

  const mount = createUiAction(MetricCardEngine);
</script>

<div
  class={cx(
    "metric-card",
    size === "sm" && "metric-card-sm",
    inverse && "metric-card-inverse",
    className,
  )}
  use:mount={{
    onController: (c) => {
      controller = c;
    },
  }}
  {...rest}
>
  <div class="metric-card-header">
    {#if icon}
      <span class="metric-card-icon">
        {#if typeof icon === "string"}{icon}{:else}{@render icon()}{/if}
      </span>
    {/if}
    <span class="metric-card-title">
      {#if typeof title === "string"}{title}{:else}{@render title()}{/if}
    </span>
    {#if actions}
      <div class="metric-card-actions">{#if typeof actions === "string"}{actions}{:else}{@render actions()}{/if}</div>
    {/if}
  </div>
  <div class="metric-card-value">
    {#if typeof value === "string"}{value}{:else}{@render value()}{/if}
  </div>
  {#if change}
    <div class="metric-card-change">
      <Badge
        custom={trend !== undefined}
        style={trend ? `color: ${trend === "up" ? (inverse ? "var(--destructive)" : "var(--success)") : (inverse ? "var(--success)" : "var(--destructive)")}` : undefined}
      >
        {#if trend === "up"}↑{" "}{:else if trend === "down"}↓{" "}{/if}{#if typeof change === "string"}{change}{:else}{@render change()}{/if}
      </Badge>
      {#if changeLabel}
        <span class="metric-card-change-label">{#if typeof changeLabel === "string"}{changeLabel}{:else}{@render changeLabel()}{/if}</span>
      {/if}
    </div>
  {/if}
  {#if footer}
    <div class="metric-card-footer">{#if typeof footer === "string"}{footer}{:else}{@render footer()}{/if}</div>
  {/if}
</div>
