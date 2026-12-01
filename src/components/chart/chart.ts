import type { CardOptions, CardController } from "./chart-chrome.js";
import { getPeer, resolveToken } from "../../internal/environments.js";
import { mountCard, renderCard, open as openCard, close as closeCard, update as updateCard } from "./chart-chrome.js";
import { catalog, type ChartCatalog as RegistryCatalog } from "./catalog-registry.js";
import { register as registerCore1 } from "./catalog-core-1.js";
import { register as registerCore2 } from "./catalog-core-2.js";
import { register as registerAdvanced } from "./catalog-advanced.js";
import { createComponent, type ComponentApi } from "../../internal/component.js";

export { mountCard } from "./chart-chrome.js";

type OptionPrimitive = string | number | boolean | null | undefined;
type OptionFn = (...args: unknown[]) => unknown;
type OptionValue = OptionPrimitive | OptionValue[] | OptionObject | OptionFn;

export interface OptionObject {
 [key: string]: OptionValue;
}

export interface ChartOption extends OptionObject {
 title?: OptionValue;
 tooltip?: OptionValue;
 legend?: OptionValue;
 series?: OptionValue;
 xAxis?: OptionValue;
 yAxis?: OptionValue;
 grid?: OptionValue;
}

export type ChartData = Record<string, unknown>;
type Tokens = Record<string, string>;
type ScopedTokens = Tokens & { palette?: string[] };
export type TokenOverrides = Record<string, string>;

export interface EChartsInstance {
 getOption(): ChartOption;
 setOption(option: ChartOption, notMerge?: boolean): void;
 dispatchAction(action: { type: string; name?: string }): void;
 resize(): void;
 dispose(): void;
}

interface EChartsLib {
 init(el: HTMLElement, theme: null, opts: { renderer: string }): EChartsInstance;
}

export interface ChartController {
 element: HTMLElement;
 chart: EChartsInstance;
 update(next: ChartOption): void;
 resize(): void;
 destroy(): void;
}


export type ChartCanvas = HTMLElement;

type ChartUI = {
 baseOption(): ChartOption;
 tooltipBase(): OptionObject;
 axisBase(): OptionObject;
 categoryAxis(data: OptionValue[] | null | undefined): OptionObject;
 valueAxis(max?: number | string | null): OptionObject;
 legend(names: OptionValue[] | null | undefined): OptionObject;
 tooltipRow(color: OptionValue, label: unknown, value: unknown): string;
 tooltipRows(rows: string[], header?: unknown): string;
 resolveColor(value: unknown): unknown;
 radius(): number;
 palette(): string[] | null;
 charts(count: number): string[];
};

const getCatalog = (): RegistryCatalog => catalog;

const TOKEN_MAP: Record<string, string> = {
 rose: "--accent-rose",
 blue: "--accent-blue",
 sky: "--accent-sky",
 cyan: "--accent-cyan",
 green: "--accent-green",
 lilac: "--accent-lilac",
 yellow: "--accent-yellow",
 orange: "--accent-orange",
 red: "--accent-red",
 // Categorical series read the palette directly in hue order; no chart tokens.
 chart1: "--accent-blue", chart2: "--accent-lilac", chart3: "--accent-rose",
 chart4: "--accent-red", chart5: "--accent-orange", chart6: "--accent-yellow",
 chart7: "--accent-green", chart8: "--accent-cyan", chart9: "--accent-sky",
 foreground: "--foreground", mutedForeground: "--muted-foreground",
 accent: "--accent", success: "--success", destructive: "--destructive",
 bg: "--bg", surface: "--surface", border: "--border", hover: "--hover",
 fontFamily: "--font-sans", radius: "--radius", shadowMd: "--shadow",
};
const SIZE_TOKENS: Record<string, string> = { fontSizeXs: "--text-xs", fontSizeSm: "--text-sm" };
const CSS_VAR_TO_KEY = new Map<string, string>();
for (const [key, cssVar] of Object.entries(TOKEN_MAP)) CSS_VAR_TO_KEY.set(cssVar, key);

function toPx(value: unknown, root: number): string {
 const text = String(value || "").trim();
 if (!text) return "12px";
 if (text.endsWith("px")) return text;
 if (text.endsWith("rem") || text.endsWith("em")) return parseFloat(text) * root + "px";
 return text;
}

function readTokens(): Tokens {
 const style = getComputedStyle(document.documentElement);
 const get = (name: string): string => style.getPropertyValue(name).trim();
 const root = parseFloat(style.fontSize) || 16;
 const result: Tokens = {};
 Object.entries(TOKEN_MAP).forEach(([key, cssVar]) => {
 // Colors may be aliases (var(--accent-blue)); resolve them before handing
 // them to ECharts, which cannot parse CSS custom-property syntax.
 result[key] = resolveToken(cssVar, "color") || get(cssVar);
 });
 result.radius = resolveToken("--radius", "font-size") || result.radius;
 result.shadowMd = resolveToken("--shadow", "box-shadow") || result.shadowMd;
 Object.entries(SIZE_TOKENS).forEach(([key, cssVar]) => {
 result[key] = toPx(resolveToken(cssVar, "font-size") || get(cssVar), root);
 });
 return result;
}

let tokens: Tokens = readTokens();
let scopedTokens: ScopedTokens | null = null;
const renderedCanvases = new Set<HTMLElement>();

interface CanvasState {
 source: ChartOption;
 chart: EChartsInstance | null;
 detachTimer: ReturnType<typeof setTimeout> | null;
 observer: ResizeObserver | null;
}
const canvasStates = new WeakMap<HTMLElement, CanvasState>();

function refreshTokens(): Tokens {
 tokens = readTokens();
 refreshCharts();
 return tokens;
}

function resolveColor(value: unknown): unknown {
 const active = scopedTokens || tokens;
 if (typeof value !== "string") return value;
 if (active[value] !== undefined) return active[value];
 if (value.startsWith("var(")) {
 const cssVar = value.slice(4, -1).trim();
 const name = CSS_VAR_TO_KEY.get(cssVar);
 return name ? active[name] : value;
 }
 return value;
}

function tooltipBase(): OptionObject {
 const t = scopedTokens || tokens;
 return {
 trigger: "axis",
 backgroundColor: t.surface,
 borderColor: "transparent",
 borderWidth: 0,
 padding: [8, 12],
 textStyle: { color: t.foreground, fontSize: 12, fontFamily: t.fontFamily },
 extraCssText: `border-radius: ${t.radius}; box-shadow: ${t.shadowMd};`,
 axisPointer: { type: "line", lineStyle: { color: t.border, type: "dashed" } },
 };
}

function axisBase(): OptionObject {
 return {
 axisLine: { lineStyle: { color: tokens.border } },
 axisTick: { show: false },
 axisLabel: { color: tokens.mutedForeground, fontSize: 11, fontFamily: tokens.fontFamily },
 };
}

function categoryAxis(data: OptionValue[] | null | undefined): OptionObject {
 return Object.assign({ type: "category", data: data || [] }, axisBase());
}

function valueAxis(max?: number | string | null): OptionObject {
 const axis = Object.assign({ type: "value" }, axisBase(), {
 splitLine: { lineStyle: { color: tokens.border, type: "dashed" } },
 });
 if (max != null) axis.max = max;
 return axis;
}

function legend(names: OptionValue[] | null | undefined): OptionObject {
 return {
 top: 0,
 right: 0,
 icon: "roundRect",
 itemWidth: 8,
 itemHeight: 8,
 itemGap: 12,
 textStyle: { color: tokens.mutedForeground, fontSize: 11, fontFamily: tokens.fontFamily },
 data: names,
 inactiveColor: tokens.border,
 };
}

const ESCAPES: Record<string, string> = {
 "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
};
const escapeHtml = (value: unknown): string =>
 String(value ?? "").replace(/[&<>"']/g, (char) => ESCAPES[char] ?? char);

const safeColor = (value: OptionValue): OptionValue =>
 /^(#[0-9a-fA-F]{3,8}|(rgb|rgba|hsl|hsla)\([0-9.,%\s]+\)|[a-zA-Z]+|var\(--[a-zA-Z0-9-]+\))$/.test(String(value || ""))
 ? value : "transparent";

function tooltipRow(color: OptionValue, label: unknown, value: unknown): string {
 const dot = `<span style="display:inline-block;width:8px;height:8px;border-radius:2px;background:${safeColor(color)};margin-right:6px"></span>`;
 return `<div style="display:flex;align-items:center;gap:4px;margin-top:2px;font-size:12px">${dot}${escapeHtml(label)}: <b>${escapeHtml(value)}</b></div>`;
}

function radius(): number {
 return parseFloat(tokens.radius) || 8;
}

function tooltipRows(rows: string[], header?: unknown): string {
 return (header ? `<div style="font-size:${tokens.fontSizeXs};color:${tokens.mutedForeground};margin-bottom:4px">${escapeHtml(header)}</div>` : "") +
 rows.filter(Boolean).join("");
}

function baseOption(): ChartOption {
 return {
 backgroundColor: "transparent",
 animationDuration: 600,
 animationEasing: "cubicOut",
 textStyle: { fontFamily: tokens.fontFamily, fontSize: 11, color: tokens.mutedForeground },
 grid: { top: 28, left: 8, right: 12, bottom: 8, containLabel: true },
 tooltip: tooltipBase(),
 };
}

function isObject(value: unknown): value is OptionObject {
 return typeof value === "object" && value !== null && !Array.isArray(value);
}

function seriesColor(series: OptionObject, name: unknown): OptionValue | null {
 if (isObject(series.itemStyle) && series.itemStyle.color) return series.itemStyle.color;
 const data = Array.isArray(series.data) ? series.data : [];
 const match = data.find((item) => isObject(item) && item.name === name) ?? data[0];
 if (isObject(match) && isObject(match.itemStyle)) return match.itemStyle.color ?? null;
 return null;
}

function normalizeLegend(option: ChartOption): void {
 const legends: OptionObject[] = Array.isArray(option.legend)
 ? option.legend.filter(isObject)
 : (isObject(option.legend) ? [option.legend] : []);
 const seriesList = Array.isArray(option.series) ? option.series : [];
 if (!legends.length || !seriesList.length) return;

 const seriesColors = new Map<unknown, OptionValue>();
 const datumColors = new Map<unknown, OptionValue>();
 seriesList.forEach((seriesValue) => {
 if (!isObject(seriesValue)) return;
 if (seriesValue.name && !seriesColors.has(seriesValue.name)) {
 const color = seriesColor(seriesValue, seriesValue.name);
 if (color) seriesColors.set(seriesValue.name, color);
 }
 const data = Array.isArray(seriesValue.data) ? seriesValue.data : [];
 data.forEach((item) => {
 if (isObject(item) && item.name && isObject(item.itemStyle) && item.itemStyle.color &&
 !datumColors.has(item.name)) {
 datumColors.set(item.name, item.itemStyle.color);
 }
 });
 });
 const colors = new Map([...datumColors, ...seriesColors]);

 legends.forEach((entry) => {
 entry.icon = "roundRect";
 entry.itemWidth = 8;
 entry.itemHeight = 8;
 if (!Array.isArray(entry.data)) return;
 entry.data = entry.data.map((item) => {
 const name = typeof item === "string" ? item : (isObject(item) ? item.name : undefined);
 const color = colors.get(name);
 if (!color) return item;
 const solid = String(color).replace(/^(#[0-9a-f]{6})[0-9a-f]{2}$/i, "$1");
 const base: OptionObject = typeof item === "string" ? { name } : (isObject(item) ? { ...item } : { name });
 base.itemStyle = { color: solid };
 return base;
 });
 });
}

function isChartController(value: unknown): value is ChartController {
 if (!isObject(value)) return false;
 return typeof value.element !== "undefined" &&
 typeof value.update === "function" &&
 typeof value.resize === "function" &&
 typeof value.destroy === "function";
}

function titleLabel(opt: ChartOption): string {
 const title = opt.title;
 if (Array.isArray(title)) {
 const first = title[0];
 return isObject(first) && typeof first.text === "string" ? first.text : "";
 }
 return isObject(title) && typeof title.text === "string" ? title.text : "";
}

function teardownCanvas(canvas: HTMLElement): void {
 const state = canvasStates.get(canvas);
 if (!state) return;
 if (state.detachTimer) {
 clearTimeout(state.detachTimer);
 state.detachTimer = null;
 }
 if (state.observer) {
 state.observer.disconnect();
 state.observer = null;
 }
 if (state.chart) {
 state.chart.dispose();
 state.chart = null;
 }
 canvasStates.delete(canvas);
 renderedCanvases.delete(canvas);
}

const CHART_SELECTOR = ".chart-canvas";
const pendingRender = new WeakMap<HTMLElement, ChartOption | null>();

const component = createComponent<HTMLElement, ChartController>(
 CHART_SELECTOR,
 (canvas) => {
 const pending = pendingRender.get(canvas) ?? null;
 pendingRender.delete(canvas);
 return mountCanvas(canvas, pending ?? canvasStates.get(canvas)?.source ?? null);
 },
);

function mountCanvas(canvas: HTMLElement, opt: ChartOption | null): ChartController {
 const echarts = getPeer<EChartsLib>("echarts");
 if (typeof echarts === "undefined") {
 canvas.textContent = "ECharts unavailable";
 throw new Error("ECharts unavailable");
 }

 teardownCanvas(canvas);
 const option = opt || {};
 normalizeLegend(option);
 const chart = echarts.init(canvas, null, { renderer: "svg" });
 chart.setOption(option, true);
 const state: CanvasState = { source: option, chart, detachTimer: null, observer: null };
 canvasStates.set(canvas, state);
 renderedCanvases.add(canvas);

 // Consumers should call destroy() when removing a chart element so the
 // ECharts instance and this observer are released. As a fallback, a detach
 // starts a short grace period so a transient DOM move can be reversed;
 // only a chart still detached when it expires is disposed.
 const clearDetachTimer = (): void => {
 if (state.detachTimer) {
 clearTimeout(state.detachTimer);
 state.detachTimer = null;
 }
 };
 const observer = new ResizeObserver(() => {
 if (canvas.isConnected) {
 clearDetachTimer();
 chart.resize();
 } else if (!state.detachTimer) {
 state.detachTimer = setTimeout(() => {
 state.detachTimer = null;
 if (!canvas.isConnected && canvasStates.get(canvas)?.chart === chart) component.destroy(canvas);
 }, 1000);
 }
 });
 observer.observe(canvas);
 state.observer = observer;

 return {
 element: canvas,
 chart,
 update(next: ChartOption) { chart.setOption(next, true); },
 resize() { chart.resize(); },
 destroy() { teardownCanvas(canvas); },
 };
}

function render(el: HTMLElement | null | undefined, option?: ChartOption | null): ChartController | null {
 if (!el) return null;
 const canvas = el;
 const opt = option || {};
 if (!canvas.hasAttribute("role")) canvas.setAttribute("role", "img");
 if (!canvas.hasAttribute("aria-label")) {
 const label = titleLabel(opt);
 if (label) canvas.setAttribute("aria-label", String(label));
 }
 const echarts = getPeer<EChartsLib>("echarts");
 if (typeof echarts === "undefined") {
 canvas.textContent = "ECharts unavailable";
 return null;
 }

 component.destroy(canvas);
 teardownCanvas(canvas);
 canvas.classList.add(CHART_SELECTOR.slice(1));
 pendingRender.set(canvas, opt);
 return component.init(canvas)[0] ?? null;
}

let destroyingCharts = false;

function destroy(root: ParentNode | null | undefined = document): void {
 if (!root || destroyingCharts) return;
 destroyingCharts = true;
 try {
 component.destroy(root);
 } finally {
 destroyingCharts = false;
 }
}

function validate(id: string | null | undefined, data: unknown): string | null {
 const preset = getCatalog()[id ?? ""];
 if (!preset) return `Unknown chart: ${id}`;
 const keys = preset.dataKeys || [];
 const bag: ChartData = isRecord(data) ? data : {};
 const missing = keys.filter((key) => data == null || bag[key] === undefined);
 if (missing.length) return `Missing data for ${id}: ${missing.join(", ")}`;
 const empty = keys.filter((key) => Array.isArray(bag[key]) && bag[key].length === 0);
 return empty.length ? `Empty data for ${id}: ${empty.join(", ")}` : null;
}

function isRecord(value: unknown): value is ChartData {
 return typeof value === "object" && value !== null;
}

// Internal: paints a catalog preset into a canvas element.
function paintPreset(
 el: HTMLElement,
 id: string | null | undefined,
 data: unknown,
 colors?: TokenOverrides | null,
 palette?: string[] | null,
): ChartController | null {
 const preset = getCatalog()[id ?? ""];
 if (!preset) return null;
 const error = validate(id, data);
 if (error) throw new Error(error);
 const previous = scopedTokens;
 scopedTokens = (colors || palette) ? Object.assign({}, tokens, colors || {}) : null;
 if (scopedTokens && palette) scopedTokens.palette = palette;
 try {
 const result = preset.render(el, isRecord(data) ? data : {});
 return isChartController(result) ? result : null;
 } finally {
 scopedTokens = previous;
 }
}

export function createChart(option?: ChartOption | null): HTMLElement {
 const el = document.createElement("div");
 el.className = "chart-canvas";
 render(el, option);
 return el;
}

export function mountChart(container: HTMLElement | null, option?: ChartOption | null): ChartController | null {
 if (!container) return null;
 const el = createChart(option);
 container.appendChild(el);
 return component.of(el) ?? render(el, option);
}

function refreshCharts(): void {
 [...renderedCanvases].forEach((el) => {
 if (!el.isConnected || !canvasStates.get(el)?.chart) return;
 render(el, canvasStates.get(el)?.source ?? null);
 });
}

export type ChartApi = ComponentApi<HTMLElement, ChartController> & {
 render: typeof render;
 mountCard: typeof mountCard;
 mountChart: typeof mountChart;
 createChart: typeof createChart;
 destroy: (root?: ParentNode | null) => void;
 validate: typeof validate;
 refreshTokens: typeof refreshTokens;
 open: typeof openCard;
 close: typeof closeCard;
 update: typeof updateCard;
 catalog: RegistryCatalog;
 tokens: Tokens;
 ui: ChartUI;
};

export const Chart: ChartApi = Object.assign(component, {
 render,
 mountCard,
 mountChart,
 createChart,
 destroy,
 validate,
 refreshTokens,
 paintPreset,
 open: openCard,
 close: closeCard,
 update: updateCard,
 get catalog(): RegistryCatalog { return getCatalog(); },
 get tokens(): Tokens { return scopedTokens || tokens; },
 ui: {
 baseOption, tooltipBase, axisBase, categoryAxis, valueAxis,
 legend, tooltipRow, tooltipRows, resolveColor, radius,
 palette(): string[] | null { return (scopedTokens && scopedTokens.palette) || null; },
 charts(count: number): string[] {
 const active = scopedTokens || tokens;
 return [1, 2, 3, 4, 5, 6, 7, 8, 9]
 .map((n) => active["chart" + n]).slice(0, count);
 },
 },
});

export const ChartCatalog = catalog;

registerCore1(Chart);
registerCore2(Chart);
registerAdvanced(Chart);
