import type { ChartCardOptions, ChartCardController } from "./chart-chrome.js";
import { getPeer, loadPeer, resolveToken } from "../../internal/environments.js";
import { resolveLocale } from "../../internal/locale.js";
import { t } from "../../internal/i18n.js";
import { renderCard, cardComponent, CARD_SELECTOR, open as openCard, close as closeCard } from "./chart-chrome.js";
import { catalog, type ChartCatalog as RegistryCatalog } from "./catalog-registry.js";
import { register as registerCore1 } from "./catalog-core-1.js";
import { register as registerCore2 } from "./catalog-core-2.js";
import { register as registerAdvanced } from "./catalog-advanced.js";
import { createComponent, type ComponentApi } from "../../internal/component.js";
import { stylize, geometryOf, CHART_GEOMETRY_KEYS, type ChartGeometry } from "./chart-style.js";
import { findAll } from "../../internal/dom.js";

type OptionPrimitive = string | number | boolean | null | undefined;
type OptionFn = (...args: unknown[]) => unknown;
type OptionValue = OptionPrimitive | OptionValue[] | OptionObject | OptionFn;

interface OptionObject {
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
 /** Show data labels when supported by stylize (bar/pie). Default false. */
 showLabels?: boolean;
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
 canvas: HTMLElement;
 chart: EChartsInstance | null;
 update(patch: ChartConfigPatch): void;
 resize(): void;
 destroy(): void;
}

export interface CanvasController {
 element: HTMLElement;
 chart: EChartsInstance;
 update(option: ChartOption): void;
 resize(): void;
 destroy(): void;
}

export type ChartControlOption = {
 value: string | number;
 label?: string | number;
};

export type ChartControl = {
 id: string;
 label?: string;
 type?: "select" | "toggle" | string;
 value?: string | number | null;
 options?: ChartControlOption[];
};

export type ChartCommonOptions = {
 /** Card title. Passing it (or any other chrome option) adds the card header. */
 title?: string;
 /** Title alignment. Default: left. */
 titleAlign?: "left" | "center";
 description?: string;
 /** Render the interactive legend strip. */
 legend?: boolean;
 /** Add the fullscreen button. */
 expand?: boolean;
 /** Show data labels on series that support them (bar, pie). */
 labels?: boolean;
 /** Bar, column and box thickness (px or category percentage). Applies to bar presets, waterfall, candlestick, boxplot and histogram. */
 barWidth?: number | string;
 /** Line, area and radar stroke width in px. */
 lineWidth?: number;
 /** Point diameter in px. For bubble series, scales the largest bubble. */
 symbolSize?: number;
 /** Pie ring thickness in percentage points of the chart radius. */
 ringWidth?: number;
 /** Gauge arc thickness in px. */
 gaugeWidth?: number;
 /** Sankey node width in px. */
 nodeWidth?: number;
 /** Gap between adjacent shapes in px (funnel steps, treemap tiles, sankey nodes). */
 gapWidth?: number;
 /** Border width in px for outlined shapes (heatmap, map, treemap, boxplot, candlestick, funnel, pie, scatter). */
 borderWidth?: number;
 /** Override theme color tokens by name, e.g. { chart1: "#f00" }. */
 colors?: TokenOverrides | null;
 /** Replace the categorical palette. */
 palette?: string[] | null;
 /** Force or suppress the card surface. Chrome still depends on header options. */
 card?: boolean;
 /** Extra classes for the card root. */
 className?: string;
 controls?: ChartControl[];
 onControlChange?: (change: ChartControlChange) => ChartConfigPatch | void;
};

export type ChartPresetConfig = ChartCommonOptions & {
 preset: string;
 data: ChartData;
 option?: never;
};

export type ChartOptionConfig = ChartCommonOptions & {
 option: ChartOption;
 preset?: never;
 data?: never;
};

export type ChartConfig = ChartPresetConfig | ChartOptionConfig;
export type ChartConfigPatch = Partial<ChartPresetConfig> | Partial<ChartOptionConfig>;

export type ChartControlChange = {
 control: string | undefined;
 value: string | number | undefined;
 source: HTMLElement;
 config: ChartConfig;
};


export type ChartCanvas = HTMLElement;

type ChartUI = {
 baseOption(): ChartOption;
 tooltipBase(): OptionObject;
 categoryAxis(data: OptionValue[] | null | undefined): OptionObject;
 valueAxis(max?: number | string | null): OptionObject;
 legend(names: OptionValue[] | null | undefined): OptionObject;
 tooltipRow(color: OptionValue, label: unknown, value: unknown): string;
 tooltipRows(rows: string[], header?: unknown): string;
 resolveColor(value: unknown): unknown;
 radius(): number;
 withAlpha(color: unknown, alpha: number): string;
 palette(): string[] | null;
 geometry(): ChartGeometry;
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
 accent: "--info", info: "--info", success: "--success", warning: "--warning", destructive: "--destructive",
 bg: "--bg", surface: "--surface", border: "--border", hover: "--hover", chartGrid: "--chart-grid",
 fontFamily: "--font-mono", radius: "--radius", shadowMd: "--shadow",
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

function readTokens(root?: Element): Tokens {
 if (typeof document === 'undefined') return {};
 const el = root || document.documentElement;
 const style = getComputedStyle(el);
 const get = (name: string): string => style.getPropertyValue(name).trim();
 const rootFont = parseFloat(style.fontSize) || 16;
 const result: Tokens = {};
 Object.entries(TOKEN_MAP).forEach(([key, cssVar]) => {
 const raw = get(cssVar);
 result[key] = raw && !raw.includes("var(") ? raw : (resolveToken(cssVar, "color", el) || raw);
 });
 result.radius = resolveToken("--radius", "font-size", el) || result.radius;
 result.shadowMd = resolveToken("--shadow", "box-shadow", el) || result.shadowMd;
 Object.entries(SIZE_TOKENS).forEach(([key, cssVar]) => {
 result[key] = toPx(resolveToken(cssVar, "font-size", el) || get(cssVar), rootFont);
 });
 return result;
}

let tokens: Tokens = {};
let scopedTokens: ScopedTokens | null = null;
let scopedGeometry: ChartGeometry = {};
let currentRoot: Element | null = null;
let tokenGen = 0;
const tokenCache = new WeakMap<Element, { gen: number; tokens: Tokens }>();
function ensureTokens(root?: Element): Tokens {
  if (typeof document !== 'undefined' && root && root !== document.documentElement) {
    const cached = tokenCache.get(root);
    if (cached && cached.gen === tokenGen && cached.tokens.chart1) return cached.tokens;
    const t = readTokens(root);
    if (t.chart1) tokenCache.set(root, { gen: tokenGen, tokens: t });
    return t;
  }
  if (Object.keys(tokens).length === 0 && typeof document !== 'undefined') {
    tokens = readTokens(document.documentElement);
  }
  return tokens;
}
const renderedCanvases = new Set<HTMLElement>();

interface CanvasState {
 source: ChartOption;
 chart: EChartsInstance | null;
 detachTimer: ReturnType<typeof setTimeout> | null;
 observer: ResizeObserver | null;
 seenConnected: boolean;
 signature: string;
 preset?: { id: string; data: unknown; colors?: TokenOverrides | null; palette?: string[] | null; legend?: boolean };
 showLabels?: boolean;
 geometry: ChartGeometry;
}
const canvasStates = new WeakMap<HTMLElement, CanvasState>();

/** Cheap fingerprint of the tokens a canvas inherits, used to detect a
 * detached mount that was appended under a different theme. */
function themeSignature(el: Element): string {
 if (typeof document === "undefined") return "";
 const style = getComputedStyle(el);
 const names = [...Object.values(TOKEN_MAP), ...Object.values(SIZE_TOKENS)];
 return names.map((name) => style.getPropertyValue(name).trim()).join("|");
}

function refreshTokens(): Tokens {
 tokenGen++;
 tokens = typeof document !== "undefined" ? readTokens(document.documentElement) : {};
 refreshCharts();
 return tokens;
}

function resolveColor(value: unknown): unknown {
 const active = activeTokens();
 if (typeof value !== "string") return value;
 if (active[value] !== undefined) return active[value];
 if (value.startsWith("var(")) {
 const cssVar = value.slice(4, -1).trim();
 const name = CSS_VAR_TO_KEY.get(cssVar);
 return name ? active[name] : value;
 }
 return value;
}

function activeTokens(): Tokens {
 return scopedTokens || ensureTokens(currentRoot || undefined);
}

/** Axis and legend label size from the type scale, so contexts that
 * override --u (print, social posts) scale chart text with everything else. */
function chartFontSize(): number {
 return parseFloat(activeTokens().fontSizeXs || "") || 11;
}

function tooltipBase(): OptionObject {
 const t = activeTokens();
 return {
 trigger: "axis",
 backgroundColor: t.surface,
 borderColor: t.border,
 borderWidth: 1,
 padding: [5, 9],
 textStyle: { color: t.foreground, fontSize: t.fontSizeXs || '11px', fontFamily: t.fontFamily },
 extraCssText: `border-radius: ${t.radius}; box-shadow: ${t.shadowMd};`,
 axisPointer: { type: "line", lineStyle: { color: t.chartGrid || t.border, type: "dashed" } },
 };
}

function axisBase(): OptionObject {
 const t = activeTokens();
 return {
 axisLine: { lineStyle: { color: t.border } },
 axisTick: { show: false },
 axisLabel: { color: t.mutedForeground, fontSize: chartFontSize(), fontFamily: t.fontFamily },
 };
}

function categoryAxis(data: OptionValue[] | null | undefined): OptionObject {
 return Object.assign({ type: "category", data: data || [] }, axisBase());
}

function valueAxis(max?: number | string | null): OptionObject {
 const t = activeTokens();
 const axis = Object.assign({ type: "value" }, axisBase(), {
 splitNumber: 4,
 splitLine: { lineStyle: { color: t.chartGrid || t.border, type: "dashed" } },
 });
 if (max != null) axis.max = max;
 return axis;
}

function legend(names: OptionValue[] | null | undefined): OptionObject {
 if (currentRoot && pendingLegend.get(currentRoot) === false) return { show: false };
 const t = activeTokens();
 return {
 top: 0,
 right: 0,
 icon: "roundRect",
 itemWidth: 8,
 itemHeight: 8,
 itemGap: 12,
 textStyle: { color: t.mutedForeground, fontSize: chartFontSize(), fontFamily: t.fontFamily },
 data: names,
 inactiveColor: t.border,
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
 const t = activeTokens();
 const fs = t.fontSizeXs || '11px';
 const dot = `<span style="display:inline-block;width:6px;height:6px;border-radius:2px;background:${safeColor(color)};margin-right:4px"></span>`;
 return `<div style="display:flex;align-items:center;gap:3px;margin-top:1px;font-size:${fs};line-height:1.3">${dot}${escapeHtml(label)}: <b>${escapeHtml(value)}</b></div>`;
}

function radius(): number {
 return parseFloat(activeTokens().radius) || 8;
}

function withAlpha(color: unknown, alpha: number): string {
 const c = String(color || '').trim();
 let m = /^#([0-9a-f]{3})$/i.exec(c);
 if (m) {
 const hex = m[1].split('').map(ch => ch+ch).join('');
 const r = parseInt(hex.slice(0,2),16), g = parseInt(hex.slice(2,4),16), b = parseInt(hex.slice(4,6),16);
 return `rgba(${r},${g},${b},${alpha})`;
 }
 m = /^#([0-9a-f]{6})$/i.exec(c);
 if (m) {
 const hex = m[1];
 const r = parseInt(hex.slice(0,2),16), g = parseInt(hex.slice(2,4),16), b = parseInt(hex.slice(4,6),16);
 return `rgba(${r},${g},${b},${alpha})`;
 }
 m = /^#([0-9a-f]{8})$/i.exec(c);
 if (m) {
 const hex = m[1];
 const r = parseInt(hex.slice(0,2),16), g = parseInt(hex.slice(2,4),16), b = parseInt(hex.slice(4,6),16);
 return `rgba(${r},${g},${b},${alpha})`;
 }
 m = /^rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)$/i.exec(c);
 if (m) return `rgba(${m[1]},${m[2]},${m[3]},${alpha})`;
 m = /^rgba\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*[\d.]+\s*\)$/i.exec(c);
 if (m) return `rgba(${m[1]},${m[2]},${m[3]},${alpha})`;
 return c;
}

function tooltipRows(rows: string[], header?: unknown): string {
 const t = activeTokens();
 return (header ? `<div style="font-size:${t.fontSizeXs};color:${t.mutedForeground};margin-bottom:2px;line-height:1.2">${escapeHtml(header)}</div>` : "") +
 rows.filter(Boolean).join("");
}

function baseOption(): ChartOption {
 const t = activeTokens();
 return {
 backgroundColor: "transparent",
 animationDuration:
 typeof window !== "undefined" &&
 (window.matchMedia("(print)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
 ? 0
 : 600,
 animationEasing: "cubicOut",
 textStyle: { fontFamily: t.fontFamily, fontSize: chartFontSize(), color: t.mutedForeground },
 grid: { top: 8, left: 8, right: 8, bottom: 8, containLabel: true },
 tooltip: tooltipBase(),
 };
}

function isObject(value: unknown): value is OptionObject {
 return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isPlainObject(value: unknown): value is OptionObject {
 if (!isObject(value)) return false;
 const proto = Object.getPrototypeOf(value);
 return proto === Object.prototype || proto === null;
}

const TOKEN_REF = /^var\(\s*--[a-z0-9-]+\s*\)$/i;

/** Replace `var(--token)` color strings with the active theme values. */
function resolveOptionTokens<T>(value: T): T {
 if (typeof value === "string") {
 return (TOKEN_REF.test(value) ? resolveColor(value) : value) as T;
 }
 if (Array.isArray(value)) return value.map(resolveOptionTokens) as T;
 if (!isPlainObject(value)) return value;
 const resolved: OptionObject = {};
 for (const [key, entry] of Object.entries(value)) {
 resolved[key] = resolveOptionTokens(entry);
 }
 return resolved as T;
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

function isChartController(value: unknown): value is CanvasController {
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
const pendingShowLabels = new WeakMap<HTMLElement, boolean>();
const pendingGeometries = new WeakMap<HTMLElement, ChartGeometry>();
const pendingLegend = new WeakMap<Element, boolean>();

function splitGeometry(
 source: unknown,
 fallback: ChartGeometry = {},
): { geometry: ChartGeometry; rest: Record<string, unknown> } {
 const geometry: ChartGeometry = { ...fallback };
 const rest: Record<string, unknown> = isObject(source) ? { ...source } : {};
 for (const key of CHART_GEOMETRY_KEYS) {
   if (!Object.prototype.hasOwnProperty.call(rest, key)) continue;
   const value = rest[key];
   if (value === undefined || value === null) delete geometry[key];
   else (geometry as Record<string, unknown>)[key] = value;
   delete rest[key];
 }
 return { geometry, rest };
}

function withGeometry(option: ChartOption, config: ChartCommonOptions): ChartOption {
 const next = { ...option } as Record<string, unknown>;
 for (const key of CHART_GEOMETRY_KEYS) {
   if (Object.prototype.hasOwnProperty.call(config, key)) {
     next[key] = (config as Record<string, unknown>)[key];
   }
 }
 return next as ChartOption;
}
const component = createComponent<HTMLElement, CanvasController>(
 CHART_SELECTOR,
 (canvas) => {
 const pending = pendingRender.get(canvas) ?? null;
 pendingRender.delete(canvas);
 return mountCanvas(canvas, pending ?? canvasStates.get(canvas)?.source ?? null);
 },
);

function mountCanvas(canvas: HTMLElement, opt: ChartOption | null): CanvasController {
 const echarts = getPeer<EChartsLib>("echarts");
 if (typeof echarts === "undefined") {
 const msg = t("chart.echartsUnavailable", resolveLocale(canvas).language);
 canvas.textContent = msg;
 throw new Error(msg);
 }

 teardownCanvas(canvas);
 const sourceOpt = opt || {};
 const previousRoot = currentRoot;
 currentRoot = canvas;
 let option: ChartOption;
 const existingState = canvasStates.get(canvas);
 let showLabels = !!(sourceOpt as any).showLabels;
 if (!('showLabels' in (sourceOpt as any))) {
   if (pendingShowLabels.has(canvas)) { showLabels = !!pendingShowLabels.get(canvas); pendingShowLabels.delete(canvas); }
   else if (existingState) showLabels = !!existingState.showLabels;
 }
 let geometryFallback: ChartGeometry = existingState?.geometry ?? {};
 if (pendingGeometries.has(canvas)) {
   geometryFallback = pendingGeometries.get(canvas) || {};
   pendingGeometries.delete(canvas);
 }
 const { showLabels: _sl, ...sourceRest } = sourceOpt as any;
 const { geometry, rest } = splitGeometry(sourceRest, geometryFallback);
 try {
 option = resolveOptionTokens({ ...rest } as ChartOption);
 if (Array.isArray(option.legend)) option.legend = option.legend.map((l: any) => (typeof l === "object" && l !== null ? { ...l } : l));
 else if (typeof option.legend === "object" && option.legend !== null) option.legend = { ...option.legend };
 normalizeLegend(option);
 stylize(option, { showLabels, fontSize: chartFontSize(), ...geometry });
 if (showLabels) {
 const t = activeTokens();
 const series = Array.isArray(option.series) ? option.series : [];
 series.forEach((s: any) => {
 if (!s || typeof s !== 'object') return;
 if (s.label && typeof s.label === 'object') {
 // Labels inside a bar/segment need the background colour for
 // contrast; outside labels use the foreground colour.
 const inside = typeof s.label.position === 'string' && s.label.position.startsWith('inside');
 if (!s.label.color) s.label.color = inside ? t.bg : t.foreground;
 if (s.label.textBorderWidth == null) s.label.textBorderWidth = 0;
 }
 });
 }
 } finally {
 currentRoot = previousRoot;
 }
 const chart = echarts.init(canvas, null, { renderer: "svg" });
 chart.setOption(option, true);
 const state: CanvasState = {
 source: sourceOpt,
 chart,
 detachTimer: null,
 observer: null,
 seenConnected: canvas.isConnected,
 signature: themeSignature(canvas),
 showLabels,
 geometry,
 };
 canvasStates.set(canvas, state);
 renderedCanvases.add(canvas);

 const clearDetachTimer = (): void => {
 if (state.detachTimer) {
 clearTimeout(state.detachTimer);
 state.detachTimer = null;
 }
 };
 const observer = new ResizeObserver(() => {
 if (canvas.isConnected) {
 clearDetachTimer();
 if (!state.seenConnected) {
 state.seenConnected = true;
 const signature = themeSignature(canvas);
 if (signature !== state.signature) {
 state.signature = signature;
 tokenGen++;
 window.requestAnimationFrame(() => refreshCanvas(canvas));
 return;
 }
 }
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

 const controller: CanvasController = {
 element: canvas,
 chart,
 update(next: ChartOption) {
 const previousRoot = currentRoot;
 currentRoot = canvas;
 let copy: ChartOption;
 const nextShowLabels = typeof (next as any)?.showLabels === 'boolean' ? (next as any).showLabels : state.showLabels;
 const { showLabels: _sl, ...nextWithoutLabels } = (next || {}) as any;
 const { geometry: nextGeometry, rest } = splitGeometry(nextWithoutLabels, state.geometry);
 try {
 copy = resolveOptionTokens(JSON.parse(JSON.stringify(rest || {})) as ChartOption);
 stylize(copy, { showLabels: nextShowLabels, fontSize: chartFontSize(), ...nextGeometry });
 if (nextShowLabels) {
 const t = activeTokens();
 const series = Array.isArray(copy.series) ? copy.series : [];
 series.forEach((s: any) => {
 if (!s || typeof s !== 'object') return;
 if (s.label && typeof s.label === 'object') {
 // Labels inside a bar/segment need the background colour for
 // contrast; outside labels use the foreground colour.
 const inside = typeof s.label.position === 'string' && s.label.position.startsWith('inside');
 if (!s.label.color) s.label.color = inside ? t.bg : t.foreground;
 if (s.label.textBorderWidth == null) s.label.textBorderWidth = 0;
 }
 });
 }
 } finally {
 currentRoot = previousRoot;
 }
 state.showLabels = nextShowLabels;
 state.geometry = nextGeometry;
 state.source = next || {};
 chart.setOption(copy, true);
 },
 resize() { chart.resize(); },
 destroy() { teardownCanvas(canvas); },
 };
 canvas.dispatchEvent(new CustomEvent('chartrender', { detail: controller }));
 return controller;
}

function render(el: HTMLElement | null | undefined, option?: ChartOption | null): CanvasController | null {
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
 void loadPeer("echarts").then((loaded) => {
 if (loaded) render(el, option);
 else canvas.textContent = t("chart.echartsUnavailable", resolveLocale(canvas).language);
 });
 return null;
 }

 component.destroy(canvas);
 teardownCanvas(canvas);
 canvas.classList.add(CHART_SELECTOR.slice(1));
 pendingRender.set(canvas, opt);
 return component.init(canvas)[0] ?? null;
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
 showLabels?: boolean,
 geometry?: ChartGeometry,
 showLegend?: boolean,
): CanvasController | null {
 const preset = getCatalog()[id ?? ""];
 if (!preset) return null;
 const error = validate(id, data);
 if (error) throw new Error(error);
 if (!getPeer("echarts")) {
 void loadPeer("echarts").then((loaded) => {
 if (loaded) paintPreset(el, id, data, colors, palette, showLabels, geometry, showLegend);
 });
 return null;
 }
 const previous = scopedTokens;
 const previousGeometry = scopedGeometry;
 const previousRoot = currentRoot;
 currentRoot = el;
 scopedTokens = (colors || palette) ? Object.assign({}, ensureTokens(el), colors || {}) : null;
 if (scopedTokens && palette) scopedTokens.palette = palette;
 scopedGeometry = geometry || {};
 try {
 pendingShowLabels.set(el, !!showLabels);
 pendingGeometries.set(el, geometry || {});
 pendingLegend.set(el, showLegend !== false);
 const result = preset.render(el, isRecord(data) ? data : {});
 const st = canvasStates.get(el);
 if (st && id) {
 st.preset = { id: String(id), data: isRecord(data) ? data : (data ?? null), colors: colors ?? null, palette: palette ?? null, legend: showLegend };
 st.showLabels = !!showLabels;
 st.geometry = { ...(geometry || {}) };
 }
 return isChartController(result) ? result : null;
 } finally {
 scopedTokens = previous;
 scopedGeometry = previousGeometry;
 currentRoot = previousRoot;
 }
}

function paletteOf(value: unknown): string[] | null {
 if (!Array.isArray(value)) return null;
 return value.filter((entry): entry is string => typeof entry === "string");
}

function isPresetConfig(config: ChartConfig): config is ChartPresetConfig {
 return typeof config.preset === "string";
}

/** Chrome appears only when asked for: header options, controls or card: true. */
function hasChrome(config: ChartConfig): boolean {
 return Boolean(
 config.title || config.description || config.legend || config.expand ||
 (config.controls && config.controls.length) || config.card === true,
 );
}

function mergeConfig(base: ChartConfig, patch: ChartConfigPatch): ChartConfig {
 const next = { ...base, ...patch } as Record<string, unknown>;
 if (patch.option !== undefined) {
 delete next.preset;
 delete next.data;
 } else if (patch.preset !== undefined || patch.data !== undefined) {
 delete next.option;
 }
 return next as ChartConfig;
}

function toCardOptions(config: ChartConfig, state: { config: ChartConfig }): ChartCardOptions {
 const common: ChartCardOptions = {
 ...geometryOf(config),
 title: config.title,
 titleAlign: config.titleAlign,
 description: config.description,
 legend: config.legend,
 expand: config.expand,
 controls: config.controls,
 colors: config.colors,
 palette: config.palette,
 showLabels: config.labels,
 card: config.card,
 className: config.className,
 };
 if (config.onControlChange) {
 common.onControlChange = (detail) => {
 const patch = config.onControlChange?.({
 control: detail.control,
 value: detail.value,
 source: detail.source,
 config: state.config,
 });
 if (!patch) return undefined;
 state.config = mergeConfig(state.config, patch);
 return toCardPatch(patch);
 };
 }
 if (isPresetConfig(config)) {
 return { ...common, preset: config.preset, data: config.data };
 }
 return { ...common, option: config.option };
}

function toCardPatch(patch: ChartConfigPatch): Partial<ChartCardOptions> {
 const next: Partial<ChartCardOptions> = {};
 const has = (key: string): boolean => Object.prototype.hasOwnProperty.call(patch, key);
 if (has("option")) {
 next.option = patch.option;
 next.preset = undefined;
 next.data = undefined;
 } else if (has("preset") || has("data")) {
 next.option = undefined;
 if (has("preset")) next.preset = patch.preset;
 if (has("data")) next.data = patch.data;
 }
 if (has("title")) next.title = patch.title;
 if (has("description")) next.description = patch.description;
 if (has("legend")) next.legend = patch.legend;
 if (has("expand")) next.expand = patch.expand;
 if (has("labels")) next.showLabels = patch.labels;
 for (const key of CHART_GEOMETRY_KEYS) {
   if (has(key)) (next as Record<string, unknown>)[key] = (patch as Record<string, unknown>)[key];
 }
 if (has("colors")) next.colors = patch.colors;
 if (has("palette")) next.palette = patch.palette;
 if (has("card")) next.card = patch.card;
 if (has("className")) next.className = patch.className;
 if (has("controls")) next.controls = patch.controls;
 return next;
}

function renderBareCanvas(canvas: HTMLElement, config: ChartConfig): CanvasController | null {
 if (isPresetConfig(config)) {
 return paintPreset(canvas, config.preset, config.data, config.colors, paletteOf(config.palette), config.labels, geometryOf(config), config.legend === false ? false : undefined);
 }
 const option = withGeometry({ ...(config.option || {}) }, config);
 if (config.labels !== undefined) (option as Record<string, unknown>).showLabels = config.labels;
 return render(canvas, option);
}

const instances = new WeakMap<Element, ChartController>();

function wrapBare(host: HTMLElement, controller: CanvasController, state: { config: ChartConfig }): ChartController {
 let live = controller;
 const wrapped: ChartController = {
 element: host,
 canvas: host,
 get chart() { return live.chart; },
 update(patch) {
 state.config = mergeConfig(state.config, patch);
 const next = state.config;
 if (isPresetConfig(next)) {
 const result = paintPreset(host, next.preset, next.data, next.colors, paletteOf(next.palette), next.labels, geometryOf(next), next.legend === false ? false : undefined);
 if (result) live = result;
 return;
 }
 const option = withGeometry({ ...(next.option || {}) }, next);
 if (next.labels !== undefined) (option as Record<string, unknown>).showLabels = next.labels;
 live.update(option);
 },
 resize() { live.resize(); },
 destroy() {
 live.destroy();
 instances.delete(host);
 },
 };
 instances.set(host, wrapped);
 return wrapped;
}

function wrapCard(host: HTMLElement, controller: ChartCardController, state: { config: ChartConfig }): ChartController {
 const wrapped: ChartController = {
 element: host,
 canvas: controller.canvas,
 get chart() { return controller.chart ?? null; },
 update(patch) {
 state.config = mergeConfig(state.config, patch);
 controller.update(toCardPatch(patch));
 },
 resize() { controller.resize(); },
 destroy() {
 controller.destroy();
 instances.delete(host);
 instances.delete(controller.canvas);
 },
 };
 instances.set(host, wrapped);
 instances.set(controller.canvas, wrapped);
 return wrapped;
}

function createElement(config: ChartConfig, state: { config: ChartConfig }): HTMLElement {
 const host = document.createElement("div");
 if (hasChrome(config)) {
 renderCard(host, toCardOptions(config, state));
 const controller = cardComponent.of(host);
 if (controller) wrapCard(host, controller, state);
 return host;
 }
 host.className = "chart-canvas";
 const controller = renderBareCanvas(host, config);
 if (controller) wrapBare(host, controller, state);
 return host;
}

function create(config: ChartConfig): HTMLElement {
 return createElement(config, { config });
}

function mount(container: HTMLElement | null, config: ChartConfig): ChartController | null {
 if (!container) return null;
 const state = { config };
 const host = document.createElement("div");
 if (hasChrome(config)) {
 container.appendChild(host);
 renderCard(host, toCardOptions(config, state));
 const controller = cardComponent.of(host);
 return controller ? wrapCard(host, controller, state) : null;
 }
 host.className = "chart-canvas";
 container.appendChild(host);
 const controller = renderBareCanvas(host, config);
 return controller ? wrapBare(host, controller, state) : null;
}

function configFrom(host: HTMLElement): ChartConfig | null {
 const script = host.querySelector<HTMLScriptElement>(
 "script[type='application/json'].chart-config, script[type='application/json'][data-chart-config]"
 );
 const inline = host.dataset.chart?.trim() ?? "";
 const raw = script?.textContent ?? host.dataset.chartConfig ?? (inline.startsWith("{") ? inline : "");
 if (!raw.trim()) return null;
 try {
 const parsed: unknown = JSON.parse(raw);
 return isRecord(parsed) ? parsed as ChartConfig : null;
 } catch {
 console.warn("Chart: invalid JSON config", host);
 return null;
 }
}

function init(root: ParentNode = document): ChartController[] {
 const controllers: ChartController[] = [];
 for (const host of findAll<HTMLElement>(root, "[data-chart]")) {
 const existing = get(host);
 if (existing) {
 controllers.push(existing);
 continue;
 }
 const config = configFrom(host);
 if (!config) continue;
 const controller = mount(host, config);
 if (controller) controllers.push(controller);
 }
 return controllers;
}

function get(target: Element | null | undefined): ChartController | undefined {
 if (!target) return undefined;
 const direct = instances.get(target);
 if (direct) return direct;
 const canvas = target.matches(CHART_SELECTOR) ? target : target.querySelector(CHART_SELECTOR);
 if (canvas) {
 const found = instances.get(canvas);
 if (found) return found;
 }
 const card = target.closest?.(CARD_SELECTOR) ?? target.querySelector(CARD_SELECTOR);
 return card ? instances.get(card) : undefined;
}

function destroyPublic(root?: ParentNode | null): void {
 if (root && root instanceof Element) {
 const exact = instances.get(root);
 if (exact) { exact.destroy(); return; }
 }
 const scope = root ?? document;
 cardComponent.destroy(scope);
 component.destroy(scope);
}

function open(config: ChartConfig): void {
 const state = { config };
 openCard(toCardOptions(config, state));
}

function refreshCanvas(el: HTMLElement): void {
 const state = canvasStates.get(el);
 if (!el.isConnected || !state?.chart) return;
 if (state.preset) {
 const p = state.preset;
 try {
 paintPreset(el, p.id, p.data, p.colors, p.palette, state.showLabels, state.geometry, p.legend);
 } catch (error) {
 console.error("refresh preset failed", error);
 }
 return;
 }
 // For raw option renders, preserve showLabels/geometry if stored.
 const source = state.source as any;
 const extra: Record<string, unknown> = {};
 if (state.showLabels && source && typeof source === 'object' && !('showLabels' in source)) extra.showLabels = state.showLabels;
 for (const key of CHART_GEOMETRY_KEYS) {
   const value = (state.geometry as Record<string, unknown>)[key];
   if (value !== undefined && source && typeof source === 'object' && !(key in source)) extra[key] = value;
 }
 if (Object.keys(extra).length && source && typeof source === 'object') {
 render(el, { ...source, ...extra } as any);
 } else {
 render(el, state.source ?? null);
 }
}

function refreshCharts(): void {
 [...renderedCanvases].forEach(refreshCanvas);
}

// Theme changes live in CSS (data-theme on the root or any ancestor) while
// charts bake colors into their ECharts options. Watch the theme attributes
// and repaint every mounted chart so both global and scoped themes apply.
let themeFrame: number | null = null;

function scheduleTokenRefresh(): void {
 if (typeof window === "undefined" || themeFrame !== null) return;
 themeFrame = window.requestAnimationFrame(() => {
 themeFrame = null;
 refreshTokens();
 });
}

function watchTheme(): void {
 if (typeof document === "undefined" || typeof MutationObserver === "undefined") return;
 const root = document.documentElement;
 const observer = new MutationObserver(scheduleTokenRefresh);
 observer.observe(root, {
 attributes: true,
 attributeFilter: ["data-theme", "data-u", "style", "class"],
 });
 if (document.body) {
 observer.observe(document.body, {
 subtree: true,
 attributes: true,
 attributeFilter: ["data-theme", "data-u"],
 });
 }
}

export type ChartApi = {
 /** Create a detached chart (canvas or card) without mounting it. */
 create(config: ChartConfig): HTMLElement;
 /** Create and append a chart to a container. */
 mount(container: HTMLElement | null, config: ChartConfig): ChartController | null;
 /** Initialize declarative [data-chart] hosts from JSON config. */
 init(root?: ParentNode): ChartController[];
 /** Find the controller for a chart root, canvas or any ancestor element. */
 of(element: Element | null | undefined): ChartController | undefined;
 /** Destroy one chart or every chart inside a root. */
 destroy(root?: ParentNode | null): void;
 /** Check that a preset has all the data keys it requires. */
 validate(preset: string, data: unknown): string | null;
 /** Re-read CSS tokens and repaint mounted charts. */
 refresh(): Tokens;
 /** Open a chart in the fullscreen modal. */
 expand(config: ChartConfig): void;
 collapse(): void;
 readonly presets: RegistryCatalog;
 readonly theme: Tokens;
};

/** @internal Runtime surface used by chart chrome and preset catalogs. Not exported from the package entrypoint. */
export type ChartInternalApi = ChartApi &
 ComponentApi<HTMLElement, CanvasController> & {
 render: typeof render;
 paintPreset: typeof paintPreset;
 refreshTokens: typeof refreshTokens;
 tokens: Tokens;
 ui: ChartUI;
 };

const internals = Object.assign(component, {
 render,
 paintPreset,
 refreshTokens,
 ui: {
 baseOption, tooltipBase, categoryAxis, valueAxis,
 legend, tooltipRow, tooltipRows, resolveColor, radius, withAlpha,
 palette(): string[] | null { return (scopedTokens && scopedTokens.palette) || null; },
 geometry(): ChartGeometry { return scopedGeometry; },
 charts(count: number): string[] {
 const active = activeTokens();
 return [1, 2, 3, 4, 5, 6, 7, 8, 9]
 .map((n) => active["chart" + n]).slice(0, count);
 },
 },
});
Object.defineProperties(internals, {
 tokens: { get: () => activeTokens(), enumerable: true },
});

export const ChartCatalog = catalog;

/** @internal */
export const ChartInternal = internals as unknown as ChartInternalApi;

export const Chart: ChartApi = {
 create,
 mount,
 init,
 of: get,
 destroy: destroyPublic,
 validate,
 refresh: refreshTokens,
 expand: open,
 collapse: closeCard,
 get presets() { return getCatalog(); },
 get theme() { return activeTokens(); },
};

registerCore1(ChartInternal);
registerCore2(ChartInternal);
registerAdvanced(ChartInternal);
watchTheme();


if (typeof document !== 'undefined' && document.fonts && document.fonts.ready) {
  document.fonts.ready.then(() => { ChartInternal.refreshTokens(); }).catch(() => {});
}
