











(() => {
    "use strict";

    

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
        foreground: "--foreground", mutedForeground: "--muted-foreground",
        bg: "--bg", surface2: "--surface-2", border: "--border",
        fontFamily: "--font-sans", radius: "--radius", shadowMd: "--shadow-md",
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
        const active = scopedTokens || tokens;
        if (active[value] !== undefined) return active[value];
        if (typeof value === "string" && value.startsWith("var(")) {
            const cssVar = value.slice(4, -1).trim();
            const key = Object.keys(TOKEN_MAP).find((name) => TOKEN_MAP[name] === cssVar);
            return key ? active[key] : value;
        }
        return value;
    }

    

    function tooltipBase() {
        const t = scopedTokens || tokens;
        return {
            trigger: "axis",
            backgroundColor: t.surface2,
            borderColor: t.border,
            borderWidth: 1,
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
            textStyle: { color: tokens.mutedForeground, fontSize: 11, fontFamily: tokens.fontFamily },
            data: names,
            inactiveColor: tokens.border,
        };
    }

    const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    })[char]);

    const safeColor = (value) =>
        /^(#[0-9a-fA-F]{3,8}|(rgb|rgba|hsl|hsla)\([0-9.,%\s]+\)|[a-zA-Z]+|var\(--[a-zA-Z0-9-]+\))$/.test(String(value || ""))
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
        if (series.itemStyle && series.itemStyle.color) return series.itemStyle.color;
        const data = Array.isArray(series.data) ? series.data : [];
        const match = data.find((item) => item && item.name === name) || data[0];
        return match && match.itemStyle ? match.itemStyle.color : null;
    }

    function normalizeLegend(option) {
        const legends = Array.isArray(option.legend) ? option.legend : (option.legend ? [option.legend] : []);
        if (!legends.length || !Array.isArray(option.series)) return;

        const seriesColors = new Map();
        const datumColors = new Map();
        option.series.forEach((series) => {
            if (series.name && !seriesColors.has(series.name)) {
                const color = seriesColor(series, series.name);
                if (color) seriesColors.set(series.name, color);
            }
            const data = Array.isArray(series.data) ? series.data : [];
            data.forEach((item) => {
                if (item && item.name && item.itemStyle && item.itemStyle.color &&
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
                const name = typeof item === "string" ? item : item.name;
                const color = colors.get(name);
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
        const opt = option || {};
        if (!el.hasAttribute("role")) el.setAttribute("role", "img");
        if (!el.hasAttribute("aria-label")) {
            const title = opt.title?.[0]?.text || opt.title?.text || el.dataset.label;
            if (title) el.setAttribute("aria-label", String(title));
        }
        if (typeof echarts === "undefined") {
            el.textContent = "ECharts unavailable";
            return null;
        }
        destroy(el);

        normalizeLegend(opt);
        const chart = echarts.init(el, null, { renderer: "svg" });
        chart.setOption(opt, true);
        el._chart = chart;
        el._chartDetachTimer = null;

        // Consumers should call destroy() when removing a chart element so the
        // ECharts instance and this observer are released. As a fallback, a detach
        // starts a short grace period so a transient DOM move can be reversed;
        // only a chart still detached when it expires is disposed.
        const clearDetachTimer = () => {
            if (el._chartDetachTimer) {
                clearTimeout(el._chartDetachTimer);
                el._chartDetachTimer = null;
            }
        };
        const observer = new ResizeObserver(() => {
            if (el.isConnected) {
                clearDetachTimer();
                chart.resize();
            } else if (!el._chartDetachTimer) {
                el._chartDetachTimer = setTimeout(() => {
                    el._chartDetachTimer = null;
                    if (!el.isConnected && el._chart === chart) destroy(el);
                }, 1000);
            }
        });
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
        if (!el) return;
        if (el._chartDetachTimer) {
            clearTimeout(el._chartDetachTimer);
            el._chartDetachTimer = null;
        }
        if (!el._chart) return;
        if (el._chartObserver) el._chartObserver.disconnect();
        el._chart.dispose();
        el._chart = null;
        el._chartObserver = null;
    }

    

    function validate(id, data) {
        const preset = window.ChartCatalog && window.ChartCatalog[id];
        if (!preset) return `Unknown chart: ${id}`;
        const keys = preset.dataKeys || [];
        const missing = keys.filter((key) => data == null || data[key] === undefined);
        if (missing.length) return `Missing data for ${id}: ${missing.join(", ")}`;
        const empty = keys.filter((key) => Array.isArray(data[key]) && data[key].length === 0);
        return empty.length ? `Empty data for ${id}: ${empty.join(", ")}` : null;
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
