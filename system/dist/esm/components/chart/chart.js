import { getPeer } from "../../internal/peers.js";
import { resolveToken } from "../../internal/css.js";
import { renderCard, open as openCard, close as closeCard, update as updateCard } from "./chart-chrome.js";
import { catalog } from "./catalog-registry.js";
import { register as registerCore1 } from "./catalog-core-1.js";
import { register as registerCore2 } from "./catalog-core-2.js";
import { register as registerAdvanced } from "./catalog-advanced.js";
const getCatalog = () => catalog;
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
    fontFamily: "--font-sans", radius: "--radius", shadowMd: "--shadow",
};
const SIZE_TOKENS = { fontSizeXs: "--text-xs", fontSizeSm: "--text-sm" };
function toPx(value, root) {
    const text = String(value || "").trim();
    if (!text)
        return "12px";
    if (text.endsWith("px"))
        return text;
    if (text.endsWith("rem") || text.endsWith("em"))
        return parseFloat(text) * root + "px";
    return text;
}
function readTokens() {
    const style = getComputedStyle(document.documentElement);
    const get = (name) => style.getPropertyValue(name).trim();
    const root = parseFloat(style.fontSize) || 16;
    const result = {};
    Object.entries(TOKEN_MAP).forEach(([key, cssVar]) => {
        result[key] = get(cssVar);
    });
    result.radius = resolveToken("--radius", "font-size") || result.radius;
    result.shadowMd = resolveToken("--shadow", "box-shadow") || result.shadowMd;
    Object.entries(SIZE_TOKENS).forEach(([key, cssVar]) => {
        result[key] = toPx(resolveToken(cssVar, "font-size") || get(cssVar), root);
    });
    return result;
}
let tokens = readTokens();
let scopedTokens = null;
export const getScopedTokens = () => scopedTokens || tokens;
const mountedHosts = new Set();
const renderedCanvases = new Set();
function refreshTokens() {
    tokens = readTokens();
    refreshCharts();
    return tokens;
}
function resolveColor(value) {
    const active = scopedTokens || tokens;
    const key = value;
    if (active[key] !== undefined)
        return active[key];
    if (typeof value === "string" && value.startsWith("var(")) {
        const cssVar = value.slice(4, -1).trim();
        const name = Object.keys(TOKEN_MAP).find((entry) => TOKEN_MAP[entry] === cssVar);
        return name ? active[name] : value;
    }
    return value;
}
function tooltipBase() {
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
function axisBase() {
    return {
        axisLine: { lineStyle: { color: tokens.border } },
        axisTick: { show: false },
        axisLabel: { color: tokens.mutedForeground, fontSize: 11, fontFamily: tokens.fontFamily },
    };
}
function categoryAxis(data) {
    return Object.assign({ type: "category", data: data || [] }, axisBase());
}
function valueAxis(max) {
    const axis = Object.assign({ type: "value" }, axisBase(), {
        splitLine: { lineStyle: { color: tokens.border, type: "dashed" } },
    });
    if (max != null)
        axis.max = max;
    return axis;
}
function legend(names) {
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
export const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
}[char]));
const safeColor = (value) => /^(#[0-9a-fA-F]{3,8}|(rgb|rgba|hsl|hsla)\([0-9.,%\s]+\)|[a-zA-Z]+|var\(--[a-zA-Z0-9-]+\))$/.test(String(value || ""))
    ? value : "transparent";
function tooltipRow(color, label, value) {
    const dot = `<span style="display:inline-block;width:8px;height:8px;border-radius:2px;background:${safeColor(color)};margin-right:6px"></span>`;
    return `<div style="display:flex;align-items:center;gap:4px;margin-top:2px;font-size:12px">${dot}${escapeHtml(label)}: <b>${escapeHtml(value)}</b></div>`;
}
function radius() {
    return parseFloat(tokens.radius) || 8;
}
function tooltipRows(rows, header) {
    return (header ? `<div style="font-size:${tokens.fontSizeXs};color:${tokens.mutedForeground};margin-bottom:4px">${escapeHtml(header)}</div>` : "") +
        rows.filter(Boolean).join("");
}
function baseOption() {
    return {
        backgroundColor: "transparent",
        animationDuration: 600,
        animationEasing: "cubicOut",
        textStyle: { fontFamily: tokens.fontFamily, fontSize: 11, color: tokens.mutedForeground },
        grid: { top: 28, left: 8, right: 12, bottom: 8, containLabel: true },
        tooltip: tooltipBase(),
    };
}
function seriesColor(series, name) {
    const style = series.itemStyle;
    if (style && style.color)
        return style.color;
    const data = Array.isArray(series.data) ? series.data : [];
    const match = data.find((item) => {
        const datum = item;
        return Boolean(datum && datum.name === name);
    }) || data[0];
    const matchObj = match;
    return matchObj && matchObj.itemStyle
        ? matchObj.itemStyle.color
        : null;
}
function normalizeLegend(option) {
    const legends = Array.isArray(option.legend)
        ? option.legend
        : (option.legend ? [option.legend] : []);
    const seriesList = option.series;
    if (!legends.length || !Array.isArray(seriesList))
        return;
    const seriesColors = new Map();
    const datumColors = new Map();
    seriesList.forEach((seriesValue) => {
        const series = seriesValue;
        if (series.name && !seriesColors.has(series.name)) {
            const color = seriesColor(series, series.name);
            if (color)
                seriesColors.set(series.name, color);
        }
        const data = Array.isArray(series.data) ? series.data : [];
        data.forEach((item) => {
            const datum = item;
            if (datum && datum.name && datum.itemStyle && datum.itemStyle.color &&
                !datumColors.has(datum.name)) {
                datumColors.set(datum.name, datum.itemStyle.color);
            }
        });
    });
    const colors = new Map([...datumColors, ...seriesColors]);
    legends.forEach((entry) => {
        entry.icon = "roundRect";
        entry.itemWidth = 8;
        entry.itemHeight = 8;
        if (!Array.isArray(entry.data))
            return;
        const items = entry.data;
        entry.data = items.map((item) => {
            const name = typeof item === "string" ? item : item.name;
            const color = colors.get(name);
            if (!color)
                return item;
            const solid = String(color).replace(/^(#[0-9a-f]{6})[0-9a-f]{2}$/i, "$1");
            const base = typeof item === "string" ? { name } : Object.assign({}, item);
            base.itemStyle = { color: solid };
            return base;
        });
    });
}
function render(el, option) {
    if (!el)
        return null;
    const canvas = el;
    const opt = option || {};
    if (!canvas.hasAttribute("role"))
        canvas.setAttribute("role", "img");
    if (!canvas.hasAttribute("aria-label")) {
        const title = opt.title?.[0]?.text
            || opt.title?.text
            || canvas.dataset.label;
        if (title)
            canvas.setAttribute("aria-label", String(title));
    }
    const echarts = getPeer("echarts");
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
    const clearDetachTimer = () => {
        if (canvas._chartDetachTimer) {
            clearTimeout(canvas._chartDetachTimer);
            canvas._chartDetachTimer = null;
        }
    };
    const observer = new ResizeObserver(() => {
        if (canvas.isConnected) {
            clearDetachTimer();
            chart.resize();
        }
        else if (!canvas._chartDetachTimer) {
            canvas._chartDetachTimer = setTimeout(() => {
                canvas._chartDetachTimer = null;
                if (!canvas.isConnected && canvas._chart === chart)
                    destroy(canvas);
            }, 1000);
        }
    });
    observer.observe(canvas);
    canvas._chartObserver = observer;
    return {
        element: canvas,
        chart,
        update(next) { chart.setOption(next, true); },
        resize() { chart.resize(); },
        destroy() { destroy(canvas); },
    };
}
export function destroy(el) {
    if (!el)
        return;
    const canvas = el;
    if (canvas._chartDetachTimer) {
        clearTimeout(canvas._chartDetachTimer);
        canvas._chartDetachTimer = null;
    }
    if (!canvas._chart)
        return;
    if (canvas._chartObserver)
        canvas._chartObserver.disconnect();
    canvas._chart.dispose();
    canvas._chart = null;
    canvas._chartObserver = null;
    renderedCanvases.delete(canvas);
}
function validate(id, data) {
    const preset = getCatalog()[id];
    if (!preset)
        return `Unknown chart: ${id}`;
    const keys = preset.dataKeys || [];
    const missing = keys.filter((key) => data == null || data[key] === undefined);
    if (missing.length)
        return `Missing data for ${id}: ${missing.join(", ")}`;
    const bag = data;
    const empty = keys.filter((key) => Array.isArray(bag[key]) && bag[key].length === 0);
    return empty.length ? `Empty data for ${id}: ${empty.join(", ")}` : null;
}
// Internal: paints a catalog preset into a canvas element.
export function paintPreset(el, id, data, colors, palette) {
    const preset = getCatalog()[id];
    if (!preset)
        return null;
    const error = validate(id, data);
    if (error)
        throw new Error(error);
    const previous = scopedTokens;
    scopedTokens = (colors || palette) ? Object.assign({}, tokens, colors || {}) : null;
    if (scopedTokens && palette)
        scopedTokens.palette = palette;
    try {
        return preset.render(el, data);
    }
    finally {
        scopedTokens = previous;
    }
}
// Public: one call for the common case. Card by default, `card: false`
// for a bare chart. Accepts the legacy positional form too.
function mount(el, options, data, colors) {
    if (!el)
        return null;
    const host = el;
    const o = typeof options === "string"
        ? { preset: options, data, colors }
        : (options || {});
    const error = validate(o.preset, o.data);
    if (error)
        throw new Error(error);
    const controller = renderCard(host, o);
    host._chartMountOptions = o;
    if (controller && controller.canvas)
        controller.canvas._chartHost = host;
    mountedHosts.add(host);
    return controller;
}
function refreshCharts() {
    [...mountedHosts].forEach((host) => {
        if (!host.isConnected)
            return;
        try {
            mount(host, host._chartMountOptions);
        }
        catch (_) { /* invalid host data */ }
    });
    [...renderedCanvases].forEach((el) => {
        if (el._chartHost || !el.isConnected || !el._chart)
            return;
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
        charts(count) {
            const active = scopedTokens || tokens;
            return [1, 2, 3, 4, 5, 6, 7, 8, 9]
                .map((n) => active["chart" + n]).slice(0, count);
        },
    },
};
export const ChartCatalog = catalog;
registerCore1(Chart);
registerCore2(Chart);
registerAdvanced(Chart);
