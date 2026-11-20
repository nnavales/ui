





(() => {
    "use strict";

    const ui = () => window.Chart.ui;
    const tokens = () => window.Chart.tokens;

    window.ChartCatalog = window.ChartCatalog || {};

    Object.assign(window.ChartCatalog, {
        pie: {
            id: "pie",
            title: "Pie",
            example: "Doughnut Chart",
            group: "core",
            dataKeys: ["items", "seriesName", "valueLabel", "shareLabel"],
            render(el, data) {
                const t = tokens();
                const u = ui();
                const { items, seriesName, valueLabel, shareLabel } = data;
                const palette = [t.sky, t.green, t.yellow, t.blue, t.lilac];
                const seriesData = items.map((item, i) => ({
                    name: item.name,
                    value: item.value,
                    itemStyle: {
                        color: palette[i % palette.length],
                        borderColor: t.bg2,
                        borderWidth: 2,
                    },
                }));
                const option = Object.assign(u.baseOption(), {
                    tooltip: Object.assign(u.tooltipBase(), {
                        trigger: "item",
                        formatter: (p) => u.tooltipRows([
                            u.tooltipRow(p.color, valueLabel, p.value),
                            u.tooltipRow(p.color, shareLabel, p.percent),
                        ], p.name),
                    }),
                    legend: u.legend(items.map((item) => item.name)),
                    series: [{
                        name: seriesName,
                        type: "pie",
                        radius: ["40%", "70%"],
                        center: ["50%", "56%"],
                        avoidLabelOverlap: true,
                        itemStyle: { borderRadius: u.radius() },
                        label: {
                            show: true,
                            color: t.fg1,
                            fontSize: 11,
                            fontFamily: t.fontFamily,
                            formatter: "{b}\n{d}%",
                        },
                        labelLine: { lineStyle: { color: t.border } },
                        emphasis: { scale: true, scaleSize: 6 },
                        data: seriesData,
                    }],
                });
                return window.Chart.render(el, option);
            },
        },

        scatter: {
            id: "scatter",
            title: "Scatter",
            example: "Basic Scatter Chart",
            group: "core",
            dataKeys: ["labels", "points", "seriesName", "xLabel", "yLabel"],
            render(el, data) {
                const t = tokens();
                const u = ui();
                const { labels, points, seriesName, xLabel, yLabel } = data;
                const option = Object.assign(u.baseOption(), {
                    tooltip: Object.assign(u.tooltipBase(), {
                        trigger: "item",
                        formatter: (p) => u.tooltipRows([
                            u.tooltipRow(t.sky, xLabel, p.value[0]),
                            u.tooltipRow(t.green, yLabel, p.value[1]),
                        ], labels[p.dataIndex]),
                    }),
                    xAxis: Object.assign(u.valueAxis(), { scale: true, name: xLabel }),
                    yAxis: Object.assign(u.valueAxis(), { scale: true, name: yLabel }),
                    series: [{
                        name: seriesName,
                        type: "scatter",
                        symbolSize: 13,
                        itemStyle: { color: t.sky + "CC", borderColor: t.sky, borderWidth: 1 },
                        emphasis: {
                            scale: 1.4,
                            itemStyle: { color: t.sky, borderColor: t.fg1, borderWidth: 1 },
                        },
                        data: points,
                    }],
                });
                return window.Chart.render(el, option);
            },
        },

        bubble: {
            id: "bubble",
            title: "Bubble",
            example: "Bubble Chart",
            group: "core",
            dataKeys: ["labels", "groups", "amountLabel", "frequencyLabel", "ticketLabel"],
            render(el, data) {
                const t = tokens();
                const u = ui();
                const { labels, groups, amountLabel, frequencyLabel, ticketLabel } = data;
                const palette = [t.sky, t.green, t.orange, t.yellow, t.lilac, t.blue];
                const series = groups.map((group, gi) => {
                    const color = palette[gi % palette.length];
                    return {
                        name: group.name,
                        type: "scatter",
                        symbolSize: (value) => Math.max(Math.sqrt(value[2]) * 1.5, 8),
                        itemStyle: {
                            color: color + "99",
                            borderColor: color,
                            borderWidth: 1.5,
                        },
                        emphasis: { focus: "series" },
                        data: group.points,
                    };
                });
                const option = Object.assign(u.baseOption(), {
                    tooltip: Object.assign(u.tooltipBase(), {
                        trigger: "item",
                        formatter: (p) => u.tooltipRows([
                            u.tooltipRow(p.color, amountLabel, p.value[0]),
                            u.tooltipRow(p.color, frequencyLabel, p.value[1]),
                            u.tooltipRow(p.color, ticketLabel, p.value[2]),
                        ], `${p.seriesName} · ${labels[p.dataIndex]}`),
                    }),
                    legend: u.legend(groups.map((group) => group.name)),
                    xAxis: Object.assign(u.valueAxis(), { scale: true, name: amountLabel }),
                    yAxis: Object.assign(u.valueAxis(), { scale: true, name: frequencyLabel }),
                    series,
                });
                return window.Chart.render(el, option);
            },
        },

        histogram: {
            id: "histogram",
            title: "Histogram",
            example: "Histogram with Custom Series",
            group: "core",
            dataKeys: [
                "bins", "min", "max", "binWidth",
                "amountLabel", "frequencyLabel", "rangeLabel", "tooltipTitle",
            ],
            render(el, data) {
                const t = tokens();
                const u = ui();
                const {
                    bins, min, max, binWidth,
                    amountLabel, frequencyLabel, rangeLabel, tooltipTitle,
                } = data;
                const option = Object.assign(u.baseOption(), {
                    tooltip: Object.assign(u.tooltipBase(), {
                        trigger: "item",
                        formatter: (p) => u.tooltipRows([
                            u.tooltipRow(t.blue, rangeLabel, `${p.value[0]} – ${p.value[0] + binWidth}`),
                            u.tooltipRow(t.sky, frequencyLabel, p.value[1]),
                        ], tooltipTitle),
                    }),
                    xAxis: Object.assign(
                        u.valueAxis(),
                        { min, max, interval: binWidth, name: amountLabel }
                    ),
                    yAxis: Object.assign(u.valueAxis(), { name: frequencyLabel }),
                    series: [{
                        name: frequencyLabel,
                        type: "custom",
                        encode: { x: 0, y: 1 },
                        renderItem: (params, api) => {
                            const start = api.coord([api.value(0), 0]);
                            const end = api.coord([api.value(0) + binWidth, api.value(1)]);
                            return {
                                type: "rect",
                                shape: {
                                    x: start[0] + 1,
                                    y: end[1],
                                    width: Math.max(end[0] - start[0] - 2, 1),
                                    height: Math.max(start[1] - end[1], 0),
                                },
                                style: { fill: t.blue + "CC", stroke: t.blue, lineWidth: 1 },
                            };
                        },
                        data: bins,
                    }],
                });
                return window.Chart.render(el, option);
            },
        },

        boxplot: {
            id: "boxplot",
            title: "Boxplot",
            example: "Multiple Categories",
            group: "core",
            dataKeys: [
                "categories", "boxes", "outliers",
                "boxLabel", "outlierLabel",
                "minLabel", "q1Label", "medianLabel", "q3Label", "maxLabel",
                "outlierValueLabel",
            ],
            render(el, data) {
                const t = tokens();
                const u = ui();
                const {
                    categories, boxes, outliers,
                    boxLabel, outlierLabel,
                    minLabel, q1Label, medianLabel, q3Label, maxLabel,
                    outlierValueLabel,
                } = data;
                const option = Object.assign(u.baseOption(), {
                    tooltip: Object.assign(u.tooltipBase(), {
                        trigger: "item",
                        formatter: (params) => {
                            const p = Array.isArray(params) ? params[0] : params;
                            if (p.seriesType === "boxplot") {
                                const v = p.value;
                                return u.tooltipRows([
                                    u.tooltipRow(t.fg2, maxLabel, v[4]),
                                    u.tooltipRow(t.blue, q3Label, v[3]),
                                    u.tooltipRow(t.sky, medianLabel, v[2]),
                                    u.tooltipRow(t.blue, q1Label, v[1]),
                                    u.tooltipRow(t.fg2, minLabel, v[0]),
                                ], categories[p.dataIndex]);
                            }
                            return u.tooltipRows([
                                u.tooltipRow(t.red, outlierValueLabel, p.value[1]),
                            ], categories[p.value[0]]);
                        },
                    }),
                    legend: u.legend([boxLabel, outlierLabel]),
                    xAxis: u.categoryAxis(categories),
                    yAxis: Object.assign(u.valueAxis(), { scale: true }),
                    series: [
                        {
                            name: boxLabel,
                            type: "boxplot",
                            data: boxes,
                            itemStyle: {
                                color: t.blue + "44",
                                borderColor: t.blue,
                                borderWidth: 2,
                            },
                            emphasis: {
                                itemStyle: { color: t.blue + "77", borderColor: t.sky, borderWidth: 2 },
                            },
                        },
                        {
                            name: outlierLabel,
                            type: "scatter",
                            data: outliers,
                            symbolSize: 8,
                            itemStyle: { color: t.red + "CC", borderColor: t.red, borderWidth: 1 },
                        },
                    ],
                });
                return window.Chart.render(el, option);
            },
        },

        "heatmap-cartesian": {
            id: "heatmap-cartesian",
            title: "Heatmap",
            example: "Heatmap on Cartesian",
            group: "core",
            dataKeys: [
                "categories", "months", "matrix", "seriesName", "amountLabel",
                "visualMin", "visualMax", "highLabel", "lowLabel",
            ],
            render(el, data) {
                const t = tokens();
                const u = ui();
                const {
                    categories, months, matrix, seriesName, amountLabel,
                    visualMin, visualMax, highLabel, lowLabel,
                } = data;
                const palette = Array.isArray(data.colors) && data.colors.length
                    ? data.colors
                    : [t.blue, t.sky, t.green, t.yellow, t.red];
                const option = Object.assign(u.baseOption(), {
                    grid: { top: 8, left: 8, right: 8, bottom: 8, containLabel: true },
                    tooltip: Object.assign(u.tooltipBase(), {
                        trigger: "item",
                        position: "top",
                        formatter: (p) => u.tooltipRows([
                            u.tooltipRow(t.sky, amountLabel, p.value[2]),
                        ], `${categories[p.value[0]]} · ${months[p.value[1]]}`),
                    }),
                    xAxis: Object.assign(u.categoryAxis(categories), {
                        splitArea: { show: false },
                        axisLabel: { color: t.fg2, fontSize: 10, fontFamily: t.fontFamily, interval: 0 },
                    }),
                    yAxis: Object.assign(u.categoryAxis(months), {
                        splitArea: { show: false },
                        axisLabel: { color: t.fg2, fontSize: 10, fontFamily: t.fontFamily },
                    }),
                    visualMap: {
                        show: false,
                        min: visualMin,
                        max: visualMax,
                        inRange: { color: palette },
                    },
                    series: [{
                        name: seriesName,
                        type: "heatmap",
                        data: matrix,
                        label: {
                            show: true,
                            color: t.bg1,
                            fontFamily: t.fontFamily,
                            fontSize: 10,
                            fontWeight: "bold",
                            formatter: (p) => p.value[2] == null ? "" : String(p.value[2]),
                        },
                        itemStyle: { borderColor: t.bg2, borderWidth: 2, borderRadius: 2 },
                        emphasis: { itemStyle: { borderColor: t.fg1, borderWidth: 2 } },
                    }],
                });
                return window.Chart.render(el, option);
            },
        },

        candlestick: {
            id: "candlestick",
            title: "Candlestick",
            example: "Basic Candlestick",
            group: "core",
            dataKeys: [
                "labels", "ohlc", "seriesName",
                "openLabel", "closeLabel", "lowLabel", "highLabel",
            ],
            render(el, data) {
                const t = tokens();
                const u = ui();
                const { labels, ohlc, seriesName, openLabel, closeLabel, lowLabel, highLabel } = data;
                const option = Object.assign(u.baseOption(), {
                    tooltip: Object.assign(u.tooltipBase(), {
                        trigger: "axis",
                        axisPointer: {
                            type: "cross",
                            lineStyle: { color: t.border, type: "dashed" },
                            crossStyle: { color: t.border, type: "dashed" },
                            label: { backgroundColor: t.bg3, color: t.fg1 },
                        },
                        formatter: (params) => {
                            const p = params[0];
                            const raw = p.data || [];
                            const v = raw.length >= 4 ? raw : (p.value || []);
                            return u.tooltipRows([
                                u.tooltipRow(t.fg2, openLabel, v[0]),
                                u.tooltipRow(t.fg2, closeLabel, v[1]),
                                u.tooltipRow(t.blue, lowLabel, v[2]),
                                u.tooltipRow(t.orange, highLabel, v[3]),
                            ], labels[p.dataIndex] || p.axisValue);
                        },
                    }),
                    xAxis: u.categoryAxis(labels),
                    yAxis: Object.assign(u.valueAxis(), { scale: true }),
                    series: [{
                        name: seriesName,
                        type: "candlestick",
                        data: ohlc,
                        itemStyle: {
                            color: t.green,
                            color0: t.red,
                            borderColor: t.green,
                            borderColor0: t.red,
                        },
                    }],
                });
                return window.Chart.render(el, option);
            },
        },
    });
})();
