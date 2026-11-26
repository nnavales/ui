import type { CardOptions, CardController } from "./chart-chrome.js";
import { getPeer } from "../../internal/peers.js";
import { renderCard, open as openCard, close as closeCard, update as updateCard } from "./chart-chrome.js";
import { catalog, type ChartCatalog as RegistryCatalog } from "./catalog-registry.js";
import { register as registerCore1 } from "./catalog-core-1.js";
import { register as registerCore2 } from "./catalog-core-2.js";
import { register as registerAdvanced } from "./catalog-advanced.js";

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

type MountOptions = CardOptions;

export type ChartCanvas = HTMLElement & {
    _chartSource?: ChartOption;
    _chart?: EChartsInstance | null;
    _chartDetachTimer?: ReturnType<typeof setTimeout> | null;
    _chartObserver?: ResizeObserver | null;
    _chartHost?: HTMLElement | null;
    _chartMountOptions?: MountOptions;
    _chartCardError?: unknown;
};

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

const TOKEN_MAP = {
    rose: "--accent-rose",
    blue: "--accent-blue",
    sky: "--accent-sky",
    cyan: "--accent-cyan",
    green: "--accent-green",
    lilac: "--accent-lilac",
    yellow: "--accent-yellow",
    orange: "--accent-orange",
    red: "--accent-red",
    chart1: "--chart-1", chart2: "--chart-2", chart3: "--chart-3",
    chart4: "--chart-4", chart5: "--chart-5", chart6: "--chart-6",
    chart7: "--chart-7", chart8: "--chart-8", chart9: "--chart-9",
    foreground: "--foreground", mutedForeground: "--muted-foreground",
    accent: "--accent", success: "--success", destructive: "--destructive",
    bg: "--bg", surface: "--surface", border: "--border", hover: "--hover",
    fontFamily: "--font-sans", radius: "--radius", shadowMd: "--shadow-md",
};
const SIZE_TOKENS = { fontSizeXs: "--text-xs", fontSizeSm: "--text-sm" };
type TokenKey = keyof typeof TOKEN_MAP;
type SizeTokenKey = keyof typeof SIZE_TOKENS;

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
    (Object.entries(TOKEN_MAP) as [TokenKey, string][]).forEach(([key, cssVar]) => {
        result[key] = get(cssVar);
    });
    (Object.entries(SIZE_TOKENS) as [SizeTokenKey, string][]).forEach(([key, cssVar]) => {
        result[key] = toPx(get(cssVar), root);
    });
    return result;
}

let tokens: Tokens = readTokens();
let scopedTokens: ScopedTokens | null = null;
export const getScopedTokens = (): Tokens => scopedTokens || tokens;

const mountedHosts = new Set<HTMLElement>();
const renderedCanvases = new Set<ChartCanvas>();

function refreshTokens(): Tokens {
    tokens = readTokens();
    refreshCharts();
    return tokens;
}

function resolveColor(value: unknown): unknown {
    const active = scopedTokens || tokens;
    const key = value as string;
    if (active[key] !== undefined) return active[key];
    if (typeof value === "string" && value.startsWith("var(")) {
        const cssVar = value.slice(4, -1).trim();
        const name = Object.keys(TOKEN_MAP).find(
            (entry) => TOKEN_MAP[entry as TokenKey] === cssVar
        );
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

export const escapeHtml = (value: unknown): string => String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
} as Record<string, string>)[char]);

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

function seriesColor(series: OptionObject, name: unknown): OptionValue {
    const style = series.itemStyle as OptionObject | undefined;
    if (style && style.color) return style.color;
    const data = Array.isArray(series.data) ? series.data : [];
    const match = data.find((item) => {
        const datum = item as OptionObject | null | undefined;
        return Boolean(datum && datum.name === name);
    }) || data[0];
    const matchObj = match as OptionObject | null | undefined;
    return matchObj && matchObj.itemStyle
        ? (matchObj.itemStyle as OptionObject).color
        : null;
}

function normalizeLegend(option: ChartOption): void {
    const legends: OptionObject[] = Array.isArray(option.legend)
        ? option.legend as OptionObject[]
        : (option.legend ? [option.legend as OptionObject] : []);
    const seriesList = option.series as OptionValue[] | undefined;
    if (!legends.length || !Array.isArray(seriesList)) return;

    const seriesColors = new Map<OptionValue, OptionValue>();
    const datumColors = new Map<OptionValue, OptionValue>();
    seriesList.forEach((seriesValue) => {
        const series = seriesValue as OptionObject;
        if (series.name && !seriesColors.has(series.name)) {
            const color = seriesColor(series, series.name);
            if (color) seriesColors.set(series.name, color);
        }
        const data = Array.isArray(series.data) ? series.data : [];
        data.forEach((item) => {
            const datum = item as OptionObject | null | undefined;
            if (datum && datum.name && datum.itemStyle && (datum.itemStyle as OptionObject).color &&
                !datumColors.has(datum.name)) {
                datumColors.set(datum.name, (datum.itemStyle as OptionObject).color);
            }
        });
    });
    const colors = new Map([...datumColors, ...seriesColors]);

    legends.forEach((entry) => {
        entry.icon = "roundRect";
        entry.itemWidth = 8;
        entry.itemHeight = 8;
        if (!Array.isArray(entry.data)) return;
        const items = entry.data as OptionValue[];
        entry.data = items.map((item) => {
            const name = typeof item === "string" ? item : (item as OptionObject).name;
            const color = colors.get(name);
            if (!color) return item;
            const solid = String(color).replace(/^(#[0-9a-f]{6})[0-9a-f]{2}$/i, "$1");
            const base: OptionObject = typeof item === "string" ? { name } : Object.assign({}, item as OptionObject);
            base.itemStyle = { color: solid };
            return base;
        });
    });
}

function render(el: HTMLElement | null | undefined, option?: ChartOption | null): ChartController | null {
    if (!el) return null;
    const canvas = el as ChartCanvas;
    const opt = option || {};
    if (!canvas.hasAttribute("role")) canvas.setAttribute("role", "img");
    if (!canvas.hasAttribute("aria-label")) {
        const title = ((opt.title as OptionObject | undefined)?.[0] as OptionObject | undefined)?.text
            || (opt.title as OptionObject | undefined)?.text
            || canvas.dataset.label;
        if (title) canvas.setAttribute("aria-label", String(title));
    }
    const echarts = getPeer<EChartsLib>("echarts");
    if (typeof echarts === "undefined") {
        canvas.textContent = "ECharts unavailable";
        return null;
    }
    destroy(canvas);
    canvas._chartSource = opt;
    renderedCanvases.add(canvas);

    normalizeLegend(opt);
    const chart = echarts.init(canvas, null, { renderer: "svg" });
    chart.setOption(opt, true);
    canvas._chart = chart;
    canvas._chartDetachTimer = null;

    // Consumers should call destroy() when removing a chart element so the
    // ECharts instance and this observer are released. As a fallback, a detach
    // starts a short grace period so a transient DOM move can be reversed;
    // only a chart still detached when it expires is disposed.
    const clearDetachTimer = (): void => {
        if (canvas._chartDetachTimer) {
            clearTimeout(canvas._chartDetachTimer);
            canvas._chartDetachTimer = null;
        }
    };
    const observer = new ResizeObserver(() => {
        if (canvas.isConnected) {
            clearDetachTimer();
            chart.resize();
        } else if (!canvas._chartDetachTimer) {
            canvas._chartDetachTimer = setTimeout(() => {
                canvas._chartDetachTimer = null;
                if (!canvas.isConnected && canvas._chart === chart) destroy(canvas);
            }, 1000);
        }
    });
    observer.observe(canvas);
    canvas._chartObserver = observer;

    return {
        element: canvas,
        chart,
        update(next: ChartOption) { chart.setOption(next, true); },
        resize() { chart.resize(); },
        destroy() { destroy(canvas); },
    };
}

export function destroy(el: HTMLElement | null | undefined): void {
    if (!el) return;
    const canvas = el as ChartCanvas;
    if (canvas._chartDetachTimer) {
        clearTimeout(canvas._chartDetachTimer);
        canvas._chartDetachTimer = null;
    }
    if (!canvas._chart) return;
    if (canvas._chartObserver) canvas._chartObserver.disconnect();
    canvas._chart.dispose();
    canvas._chart = null;
    canvas._chartObserver = null;
    renderedCanvases.delete(canvas);
}

function validate(id: string | null | undefined, data: ChartData | null | undefined): string | null {
    const preset = getCatalog()[id as string];
    if (!preset) return `Unknown chart: ${id}`;
    const keys = preset.dataKeys || [];
    const missing = keys.filter((key) => data == null || data[key] === undefined);
    if (missing.length) return `Missing data for ${id}: ${missing.join(", ")}`;
    const bag = data as ChartData;
    const empty = keys.filter((key) => Array.isArray(bag[key]) && (bag[key] as unknown[]).length === 0);
    return empty.length ? `Empty data for ${id}: ${empty.join(", ")}` : null;
}

// Internal: paints a catalog preset into a canvas element.
export function paintPreset(
    el: HTMLElement,
    id: string | null | undefined,
    data: ChartData | null | undefined,
    colors?: TokenOverrides | null,
    palette?: string[] | null,
): ChartController | null {
    const preset = getCatalog()[id as string];
    if (!preset) return null;
    const error = validate(id, data);
    if (error) throw new Error(error);
    const previous = scopedTokens;
    scopedTokens = (colors || palette) ? Object.assign({}, tokens, colors || {}) : null;
    if (scopedTokens && palette) scopedTokens.palette = palette;
    try {
        return preset.render(el, data as ChartData) as ChartController | null;
    } finally {
        scopedTokens = previous;
    }
}

// Public: one call for the common case. Card by default, `card: false`
// for a bare chart. Accepts the legacy positional form too.
function mount(
    el: HTMLElement | null | undefined,
    options?: string | MountOptions | null,
    data?: ChartData | null,
    colors?: TokenOverrides | null,
): CardController | ChartController | null {
    if (!el) return null;
    const host = el as ChartCanvas;
    const o: MountOptions = typeof options === "string"
        ? { preset: options, data, colors }
        : (options || {});
    const error = validate(o.preset, o.data as ChartData | null);
    if (error) throw new Error(error);
    const controller = renderCard(host, o);
    host._chartMountOptions = o;
    if (controller && controller.canvas) (controller.canvas as ChartCanvas)._chartHost = host;
    mountedHosts.add(host);
    return controller;
}

function refreshCharts(): void {
    [...mountedHosts].forEach((host) => {
        if (!host.isConnected) return;
        try { mount(host, (host as ChartCanvas)._chartMountOptions); } catch (_) { /* invalid host data */ }
    });
    [...renderedCanvases].forEach((el) => {
        if (el._chartHost || !el.isConnected || !el._chart) return;
        render(el, el._chartSource);
    });
}

export const Chart = {
    render,
    mount,
    destroy,
    validate,
    refreshTokens,
    _paint: paintPreset,
    open: openCard,
    close: closeCard,
    update: updateCard,
    get catalog() { return getCatalog(); },
    get tokens() { return scopedTokens || tokens; },
    ui: {
        baseOption, tooltipBase, axisBase, categoryAxis, valueAxis,
        legend, tooltipRow, tooltipRows, resolveColor, radius,
        palette() { return (scopedTokens && scopedTokens.palette) || null; },
        charts(count: number) {
            const active = scopedTokens || tokens;
            return [1, 2, 3, 4, 5, 6, 7, 8, 9]
                .map((n) => active["chart" + n]).slice(0, count);
        },
    },
};

export type ChartApi = typeof Chart;
export const ChartCatalog = catalog;

registerCore1(Chart);
registerCore2(Chart);
registerAdvanced(Chart);
