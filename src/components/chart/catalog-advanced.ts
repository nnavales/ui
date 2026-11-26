




(() => {
    "use strict";

    type Point = [number, number];
    type Cell = [number, number, number];

    interface SankeyEdgeData {
        value: unknown;
        source: string;
        target: string;
    }

    interface TooltipParam {
        seriesName?: string;
        name?: string;
        color?: string;
        value: unknown;
        dataType?: string;
        data: SankeyEdgeData;
    }

    type TooltipOption = {
        [key: string]: unknown;
        formatter?: (param: TooltipParam) => string;
    };

    type ChartOption = {
        [key: string]: unknown;
        tooltip?: TooltipOption;
    };

    interface ChartTokens {
        chart1: string;
        chart9: string;
        destructive: string;
        surface: string;
        success: string;
        bg: string;
        foreground: string;
        mutedForeground: string;
        fontFamily: string;
        accent: string;
        border: string;
    }

    interface RenderResult {
        element: HTMLElement;
        chart: unknown;
        update(next: ChartOption): void;
        resize(): void;
        destroy(): void;
    }

    interface ChartUI {
        baseOption(): ChartOption;
        valueAxis(max?: number): Record<string, unknown>;
        categoryAxis(data: string[]): Record<string, unknown>;
        legend(names: string[]): Record<string, unknown>;
        tooltipBase(): TooltipOption;
        tooltipRow(color: unknown, label: unknown, value: unknown): string;
        tooltipRows(rows: string[], header?: unknown): string;
        palette(): string[] | null;
        charts(count: number): string[];
    }

    interface ChartAPI {
        tokens: ChartTokens;
        ui: ChartUI;
        render(el: HTMLElement, option: ChartOption): RenderResult | null;
    }

    interface TreeNode {
        name: string;
        value?: number;
        children?: TreeNode[];
        itemStyle?: { color?: string };
    }

    interface SankeyLink {
        source: string;
        target: string;
        value: number;
    }

    interface FunnelStep {
        name: string;
        value: number;
        itemStyle?: { color?: string };
    }

    interface RadarSeries {
        name: string;
        values: number[];
    }

    type ChartData = {
        points?: Point[];
        names?: string[];
        dimensions?: string[];
        pairs?: Point[];
        matrix?: number[][];
        tree?: TreeNode[];
        nodes?: string[];
        links?: SankeyLink[];
        steps?: FunnelStep[];
        indicators?: string[];
        series?: RadarSeries[];
        value?: unknown;
        name?: string;
    };

    interface Preset {
        id: string;
        title: string;
        example: string;
        group: string;
        dataKeys: string[];
        render(el: HTMLElement, data: ChartData): RenderResult | null;
    }

    interface ChartWindow extends Window {
        Chart: ChartAPI;
        ChartCatalog: Record<string, Preset>;
    }

    const chartWindow = (): ChartWindow => window as unknown as ChartWindow;
    const Chart = (): ChartAPI => chartWindow().Chart;

    function parseHex(value: unknown): number[] | null {
        const text = String(value || "").trim();
        const full = /^#([0-9a-f]{6})$/i.exec(text);
        const short = /^#([0-9a-f]{3})$/i.exec(text);
        if (full) return [0, 2, 4].map((i) => parseInt(full[1].slice(i, i + 2), 16));
        if (short) return short[1].split("").map((c) => parseInt(c + c, 16));
        return null;
    }

    function mixColor(a: unknown, b: unknown, t: number): number[] | null {
        const left = parseHex(a), right = parseHex(b);
        if (!left || !right) return null;
        return left.map((channel, i) => Math.round(channel + (right[i] - channel) * t));
    }

    function luminance(value: unknown): number {
        const rgb = parseHex(value);
        if (!rgb) return 0.5;
        const channels = rgb.map((c) => c / 255).map((c) =>
            c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
        return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
    }

    function labelColor(background: string | null, bg: string, foreground: string): string {
        const perceived = luminance(background);
        const foregroundIsDark = luminance(foreground) < luminance(bg);
        const darkText = foregroundIsDark ? foreground : bg;
        const lightText = foregroundIsDark ? bg : foreground;
        return perceived > 0.4 ? darkText : lightText;
    }

    
    function regression(): Preset {
        return {
            id: "regression",
            title: "Regression",
            example: "Linear Regression",
            group: "advanced",
            dataKeys: ["points", "names"],
            render(el: HTMLElement, data: ChartData) {
                const c = Chart(), t = c.tokens, ui = c.ui;
                const d = data || {};
                const pts = Array.isArray(d.points) ? d.points : [];
                const names = Array.isArray(d.names) ? d.names : [];
                const obsName = names[0] || "";
                const fitName = names[1] || "";

                let sx = 0, sy = 0, sxx = 0, sxy = 0;
                pts.forEach(([x, y]) => { sx += x; sy += y; sxx += x * x; sxy += x * y; });
                const n = pts.length;
                const denom = n * sxx - sx * sx;
                const slope = denom ? (n * sxy - sx * sy) / denom : 0;
                const intercept = n ? (sy - slope * sx) / n : 0;
                const xs = pts.map((p) => p[0]);
                const fitted = xs.length
                    ? [Math.min(...xs), Math.max(...xs)].map((x) => [x, slope * x + intercept])
                    : [];

                const option = Object.assign(ui.baseOption(), {
                    grid: { top: 26, left: 8, right: 18, bottom: 8, containLabel: true },
                    xAxis: ui.valueAxis(),
                    yAxis: ui.valueAxis(),
                    series: [
                        {
                            name: obsName, type: "scatter", symbolSize: 9, data: pts,
                            itemStyle: { color: t.chart1 + "CC", borderColor: t.chart1, borderWidth: 1 },
                        },
                        {
                            name: fitName, type: "line", showSymbol: false, smooth: false,
                            data: fitted, z: 3,
                            lineStyle: { color: t.chart9, width: 2 }, itemStyle: { color: t.chart9 },
                        },
                    ],
                    legend: ui.legend([obsName, fitName]),
                });
                option.tooltip = Object.assign(ui.tooltipBase(), {
                    trigger: "item",
                    formatter: (p: TooltipParam) => {
                        const fitting = p.seriesName === fitName;
                        const value = p.value as Point;
                        return ui.tooltipRows([
                            ui.tooltipRow(fitting ? t.chart9 : t.chart1, fitting ? fitName : obsName, value[1]),
                        ], `x = ${value[0]}`);
                    },
                });
                return c.render(el, option);
            },
        };
    }

    
    function scatterMatrix(): Preset {
        return {
            id: "scatter-matrix",
            title: "Scatter Matrix",
            example: "Scatter Matrix",
            group: "advanced",
            dataKeys: ["points", "dimensions", "pairs"],
            render(el: HTMLElement, data: ChartData) {
                const c = Chart(), t = c.tokens, ui = c.ui;
                const d = data || {};
                const points = Array.isArray(d.points) ? d.points : [];
                const dimensions = Array.isArray(d.dimensions) ? d.dimensions : [];
                const pairs = (Array.isArray(d.pairs) ? d.pairs : []).slice(0, 3);
                const palette = ui.palette() || ui.charts(9);
                const labels = pairs.map(([xi, yi]) => `${dimensions[xi] || "X"} vs ${dimensions[yi] || "Y"}`);

                const option = Object.assign(ui.baseOption(), {
                    xAxis: ui.valueAxis(),
                    yAxis: ui.valueAxis(),
                    legend: ui.legend(labels),
                    series: pairs.map((pair, i) => ({
                        name: labels[i],
                        type: "scatter",
                        symbolSize: 7,
                        data: points.map((row) => [row[pair[0]], row[pair[1]]]),
                        itemStyle: { color: palette[i % palette.length] + "CC", borderWidth: 0 },
                    })),
                });
                option.tooltip = Object.assign(ui.tooltipBase(), {
                    trigger: "item",
                    formatter: (p: TooltipParam) => {
                        const value = p.value as Point;
                        return ui.tooltipRows([
                            ui.tooltipRow(p.color, "X / Y", `${value[0]} / ${value[1]}`),
                        ], p.seriesName);
                    },
                });
                return c.render(el, option);
            },
        };
    }

    
    function correlationMatrix(): Preset {
        return {
            id: "correlation-matrix",
            title: "Correlation Matrix",
            example: "Correlation Matrix (Heatmap)",
            group: "advanced",
            dataKeys: ["dimensions", "matrix"],
            render(el: HTMLElement, data: ChartData) {
                const c = Chart(), t = c.tokens, ui = c.ui;
                const d = data || {};
                const dimensions = Array.isArray(d.dimensions) ? d.dimensions : [];
                const matrix = Array.isArray(d.matrix) ? d.matrix : [];
                const cells: { value: Cell; label: { color: string } }[] = [];
                matrix.forEach((row, i) => row.forEach((v, j) => {
                    const ratio = Math.max(0, Math.min(1, (Number(v) + 1) / 2));
                    const background = ratio < 0.5
                        ? mixColor(t.destructive, t.surface, ratio * 2)
                        : mixColor(t.surface, t.success, (ratio - 0.5) * 2);
                    const hex = background ? "#" + background.map((c) => c.toString(16).padStart(2, "0")).join("") : null;
                    cells.push({
                        value: [j, i, v],
                        label: { color: labelColor(hex, t.bg, t.foreground) },
                    });
                }));

                const option = Object.assign(ui.baseOption(), {
                    grid: { top: 26, left: 8, right: 12, bottom: 52, containLabel: true },
                    xAxis: ui.categoryAxis(dimensions),
                    yAxis: ui.categoryAxis(dimensions),
                    visualMap: {
                        show: false, min: -1, max: 1,
                        textStyle: { color: t.mutedForeground, fontSize: 11, fontFamily: t.fontFamily },
                        inRange: { color: [t.destructive, t.surface, t.success] },
                    },
                    series: [{
                        type: "heatmap", data: cells,
                        label: {
                            show: true, fontSize: 11, fontFamily: t.fontFamily,
                            formatter: (p: TooltipParam) => (p.value as Cell)[2],
                        },
                        itemStyle: { borderColor: t.surface, borderWidth: 2 },
                        emphasis: { itemStyle: { borderColor: t.foreground, borderWidth: 2 } },
                    }],
                });
                option.tooltip = Object.assign(ui.tooltipBase(), {
                    trigger: "item",
                    formatter: (p: TooltipParam) => {
                        const value = p.value as Cell;
                        return ui.tooltipRows([
                            ui.tooltipRow(t.accent, "Correlation", value[2]),
                        ], `${dimensions[value[0]]} ↔ ${dimensions[value[1]]}`);
                    },
                });
                return c.render(el, option);
            },
        };
    }

    
    
    
    function treemap(): Preset {
        return {
            id: "treemap",
            title: "Treemap",
            example: "Basic Treemap",
            group: "advanced",
            dataKeys: ["tree"],
            render(el: HTMLElement, data: ChartData) {
                const c = Chart(), t = c.tokens, ui = c.ui;
                const tree = Array.isArray(data.tree) ? data.tree : [];
                const palette = ui.palette() || ui.charts(9);
                const styled = tree.map((cat, i) => Object.assign({}, cat, {
                    itemStyle: { color: palette[i % palette.length] },
                    children: (Array.isArray(cat.children) ? cat.children : []).map((ch, j) => Object.assign({}, ch, {
                        itemStyle: { color: palette[i % palette.length] + (j % 2 ? "99" : "CC") },
                    })),
                }));

                const option = Object.assign(ui.baseOption(), {
                    series: [{
                        type: "treemap", data: styled, roam: false, nodeClick: false,
                        breadcrumb: { show: false },
                        label: { show: true, color: t.surface, fontSize: 11, fontFamily: t.fontFamily, formatter: "{b}\n{c}" },
                        upperLabel: { show: true, height: 20, color: t.surface, fontSize: 11, fontFamily: t.fontFamily },
                        itemStyle: { borderColor: t.surface, borderWidth: 2, gapWidth: 2 },
                        levels: [{}, { itemStyle: { borderWidth: 2, gapWidth: 2 } }, { itemStyle: { borderWidth: 1, gapWidth: 1 } }],
                    }],
                });
                option.tooltip = Object.assign(ui.tooltipBase(), {
                    trigger: "item",
                    formatter: (p: TooltipParam) => ui.tooltipRows([
                        ui.tooltipRow(p.color, "Amount", p.value),
                    ], p.name),
                });
                return c.render(el, option);
            },
        };
    }

    
    
    
    function sankey(): Preset {
        return {
            id: "sankey",
            title: "Sankey",
            example: "Basic Sankey",
            group: "advanced",
            dataKeys: ["nodes", "links"],
            render(el: HTMLElement, data: ChartData) {
                const c = Chart(), t = c.tokens, ui = c.ui;
                const d = data || {};
                const names = Array.isArray(d.nodes) ? d.nodes : [];
                const links = Array.isArray(d.links) ? d.links : [];
                const palette = ui.palette() || ui.charts(9);
                const nodes = names.map((name, i) => ({ name, itemStyle: { color: palette[i % palette.length] } }));

                const option = Object.assign(ui.baseOption(), {
                    series: [{
                        type: "sankey", data: nodes, links,
                        left: 8, right: 92, top: 18, bottom: 12,
                        nodeWidth: 14, nodeGap: 12, draggable: false, layoutIterations: 32,
                        label: { color: t.mutedForeground, fontSize: 11, fontFamily: t.fontFamily },
                        lineStyle: { color: "gradient", opacity: 0.35, curveness: 0.5 },
                        itemStyle: { borderWidth: 0 },
                        emphasis: { focus: "adjacency" },
                    }],
                });
                option.tooltip = Object.assign(ui.tooltipBase(), {
                    trigger: "item",
                    formatter: (p: TooltipParam) => {
                        if (p.dataType === "edge") {
                            return ui.tooltipRows([
                                ui.tooltipRow(t.chart1, "Flow", p.data.value),
                            ], `${p.data.source} → ${p.data.target}`);
                        }
                        return ui.tooltipRows([
                            ui.tooltipRow(p.color, "Total", p.value),
                        ], p.name);
                    },
                });
                return c.render(el, option);
            },
        };
    }

    
    function funnel(): Preset {
        return {
            id: "funnel",
            title: "Funnel",
            example: "Funnel Chart",
            group: "advanced",
            dataKeys: ["steps"],
            render(el: HTMLElement, data: ChartData) {
                const c = Chart(), t = c.tokens, ui = c.ui;
                const steps = Array.isArray(data.steps) ? data.steps : [];
                const palette = ui.palette() || ui.charts(9);
                const values = steps.map((s) => Number(s.value) || 0);
                const max = values.length ? Math.max(...values) : 0;

                const option = Object.assign(ui.baseOption(), {
                    series: [{
                        type: "funnel", left: "6%", top: 22, bottom: 12, width: "62%",
                        min: 0, max: max || 1, minSize: "18%", maxSize: "100%",
                        sort: "descending", gap: 4, funnelAlign: "center",
                        label: {
                            show: true, position: "right", color: t.mutedForeground,
                            fontSize: 11, fontFamily: t.fontFamily, formatter: "{b}  {c}",
                        },
                        labelLine: { length: 14, lineStyle: { color: t.border } },
                        itemStyle: { borderColor: t.surface, borderWidth: 2 },
                        data: steps.map((s, i) => Object.assign({}, s, { itemStyle: { color: palette[i % palette.length] } })),
                    }],
                });
                option.tooltip = Object.assign(ui.tooltipBase(), {
                    trigger: "item",
                    formatter: (p: TooltipParam) => ui.tooltipRows([
                        ui.tooltipRow(p.color, "Quantity", p.value),
                    ], p.name),
                });
                return c.render(el, option);
            },
        };
    }

    
    function radar(): Preset {
        return {
            id: "radar",
            title: "Radar",
            example: "Basic Radar",
            group: "advanced",
            dataKeys: ["indicators", "series"],
            render(el: HTMLElement, data: ChartData) {
                const c = Chart(), t = c.tokens, ui = c.ui;
                const d = data || {};
                const names = Array.isArray(d.indicators) ? d.indicators : [];
                const series = Array.isArray(d.series) ? d.series : [];
                const indicators = names.map((name) => ({ name }));
                const palette = ui.palette() || ui.charts(9);

                const option = Object.assign(ui.baseOption(), {
                    radar: {
                        indicator: indicators, center: ["50%", "54%"], radius: "62%", shape: "polygon",
                        axisName: { color: t.mutedForeground, fontSize: 11, fontFamily: t.fontFamily },
                        axisLine: { lineStyle: { color: t.border } },
                        splitLine: { lineStyle: { color: t.border } },
                        splitArea: { areaStyle: { color: [t.surface + "00", t.surface + "66"] } },
                    },
                    series: [{
                        type: "radar",
                        data: series.map((s, i) => {
                            const color = palette[i % palette.length];
                            return {
                                name: s.name, value: s.values,
                                itemStyle: { color },
                                lineStyle: { color, width: 2, type: i > 0 ? "dashed" : "solid" },
                                areaStyle: { color: color + (i > 0 ? "1F" : "33") },
                            };
                        }),
                    }],
                    legend: ui.legend(series.map((s) => s.name)),
                });
                option.tooltip = Object.assign(ui.tooltipBase(), {
                    trigger: "item",
                    formatter: (p: TooltipParam) => {
                        const value = p.value as number[];
                        return ui.tooltipRows(
                            indicators.map((ind, i) => ui.tooltipRow(p.color, ind.name, value[i])),
                            p.name
                        );
                    },
                });
                return c.render(el, option);
            },
        };
    }

    
    function gauge(): Preset {
        return {
            id: "gauge",
            title: "Gauge",
            example: "Gauge Basic Chart",
            group: "advanced",
            dataKeys: ["value", "name"],
            render(el: HTMLElement, data: ChartData) {
                const c = Chart(), t = c.tokens, ui = c.ui;
                const d = data || {};
                const value = d.value;
                const name = d.name || "";

                const option = Object.assign(ui.baseOption(), {
                    series: [{
                        type: "gauge", min: 0, max: 100, splitNumber: 10,
                        center: ["50%", "58%"], radius: "78%", startAngle: 210, endAngle: -30,
                        progress: { show: true, width: 14, roundCap: true, itemStyle: { color: t.chart1 } },
                        /* Static track tone, not an interaction state. */
                        axisLine: { lineStyle: { width: 14, color: [[1, t.bg]] } },
                        pointer: { width: 4, itemStyle: { color: t.chart1 } },
                        axisTick: { distance: -18, splitNumber: 5, lineStyle: { color: t.border, width: 1, length: 4 } },
                        splitLine: { distance: -20, length: 10, lineStyle: { color: t.border, width: 2 } },
                        axisLabel: { distance: -30, color: t.mutedForeground, fontSize: 11, fontFamily: t.fontFamily },
                        anchor: { show: true, size: 10, itemStyle: { color: t.chart1 } },
                        title: { show: true, offsetCenter: [0, "72%"], color: t.mutedForeground, fontSize: 11, fontFamily: t.fontFamily },
                        detail: { valueAnimation: true, offsetCenter: [0, "42%"], formatter: "{value}%", color: t.foreground, fontSize: 26, fontFamily: t.fontFamily },
                        data: [{ value, name }],
                    }],
                });
                option.tooltip = Object.assign(ui.tooltipBase(), {
                    trigger: "item",
                    formatter: (p: TooltipParam) => ui.tooltipRows([
                        ui.tooltipRow(t.chart1, "Value", `${p.value}%`),
                    ], p.name),
                });
                return c.render(el, option);
            },
        };
    }

    
    
    chartWindow().ChartCatalog = chartWindow().ChartCatalog || {};
    Object.assign(chartWindow().ChartCatalog, {
        regression: regression(),
        "scatter-matrix": scatterMatrix(),
        "correlation-matrix": correlationMatrix(),
        treemap: treemap(),
        sankey: sankey(),
        funnel: funnel(),
        radar: radar(),
        gauge: gauge(),
    });
})();
