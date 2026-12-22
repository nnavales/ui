<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";
  import { Chart as ChartEngineModule } from "../../../system/dist/esm/components/chart/chart.js";
  import { ChartCatalog } from "../../../system/dist/esm/components/chart/chart.js";

  export type {
    ChartCommonOptions,
    ChartConfig,
    ChartConfigPatch,
    ChartControlChange,
    ChartController,
    ChartData,
    ChartOption,
    TokenOverrides,
  } from "../../../system/dist/esm/components/chart/chart.js";

  export { ChartCatalog };

  /** Imperative helpers from the engine, for non-component construction. Prefer the `Chart` component. */
  export const createChart = ChartEngineModule.create;
  export const mountChart = ChartEngineModule.mount;

  export interface ChartProps extends Omit<HTMLAttributes, "class"> {
    config: ChartConfig;
    /** Inline style applied to the chart canvas element after mount, for example a minHeight. */
    canvasStyle?: string;
    controller?: import("../../../system/dist/esm/components/chart/chart.js").ChartController | null;
    class?: string;
  }
</script>

<script lang="ts">
  import type { ChartConfig, ChartControlChange, ChartController } from "../../../system/dist/esm/components/chart/chart.js";
  import { Chart as ChartEngine } from "../../../system/dist/esm/components/chart/chart.js";
  import { untrack } from "svelte";
  import { cx, loadPeerModule } from "./internal.js";

  let {
    config,
    canvasStyle,
    controller = $bindable(undefined),
    class: className,
    ...rest
  }: ChartProps = $props();

  const serializeConfig = (value: ChartConfig): string | null => {
    try {
      return (
        JSON.stringify(value, (key, entry: unknown) =>
          key === "onControlChange" ? undefined : entry,
        ) ?? null
      );
    } catch {
      return null;
    }
  };

  const hasChrome = (value: ChartConfig | undefined): boolean =>
    !!value && (
      value.title !== undefined ||
      value.description !== undefined ||
      value.legend === true ||
      value.expand === true ||
      (value.controls !== undefined && value.controls.length > 0) ||
      value.card === true
    );

  const chrome = $derived(hasChrome(config));

  let host: HTMLDivElement | null = $state(null);
  let previousConfig: ChartConfig = untrack(() => config);
  let serializedConfig: string | null = untrack(() => serializeConfig(config));
  let latestOnControlChange = untrack(() => config.onControlChange);

  $effect.pre(() => {
    latestOnControlChange = config.onControlChange;
  });

  const stableOnControlChange = (change: ChartControlChange) =>
    latestOnControlChange?.(change);

  $effect(() => {
    if (!host) return;
    let cancelled = false;
    let instance: ChartController | null = null;

    void loadPeerModule("@nnavales/ui/echarts.js", "echarts").then(() => {
      if (cancelled || !host?.isConnected) return;
      instance = ChartEngine.mount(host, {
        ...previousConfig,
        onControlChange: stableOnControlChange,
      });
      if (instance && canvasStyle) instance.canvas.style.cssText += canvasStyle;
      controller = instance;
    });

    return () => {
      cancelled = true;
      instance?.destroy();
      instance?.element?.remove();
      controller = undefined;
    };
  });

  $effect(() => {
    if (!controller || config === previousConfig) return;
    previousConfig = config;
    const serialized = serializeConfig(config);
    if (serialized !== null && serialized === serializedConfig) return;
    serializedConfig = serialized;
    controller.update({ ...config, onControlChange: stableOnControlChange });
    if (canvasStyle) controller.canvas.style.cssText += canvasStyle;
  });
</script>

{#key chrome ? "card" : "bare"}
  <div bind:this={host} class={cx(className)} {...rest}></div>
{/key}
