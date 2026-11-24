






(() => {
    "use strict";

    
    function fade(color, top, bottom) {
        return {
            type: "linear", x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [{ offset: 0, color: color + top }, { offset: 1, color: color + bottom }],
        };
    }

    
    function alpha(color, suffix) {
        return color + suffix;
    }

    
    function seriesColor(ui, series, index, palette) {
        const custom = ui.palette && ui.palette();
        return series.color ? ui.resolveColor(series.color)
            : (custom ? custom[index % custom.length] : palette[index % palette.length]);
    }

    
    function rowsTooltip(ui) {
        return (params) => {
            const p = params[0];
            if (!p) return "";
            return ui.tooltipRows(
                [ui.tooltipRow(p.color, p.seriesName || "", p.value)],
                p.axisValue
            );
        };
    }

    
    function seriesTooltip(ui) {
        return (params) => ui.tooltipRows(
            params.map((p) => ui.tooltipRow(p.color, p.seriesName, p.value)),
            params[0] ? params[0].axisValue : ""
        );
    }

    const CATALOG = {
        line: {
            id: "line",
            title: "Line",
            example: "Basic Line Chart",
            group: "core",
            dataKeys: ["labels", "series"],
            render(el, data) {
                const t = window.Chart.tokens;
                const ui = window.Chart.ui;
                const s = data.series[0] || { data: [] };
                const color = seriesColor(ui, s, 0, window.Chart.ui.palette() || window.Chart.ui.charts(9));

                const option = Object.assign(ui.baseOption(), {
                    xAxis: ui.categoryAxis(data.labels),
                    yAxis: ui.valueAxis(),
                    series: [{
                        name: s.name,
                        type: "line",
                        data: s.data || [],
                        smooth: true,
                        showSymbol: false,
                        symbol: "circle",
                        symbolSize: 6,
                        lineStyle: { color, width: 2.5 },
                        itemStyle: { color, borderWidth: 0 },
                        emphasis: { focus: "series" },
                    }],
                });
                option.tooltip = Object.assign(ui.tooltipBase(), {
                    formatter: rowsTooltip(ui),
                });
                return window.Chart.render(el, option);
            },
        },

        area: {
            id: "area",
            title: "Area",
            example: "Basic Area Chart",
            group: "core",
            dataKeys: ["labels", "series"],
            render(el, data) {
                const t = window.Chart.tokens;
                const ui = window.Chart.ui;
                const s = data.series[0] || { data: [] };
                const color = seriesColor(ui, s, 0, window.Chart.ui.palette() || window.Chart.ui.charts(9));

                const option = Object.assign(ui.baseOption(), {
                    xAxis: ui.categoryAxis(data.labels),
                    yAxis: ui.valueAxis(),
                    series: [{
                        name: s.name,
                        type: "line",
                        data: s.data || [],
                        smooth: true,
                        showSymbol: false,
                        lineStyle: { color, width: 2.5 },
                        itemStyle: { color, borderWidth: 0 },
                        areaStyle: { color: fade(color, "55", "05") },
                        emphasis: { focus: "series" },
                    }],
                });
                option.tooltip = Object.assign(ui.tooltipBase(), {
                    formatter: rowsTooltip(ui),
                });
                return window.Chart.render(el, option);
            },
        },

        "area-stacked": {
            id: "area-stacked",
            title: "Stacked Area",
            example: "Stacked Area Chart",
            group: "core",
            dataKeys: ["labels", "series"],
            render(el, data) {
                const t = window.Chart.tokens;
                const ui = window.Chart.ui;
                const colors = window.Chart.ui.palette() || window.Chart.ui.charts(9);

                const option = Object.assign(ui.baseOption(), {
                    xAxis: ui.categoryAxis(data.labels),
                    yAxis: ui.valueAxis(),
                    legend: ui.legend(data.series.map((s) => s.name)),
                    series: data.series.map((s, i) => {
                        const color = seriesColor(ui, s, i, colors);
                        return {
                            name: s.name,
                            type: "line",
                            stack: "total",
                            data: s.data || [],
                            smooth: true,
                            showSymbol: false,
                            lineStyle: { color, width: 1.5 },
                            itemStyle: { color, borderWidth: 0 },
                            areaStyle: { color: fade(color, "66", "18") },
                            emphasis: { focus: "series" },
                        };
                    }),
                });
                option.tooltip = Object.assign(ui.tooltipBase(), {
                    formatter: seriesTooltip(ui),
                });
                return window.Chart.render(el, option);
            },
        },

        bar: {
            id: "bar",
            title: "Bar",
            example: "Basic Bar",
            group: "core",
            dataKeys: ["labels", "series"],
            render(el, data) {
                const t = window.Chart.tokens;
                const ui = window.Chart.ui;
                const r = ui.radius();
                const s = data.series[0] || { data: [] };
                const color = seriesColor(ui, s, 0, window.Chart.ui.palette() || window.Chart.ui.charts(9));

                const option = Object.assign(ui.baseOption(), {
                    xAxis: ui.categoryAxis(data.labels),
                    yAxis: ui.valueAxis(),
                    series: [{
                        name: s.name,
                        type: "bar",
                        data: s.data || [],
                        barMaxWidth: 28,
                        itemStyle: { color, borderRadius: [r, r, 0, 0] },
                        emphasis: { focus: "series" },
                    }],
                });
                option.tooltip = Object.assign(ui.tooltipBase(), {
                    formatter: rowsTooltip(ui),
                });
                return window.Chart.render(el, option);
            },
        },

        "bar-grouped": {
            id: "bar-grouped",
            title: "Grouped Bar",
            example: "Grouped Bar Chart",
            group: "core",
            dataKeys: ["labels", "series"],
            render(el, data) {
                const t = window.Chart.tokens;
                const ui = window.Chart.ui;
                const r = ui.radius();
                const colors = window.Chart.ui.palette() || window.Chart.ui.charts(9);

                const option = Object.assign(ui.baseOption(), {
                    xAxis: ui.categoryAxis(data.labels),
                    yAxis: ui.valueAxis(),
                    legend: ui.legend(data.series.map((s) => s.name)),
                    series: data.series.map((s, i) => ({
                        name: s.name,
                        type: "bar",
                        data: s.data || [],
                        barMaxWidth: 18,
                        barGap: "12%",
                        barCategoryGap: "42%",
                        itemStyle: { color: seriesColor(ui, s, i, colors), borderRadius: [r, r, 0, 0] },
                        emphasis: { focus: "series" },
                    })),
                });
                option.tooltip = Object.assign(ui.tooltipBase(), {
                    formatter: seriesTooltip(ui),
                });
                return window.Chart.render(el, option);
            },
        },

        "bar-stacked": {
            id: "bar-stacked",
            title: "Stacked Bar",
            example: "Stacked Bar Chart",
            group: "core",
            dataKeys: ["labels", "series"],
            render(el, data) {
                const t = window.Chart.tokens;
                const ui = window.Chart.ui;
                const r = ui.radius();
                const colors = window.Chart.ui.palette() || window.Chart.ui.charts(9);

                const option = Object.assign(ui.baseOption(), {
                    xAxis: ui.categoryAxis(data.labels),
                    yAxis: ui.valueAxis(),
                    legend: ui.legend(data.series.map((s) => s.name)),
                    series: data.series.map((s, i) => ({
                        name: s.name,
                        type: "bar",
                        stack: "total",
                        data: s.data || [],
                        barMaxWidth: 32,
                        itemStyle: {
                            color: seriesColor(ui, s, i, colors),
                            borderRadius: i === data.series.length - 1 ? [r, r, 0, 0] : 0,
                        },
                        emphasis: { focus: "series" },
                    })),
                });
                option.tooltip = Object.assign(ui.tooltipBase(), {
                    formatter: seriesTooltip(ui),
                });
                return window.Chart.render(el, option);
            },
        },

        "bar-horizontal-stacked": {
            id: "bar-horizontal-stacked",
            title: "Horizontal Bar",
            example: "Stacked Horizontal Bar",
            group: "core",
            dataKeys: ["labels", "series"],
            render(el, data) {
                const t = window.Chart.tokens;
                const ui = window.Chart.ui;
                const r = ui.radius();
                const colors = window.Chart.ui.palette() || window.Chart.ui.charts(9);
                const last = data.series.length - 1;

                const yCats = data.labels.slice().reverse();
                const yAxis = ui.categoryAxis(yCats);
                yAxis.axisLabel = Object.assign({}, yAxis.axisLabel, { color: t.foreground });

                const option = Object.assign(ui.baseOption(), {
                    grid: Object.assign({}, ui.baseOption().grid, { top: 28, right: 24 }),
                    xAxis: ui.valueAxis(),
                    yAxis: yAxis,
                    legend: ui.legend(data.series.map((s) => s.name)),
                    series: data.series.map((s, i) => ({
                        name: s.name,
                        type: "bar",
                        stack: "total",
                        data: s.data.slice().reverse(),
                        barMaxWidth: 22,
                        itemStyle: {
                            color: seriesColor(ui, s, i, colors),
                            borderRadius: i === last ? [0, r, r, 0] : 0,
                        },
                        emphasis: { focus: "series" },
                    })),
                });
                option.tooltip = Object.assign(ui.tooltipBase(), {
                    formatter: seriesTooltip(ui),
                });
                return window.Chart.render(el, option);
            },
        },

        waterfall: {
            id: "waterfall",
            title: "Waterfall",
            example: "Waterfall Chart",
            group: "core",
            dataKeys: ["steps"],
            render(el, data) {
                const t = window.Chart.tokens;
                const ui = window.Chart.ui;
                const r = ui.radius();
                const steps = data.steps;

                const placeholder = [];
                const bars = [];
                const meta = [];
                const running = [];
                let cum = 0;

                steps.forEach((step) => {
                    if (step.delta == null) {
                        placeholder.push(0);
                        bars.push({ value: cum, itemStyle: { color: t.chart1, borderRadius: [r, r, 0, 0] } });
                        meta.push({ name: step.name, value: cum, color: t.chart1 });
                    } else if (step.delta >= 0) {
                        placeholder.push(cum);
                        bars.push({ value: step.delta, itemStyle: { color: t.success, borderRadius: [r, r, 0, 0] } });
                        meta.push({ name: step.name, value: step.delta, color: t.success });
                        cum += step.delta;
                    } else {
                        const next = cum + step.delta;
                        placeholder.push(next);
                        bars.push({ value: -step.delta, itemStyle: { color: t.destructive, borderRadius: [r, r, 0, 0] } });
                        meta.push({ name: step.name, value: step.delta, color: t.destructive });
                        cum = next;
                    }
                    running.push(cum);
                });

                const option = Object.assign(ui.baseOption(), {
                    xAxis: ui.categoryAxis(steps.map((s) => s.name)),
                    yAxis: ui.valueAxis(),
                    series: [
                        {
                            name: "placeholder",
                            type: "bar",
                            stack: "total",
                            silent: true,
                            itemStyle: { color: t.surface2 + "00" },
                            emphasis: { disabled: true },
                            data: placeholder,
                        },
                        {
                            name: "waterfall",
                            type: "bar",
                            stack: "total",
                            barMaxWidth: 36,
                            data: bars,
                        },
                    ],
                });
                option.tooltip = Object.assign(ui.tooltipBase(), {
                    formatter: (params) => {
                        const i = params[0] ? params[0].dataIndex : 0;
                        const m = meta[i];
                        if (!m) return "";
                        const sign = m.value < 0 ? "−" : "";
                        const rows = [
                            ui.tooltipRow(m.color, m.name, sign + Math.abs(m.value)),
                            '<div style="margin-top:4px;padding-top:4px;border-top:1px solid ' + t.border + '">Cumulative: <b>' + running[i] + "</b></div>",
                        ];
                        return ui.tooltipRows(rows, steps[i].name);
                    },
                });
                return window.Chart.render(el, option);
            },
        },
    };

    window.ChartCatalog = window.ChartCatalog || {};
    Object.assign(window.ChartCatalog, CATALOG);
})();
