<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";
  import type { Snippet } from "svelte";
  import type { ElementController } from "../../../system/dist/esm/internal/component.js";
  import type {
    MetricCardActionDetail,
    MetricCardController,
  } from "../../../system/dist/esm/components/metric-card/metric-card.js";

  export type { MetricCardActionDetail, MetricCardController };

  export interface MetricCardProps extends Omit<HTMLAttributes, "class"> {
    title: Snippet | string;
    value: Snippet | string;
    /** Icon node rendered in the media slot of the header. */
    icon?: Snippet | string;
    /** Header action controls. Buttons may carry their own `data-action`. */
    actions?: Snippet;
    change?: Snippet | string;
    trend?: "up" | "down";
    error?: Snippet | string;
    footer?: Snippet;
    accent?: boolean;
    inverse?: boolean;
    /** When set, the whole card acts as a button with this action name. */
    action?: string;
    onAction?: (detail: MetricCardActionDetail) => void;
    controller?: ElementController<MetricCardController, HTMLElement>;
    class?: string;
  }
</script>

<script lang="ts">
  import { MetricCard as MetricCardEngine } from "../../../system/dist/esm/components/metric-card/metric-card.js";
  import { createUiAction, cx } from "./internal.js";

  let {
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
    controller = $bindable(undefined),
    class: className,
    "aria-label": ariaLabel,
    ...rest
  }: MetricCardProps = $props();

  const mount = createUiAction(MetricCardEngine);
  const remountKey = $derived(`${action !== undefined}:${ariaLabel ?? ""}`);
</script>

<div
  class={cx(
    "metric-card",
    accent && "metric-card-accent",
    inverse && "metric-card-inverse",
    className,
  )}
  data-action={action}
  aria-label={ariaLabel}
  use:mount={{
    events: { metriccardaction: onAction },
    onController: (c) => {
      controller = c;
    },
    remountKey,
  }}
  {...rest}
>
  <div class="metric-card-header">
    {#if icon}
      <span class="metric-card-media">
        {#if typeof icon === "string"}{icon}{:else}{@render icon()}{/if}
      </span>
    {/if}
    <span class="metric-card-title">
      {#if typeof title === "string"}{title}{:else}{@render title()}{/if}
    </span>
    {#if actions}
      <div class="metric-card-actions">{@render actions()}</div>
    {/if}
  </div>
  <div class="metric-card-value">
    {#if typeof value === "string"}{value}{:else}{@render value()}{/if}
  </div>
  {#if error}
    <div class="metric-card-error">
      {#if typeof error === "string"}{error}{:else}{@render error()}{/if}
    </div>
  {:else if change}
    <div class={cx("metric-card-change", trend && `metric-card-trend-${trend}`)}>
      {#if typeof change === "string"}{change}{:else}{@render change()}{/if}
    </div>
  {/if}
  {#if footer}
    <div class="metric-card-footer">{@render footer()}</div>
  {/if}
</div>
