











(() => {
    "use strict";

    

    const TOKEN_MAP = {
        rose: "--chart-rose",
        blue: "--chart-blue",
        sky: "--chart-sky",
        cyan: "--chart-cyan",
        green: "--chart-green",
        lilac: "--chart-lilac",
        silver: "--chart-silver",
        yellow: "--chart-yellow",
        orange: "--chart-orange",
        red: "--chart-red",
        fg1: "--fg1", fg2: "--fg2", bg2: "--bg2", bg3: "--bg3", border: "--border",
        fontFamily: "--font-family", radius: "--radius", shadowMd: "--shadow-md",
    };
    const SIZE_TOKENS = { fontSizeXs: "--text-xs", fontSizeSm: "--text-sm" };

    function toPx(value, root) {
        const text = String(value || "").trim();
        if (!text) return "12px";
        if (text.endsWith("px")) return text;
        if (text.endsWith("rem") || text.endsWith("em")) return parseFloat(text) * root + "px";
        return text;
    }

    function readTokens() {
        const style = getComputedStyle(document.documentElement);
        const get = (name) => style.getPropertyValue(name).trim();
        const root = parseFloat(style.fontSize) || 16;
        const tokens = {};
        Object.entries(TOKEN_MAP).forEach(([key, cssVar]) => {
            tokens[key] = get(cssVar);
        });
        Object.entries(SIZE_TOKENS).forEach(([key, cssVar]) => {
            tokens[key] = toPx(get(cssVar), root);
        });
        return tokens;
    }

    let tokens = readTokens();
    let scopedTokens = null;

    function refreshTokens() {
        tokens = readTokens();
        return tokens;
    }

    function resolveColor(value) {
        if (tokens[value] !== undefined) return tokens[value];
        if (typeof value === "string" && value.startsWith("var(")) {
            const cssVar = value.slice(4, -1).trim();
            const key = Object.keys(TOKEN_MAP).find((name) => TOKEN_MAP[name] === cssVar);
            return key ? tokens[key] : value;
        }
        return value;
    }

    

    function tooltipBase() {
        return {
            trigger: "axis",
            backgroundColor: tokens.bg3,
            borderColor: tokens.border,
            borderWidth: 1,
            padding: [8, 12],
            textStyle: { color: tokens.fg1, fontSize: 12, fontFamily: tokens.fontFamily },
            extraCssText: `border-radius: ${tokens.radius}; box-shadow: ${tokens.shadowMd};`,
            axisPointer: { type: "line", lineStyle: { color: tokens.border, type: "dashed" } },
        };
    }

    function axisBase() {
        return {
            axisLine: { lineStyle: { color: tokens.border } },
            axisTick: { show: false },
            axisLabel: { color: tokens.fg2, fontSize: 11, fontFamily: tokens.fontFamily },
        };
    }

    function categoryAxis(data) {
        return Object.assign({ type: "category", data: data || [] }, axisBase());
    }

    function valueAxis(max) {
        const axis = Object.assign({ type: "value" }, axisBase(), {
            splitLine: { lineStyle: { color: tokens.border, type: "dashed" } },
        });
        if (max != null) axis.max = max;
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
            textStyle: { color: tokens.fg2, fontSize: 11, fontFamily: tokens.fontFamily },
            data: names,
            inactiveColor: tokens.border,
        };
    }

    function tooltipRow(color, label, value) {
        const dot = `<span style="display:inline-block;width:8px;height:8px;border-radius:2px;background:${color};margin-right:6px"></span>`;
        return `<div style="display:flex;align-items:center;gap:4px;margin-top:2px;font-size:12px">${dot}${label}: <b>${value}</b></div>`;
    }

    function radius() {
        return parseFloat(tokens.radius) || 8;
    }

    function tooltipRows(rows, header) {
        return (header ? `<div style="font-size:${tokens.fontSizeXs};color:${tokens.fg2};margin-bottom:4px">${header}</div>` : "") +
            rows.filter(Boolean).join("");
    }

    function baseOption() {
        return {
            backgroundColor: "transparent",
            animationDuration: 600,
            animationEasing: "cubicOut",
            textStyle: { fontFamily: tokens.fontFamily, fontSize: 11, color: tokens.fg2 },
            grid: { top: 28, left: 8, right: 12, bottom: 8, containLabel: true },
            tooltip: tooltipBase(),
        };
    }

    

    function seriesColor(series, name) {
        if (series.itemStyle && series.itemStyle.color) return series.itemStyle.color;
        const data = Array.isArray(series.data) ? series.data : [];
        const match = data.find((item) => item && item.name === name) || data[0];
        return match && match.itemStyle ? match.itemStyle.color : null;
    }

    function normalizeLegend(option) {
        const legends = Array.isArray(option.legend) ? option.legend : (option.legend ? [option.legend] : []);
        if (!legends.length || !Array.isArray(option.series)) return;

        legends.forEach((entry) => {
            entry.icon = "roundRect";
            entry.itemWidth = 8;
            entry.itemHeight = 8;
            if (!Array.isArray(entry.data)) return;
            entry.data = entry.data.map((item) => {
                const name = typeof item === "string" ? item : item.name;
                const series = option.series.find((s) => s.name === name);
                let color = series && seriesColor(series, name);
                if (!color) {
                    for (const candidate of option.series) {
                        const data = Array.isArray(candidate.data) ? candidate.data : [];
                        const match = data.find((d) => d && d.name === name && d.itemStyle && d.itemStyle.color);
                        if (match) {
                            color = match.itemStyle.color;
                            break;
                        }
                    }
                }
                if (!color) return item;
                const solid = String(color).replace(/^(#[0-9a-f]{6})[0-9a-f]{2}$/i, "$1");
                const base = typeof item === "string" ? { name } : Object.assign({}, item);
                base.itemStyle = { color: solid };
                return base;
            });
        });
    }

    

    function render(el, option) {
        if (!el) return null;
        if (typeof echarts === "undefined") {
            el.textContent = "ECharts no disponible";
            return null;
        }
        destroy(el);

        normalizeLegend(option);
        const chart = echarts.init(el, null, { renderer: "svg" });
        chart.setOption(option, true);
        el._chart = chart;

        const observer = new ResizeObserver(() => chart.resize());
        observer.observe(el);
        el._chartObserver = observer;

        return {
            element: el,
            chart,
            update(next) { chart.setOption(next, true); },
            resize() { chart.resize(); },
            destroy() { destroy(el); },
        };
    }

    function destroy(el) {
        if (!el || !el._chart) return;
        if (el._chartObserver) el._chartObserver.disconnect();
        el._chart.dispose();
        el._chart = null;
        el._chartObserver = null;
    }

    

    function validate(id, data) {
        const preset = window.ChartCatalog && window.ChartCatalog[id];
        if (!preset) return `Chart desconocido: ${id}`;
        const missing = (preset.dataKeys || []).filter((key) => data == null || data[key] === undefined);
        return missing.length ? `Faltan datos para ${id}: ${missing.join(", ")}` : null;
    }

    function mount(el, id, data, colors) {
        const preset = window.ChartCatalog && window.ChartCatalog[id];
        if (!preset) return null;
        const error = validate(id, data);
        if (error) throw new Error(error);
        const previous = scopedTokens;
        scopedTokens = colors ? Object.assign({}, tokens, colors) : null;
        try {
            return preset.render(el, data);
        } finally {
            scopedTokens = previous;
        }
    }

    window.Chart = {
        render,
        mount,
        destroy,
        validate,
        refreshTokens,
        get tokens() { return scopedTokens || tokens; },
        ui: {
            baseOption, tooltipBase, axisBase, categoryAxis, valueAxis,
            legend, tooltipRow, tooltipRows, resolveColor, radius,
        },
    };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", refreshTokens);
    } else {
        refreshTokens();
    }
})();
