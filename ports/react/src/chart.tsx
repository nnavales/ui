import { forwardRef, useRef } from "react";
import type { CSSProperties, HTMLAttributes } from "react";
import { Chart as ChartEngine } from "../../../system/dist/esm/components/chart/chart.js";
import { ChartCatalog } from "../../../system/dist/esm/components/chart/chart.js";
import type {
  ChartCommonOptions,
  ChartConfig,
  ChartConfigPatch,
  ChartControlChange,
  ChartController,
  ChartData,
  ChartOption,
  TokenOverrides,
} from "../../../system/dist/esm/components/chart/chart.js";
import {
  assignControllerRef,
  cx,
  loadPeerModule,
  useIsomorphicLayoutEffect,
} from "./internal.js";

export type {
  ChartCommonOptions,
  ChartConfig,
  ChartConfigPatch,
  ChartControlChange,
  ChartController,
  ChartData,
  ChartOption,
  TokenOverrides,
};
export { ChartCatalog };

/** Imperative helpers from the engine, for non-JSX construction. Prefer the `Chart` component. */
export const createChart = ChartEngine.create;
export const mountChart = ChartEngine.mount;

export type ChartProps = Omit<HTMLAttributes<HTMLDivElement>, "className"> & {
  config: ChartConfig;
  /** Inline styles applied to the chart canvas element after mount, for example a minHeight. */
  canvasStyle?: CSSProperties;
  className?: string;
};

/**
 * Content snapshot of a config for change detection. Functions are
 * dropped by JSON encoding; onControlChange is excluded because the
 * wrapper already routes it through a stable proxy to the latest
 * callback, so a new callback identity must not repaint the chart.
 * Returns null for values that cannot be serialized (circular).
 */
const serializeConfig = (config: ChartConfig): string | null => {
  try {
    return (
      JSON.stringify(config, (key, value: unknown) =>
        key === "onControlChange" ? undefined : value,
      ) ?? null
    );
  } catch {
    return null;
  }
};

const hasChrome = (config: ChartConfig): boolean =>
  config.title !== undefined ||
  config.description !== undefined ||
  config.legend === true ||
  config.expand === true ||
  (config.controls !== undefined && config.controls.length > 0) ||
  config.card === true;

/**
 * ECharts chart mounted by the engine into an empty container.
 * Config changes are pushed through `controller.update`, except when
 * the card chrome appears or disappears, which needs a fresh mount.
 * Updates with content equal to the previous config are skipped, so
 * inline config objects do not repaint on unrelated re-renders.
 * The ref exposes the engine controller.
 */
export const Chart = forwardRef<ChartController | null, ChartProps>(function Chart(
  { config, canvasStyle, className, ...rest },
  ref,
) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<ChartController | null>(null);
  const previousConfigRef = useRef(config);
  const serializedConfigRef = useRef<string | null>(serializeConfig(config));
  const onControlChangeRef = useRef(config.onControlChange);

  useIsomorphicLayoutEffect(() => {
    onControlChangeRef.current = config.onControlChange;
  });

  const stableOnControlChange = useRef(
    (change: ChartControlChange) => onControlChangeRef.current?.(change),
  ).current;

  const chrome = hasChrome(config);

  useIsomorphicLayoutEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let cancelled = false;
    let controller: ChartController | null = null;

    void loadPeerModule("@nnavales/ui/echarts.js", "echarts").then(() => {
      if (cancelled || !host.isConnected) return;
      controller = ChartEngine.mount(host, {
        ...previousConfigRef.current,
        onControlChange: stableOnControlChange,
      });
      if (controller && canvasStyle) Object.assign(controller.canvas.style, canvasStyle);
      controllerRef.current = controller;
      assignControllerRef(ref ?? undefined, controller);
    });

    return () => {
      cancelled = true;
      controller?.destroy();
      controller?.element?.remove();
      controllerRef.current = null;
      assignControllerRef(ref ?? undefined, null);
    };
    // Mount once per chrome category. Config updates flow through
    // update() below. ref and the stable callback never change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chrome]);

  useIsomorphicLayoutEffect(() => {
    if (config === previousConfigRef.current) return;
    previousConfigRef.current = config;
    const serialized = serializeConfig(config);
    if (serialized !== null && serialized === serializedConfigRef.current) return;
    serializedConfigRef.current = serialized;
    controllerRef.current?.update({
      ...config,
      onControlChange: stableOnControlChange,
    });
    const controller = controllerRef.current;
    if (controller && canvasStyle) Object.assign(controller.canvas.style, canvasStyle);
  }, [config, stableOnControlChange]);

  return (
    <div
      key={chrome ? "card" : "bare"}
      ref={hostRef}
      className={cx(className)}
      {...rest}
    />
  );
});
