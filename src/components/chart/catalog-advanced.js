




(() => {
    "use strict";

    const Chart = () => window.Chart;

    
    function regression() {
        return {
            id: "regression",
            title: "Regression",
            example: "Linear Regression",
            group: "advanced",
            dataKeys: ["points", "names"],
            render(el, data) {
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
                            itemStyle: { color: t.sky + "CC", borderColor: t.sky, borderWidth: 1 },
                        },
                        {
                            name: fitName, type: "line", showSymbol: false, smooth: false,
                            data: fitted, z: 3,
                            lineStyle: { color: t.red, width: 2 }, itemStyle: { color: t.red },
                        },
                    ],
                    legend: ui.legend([obsName, fitName]),
                });
                option.tooltip = Object.assign(ui.tooltipBase(), {
                    trigger: "item",
                    formatter: (p) => {
                        const fitting = p.seriesName === fitName;
                        return ui.tooltipRows([
                            ui.tooltipRow(fitting ? t.red : t.sky, fitting ? fitName : obsName, p.value[1]),
                        ], `x = ${p.value[0]}`);
                    },
                });
                return c.render(el, option);
            },
        };
    }

    
    function scatterMatrix() {
        return {
            id: "scatter-matrix",
            title: "Scatter Matrix",
            example: "Scatter Matrix",
            group: "advanced",
            dataKeys: ["points", "dimensions", "pairs"],
            render(el, data) {
                const c = Chart(), t = c.tokens, ui = c.ui;
                const d = data || {};
                const points = Array.isArray(d.points) ? d.points : [];
                const dimensions = Array.isArray(d.dimensions) ? d.dimensions : [];
                const pairs = (Array.isArray(d.pairs) ? d.pairs : []).slice(0, 3);
                const palette = [t.sky, t.green, t.lilac];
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
                    formatter: (p) => ui.tooltipRows([
                        ui.tooltipRow(p.color, "X / Y", `${p.value[0]} / ${p.value[1]}`),
                    ], p.seriesName),
                });
                return c.render(el, option);
            },
        };
    }

    
    function correlationMatrix() {
        return {
            id: "correlation-matrix",
            title: "Correlation Matrix",
            example: "Correlation Matrix (Heatmap)",
            group: "advanced",
            dataKeys: ["dimensions", "matrix"],
            render(el, data) {
                const c = Chart(), t = c.tokens, ui = c.ui;
                const d = data || {};
                const dimensions = Array.isArray(d.dimensions) ? d.dimensions : [];
                const matrix = Array.isArray(d.matrix) ? d.matrix : [];
                const cells = [];
                matrix.forEach((row, i) => row.forEach((v, j) => cells.push([j, i, v])));

                const option = Object.assign(ui.baseOption(), {
                    grid: { top: 26, left: 8, right: 12, bottom: 52, containLabel: true },
                    xAxis: ui.categoryAxis(dimensions),
                    yAxis: ui.categoryAxis(dimensions),
                    visualMap: {
                        show: false, min: -1, max: 1,
                        textStyle: { color: t.fg2, fontSize: 11, fontFamily: t.fontFamily },
                        inRange: { color: [t.red, t.bg2, t.green] },
                    },
                    series: [{
                        type: "heatmap", data: cells,
                        label: {
                            show: true, color: t.fg1, fontSize: 11, fontFamily: t.fontFamily,
                            formatter: (p) => p.value[2],
                        },
                        itemStyle: { borderColor: t.bg3, borderWidth: 2 },
                        emphasis: { itemStyle: { borderColor: t.fg1, borderWidth: 2 } },
                    }],
                });
                option.tooltip = Object.assign(ui.tooltipBase(), {
                    trigger: "item",
                    formatter: (p) => ui.tooltipRows([
                        ui.tooltipRow(t.lilac, "Correlación", p.value[2]),
                    ], `${dimensions[p.value[0]]} ↔ ${dimensions[p.value[1]]}`),
                });
                return c.render(el, option);
            },
        };
    }

    
    
    
    function treemap() {
        return {
            id: "treemap",
            title: "Treemap",
            example: "Basic Treemap",
            group: "advanced",
            dataKeys: ["tree"],
            render(el, data) {
                const c = Chart(), t = c.tokens, ui = c.ui;
                const tree = Array.isArray(data && data.tree) ? data.tree : [];
                const palette = [t.sky, t.green, t.yellow, t.red, t.lilac];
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
                        label: { show: true, color: t.bg2, fontSize: 11, fontFamily: t.fontFamily, formatter: "{b}\n{c}" },
                        upperLabel: { show: true, height: 20, color: t.bg2, fontSize: 11, fontFamily: t.fontFamily },
                        itemStyle: { borderColor: t.bg2, borderWidth: 2, gapWidth: 2 },
                        levels: [{}, { itemStyle: { borderWidth: 2, gapWidth: 2 } }, { itemStyle: { borderWidth: 1, gapWidth: 1 } }],
                    }],
                });
                option.tooltip = Object.assign(ui.tooltipBase(), {
                    trigger: "item",
                    formatter: (p) => ui.tooltipRows([
                        ui.tooltipRow(p.color, "Monto", p.value),
                    ], p.name),
                });
                return c.render(el, option);
            },
        };
    }

    
    
    
    function sankey() {
        return {
            id: "sankey",
            title: "Sankey",
            example: "Basic Sankey",
            group: "advanced",
            dataKeys: ["nodes", "links"],
            render(el, data) {
                const c = Chart(), t = c.tokens, ui = c.ui;
                const d = data || {};
                const names = Array.isArray(d.nodes) ? d.nodes : [];
                const links = Array.isArray(d.links) ? d.links : [];
                const palette = [t.sky, t.green, t.lilac, t.yellow, t.blue, t.orange, t.red];
                const nodes = names.map((name, i) => ({ name, itemStyle: { color: palette[i % palette.length] } }));

                const option = Object.assign(ui.baseOption(), {
                    series: [{
                        type: "sankey", data: nodes, links,
                        left: 8, right: 92, top: 18, bottom: 12,
                        nodeWidth: 14, nodeGap: 12, draggable: false, layoutIterations: 32,
                        label: { color: t.fg2, fontSize: 11, fontFamily: t.fontFamily },
                        lineStyle: { color: "gradient", opacity: 0.35, curveness: 0.5 },
                        itemStyle: { borderWidth: 0 },
                        emphasis: { focus: "adjacency" },
                    }],
                });
                option.tooltip = Object.assign(ui.tooltipBase(), {
                    trigger: "item",
                    formatter: (p) => {
                        if (p.dataType === "edge") {
                            return ui.tooltipRows([
                                ui.tooltipRow(t.blue, "Flujo", p.data.value),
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

    
    function funnel() {
        return {
            id: "funnel",
            title: "Funnel",
            example: "Funnel Chart",
            group: "advanced",
            dataKeys: ["steps"],
            render(el, data) {
                const c = Chart(), t = c.tokens, ui = c.ui;
                const steps = Array.isArray(data && data.steps) ? data.steps : [];
                const palette = [t.sky, t.blue, t.green, t.yellow, t.orange];
                const values = steps.map((s) => Number(s.value) || 0);
                const max = values.length ? Math.max(...values) : 0;

                const option = Object.assign(ui.baseOption(), {
                    series: [{
                        type: "funnel", left: "6%", top: 22, bottom: 12, width: "62%",
                        min: 0, max: max || 1, minSize: "18%", maxSize: "100%",
                        sort: "descending", gap: 4, funnelAlign: "center",
                        label: {
                            show: true, position: "right", color: t.fg2,
                            fontSize: 11, fontFamily: t.fontFamily, formatter: "{b}  {c}",
                        },
                        labelLine: { length: 14, lineStyle: { color: t.border } },
                        itemStyle: { borderColor: t.bg2, borderWidth: 2 },
                        data: steps.map((s, i) => Object.assign({}, s, { itemStyle: { color: palette[i % palette.length] } })),
                    }],
                });
                option.tooltip = Object.assign(ui.tooltipBase(), {
                    trigger: "item",
                    formatter: (p) => ui.tooltipRows([
                        ui.tooltipRow(p.color, "Cantidad", p.value),
                    ], p.name),
                });
                return c.render(el, option);
            },
        };
    }

    
    function radar() {
        return {
            id: "radar",
            title: "Radar",
            example: "Basic Radar",
            group: "advanced",
            dataKeys: ["indicators", "series"],
            render(el, data) {
                const c = Chart(), t = c.tokens, ui = c.ui;
                const d = data || {};
                const names = Array.isArray(d.indicators) ? d.indicators : [];
                const series = Array.isArray(d.series) ? d.series : [];
                const indicators = names.map((name) => ({ name }));
                const palette = [t.sky, t.lilac, t.green, t.orange, t.blue, t.yellow];

                const option = Object.assign(ui.baseOption(), {
                    radar: {
                        indicator: indicators, center: ["50%", "54%"], radius: "62%", shape: "polygon",
                        axisName: { color: t.fg2, fontSize: 11, fontFamily: t.fontFamily },
                        axisLine: { lineStyle: { color: t.border } },
                        splitLine: { lineStyle: { color: t.border } },
                        splitArea: { areaStyle: { color: [t.bg2 + "00", t.bg2 + "66"] } },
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
                    formatter: (p) => ui.tooltipRows(
                        indicators.map((ind, i) => ui.tooltipRow(p.color, ind.name, p.value[i])),
                        p.name
                    ),
                });
                return c.render(el, option);
            },
        };
    }

    
    function gauge() {
        return {
            id: "gauge",
            title: "Gauge",
            example: "Gauge Basic Chart",
            group: "advanced",
            dataKeys: ["value", "name"],
            render(el, data) {
                const c = Chart(), t = c.tokens, ui = c.ui;
                const d = data || {};
                const value = d.value;
                const name = d.name || "";

                const option = Object.assign(ui.baseOption(), {
                    series: [{
                        type: "gauge", min: 0, max: 100, splitNumber: 10,
                        center: ["50%", "58%"], radius: "78%", startAngle: 210, endAngle: -30,
                        progress: { show: true, width: 14, roundCap: true, itemStyle: { color: t.sky } },
                        axisLine: { lineStyle: { width: 14, color: [[1, t.bg3]] } },
                        pointer: { width: 4, itemStyle: { color: t.sky } },
                        axisTick: { distance: -18, splitNumber: 5, lineStyle: { color: t.border, width: 1, length: 4 } },
                        splitLine: { distance: -20, length: 10, lineStyle: { color: t.border, width: 2 } },
                        axisLabel: { distance: -30, color: t.fg2, fontSize: 11, fontFamily: t.fontFamily },
                        anchor: { show: true, size: 10, itemStyle: { color: t.sky } },
                        title: { show: true, offsetCenter: [0, "72%"], color: t.fg2, fontSize: 11, fontFamily: t.fontFamily },
                        detail: { valueAnimation: true, offsetCenter: [0, "42%"], formatter: "{value}%", color: t.fg1, fontSize: 26, fontFamily: t.fontFamily },
                        data: [{ value, name }],
                    }],
                });
                option.tooltip = Object.assign(ui.tooltipBase(), {
                    trigger: "item",
                    formatter: (p) => ui.tooltipRows([
                        ui.tooltipRow(t.sky, "Valor", `${p.value}%`),
                    ], p.name),
                });
                return c.render(el, option);
            },
        };
    }

    
    
    window.ChartCatalog = window.ChartCatalog || {};
    Object.assign(window.ChartCatalog, {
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
