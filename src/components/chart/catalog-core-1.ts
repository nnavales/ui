(() => {
    "use strict";

    interface Tokens {
        [key: string]: string;
    }

    interface Option {
        [key: string]: unknown;
    }

    interface BaseOption extends Option {
        grid: Record<string, unknown>;
    }

    interface Axis extends Option {
        type?: string;
        data?: readonly unknown[];
        axisLabel?: Option;
        max?: number;
    }

    interface TooltipParam {
        color: string;
        seriesName?: string;
        value: unknown;
        axisValue: string;
        dataIndex: number;
    }

    interface TooltipFormatter {
        (params: TooltipParam[]): string;
    }

    interface ChartUI {
        baseOption(): BaseOption;
        tooltipBase(): Option;
        categoryAxis(data: readonly unknown[]): Axis;
        valueAxis(max?: number | null): Axis;
        legend(names: readonly (string | undefined)[]): Option;
        tooltipRow(color: string, label: string | undefined, value: unknown): string;
        tooltipRows(rows: string[], header?: string | undefined): string;
        resolveColor(value: string): string;
        radius(): number;
        palette(): string[] | null;
        charts(count: number): string[];
    }

    interface ChartAPI {
        tokens: Tokens;
        ui: ChartUI;
        render(el: HTMLElement, option: Option): unknown;
    }

    type Catalog = Record<string, unknown>;

    interface ChartWindow {
        Chart: ChartAPI;
        ChartCatalog?: Catalog;
    }

    interface SeriesInput {
        name?: string;
        color?: string;
        data?: number[];
    }

    interface SeriesData {
        labels: string[];
        series: SeriesInput[];
        [key: string]: unknown;
    }

    interface SeriesWithData extends SeriesInput {
        data: number[];
    }

    interface HorizontalSeriesData {
        labels: string[];
        series: SeriesWithData[];
        [key: string]: unknown;
    }

    interface WaterfallStep {
        name: string;
        delta?: number | null;
    }

    interface StepsData {
        steps: WaterfallStep[];
        [key: string]: unknown;
    }

    interface WaterfallMeta {
        name: string;
        value: number;
        color: string;
    }

    const win = window as unknown as ChartWindow;

    function fade(color: string, top: string, bottom: string): Option {
        return {
            type: "linear", x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [{ offset: 0, color: color + top }, { offset: 1, color: color + bottom }],
        };
    }

    function alpha(color: string, suffix: string): string {
        return color + suffix;
    }

    function seriesColor(ui: ChartUI, series: SeriesInput, index: number, palette: string[]): string {
        const custom = ui.palette && ui.palette();
        return series.color ? ui.resolveColor(series.color)
            : (custom ? custom[index % custom.length] : palette[index % palette.length]);
    }

    function rowsTooltip(ui: ChartUI): TooltipFormatter {
        return (params: TooltipParam[]) => {
            const p = params[0];
            if (!p) return "";
            return ui.tooltipRows(
                [ui.tooltipRow(p.color, p.seriesName || "", p.value)],
                p.axisValue
            );
        };
    }

    function seriesTooltip(ui: ChartUI): TooltipFormatter {
        return (params: TooltipParam[]) => ui.tooltipRows(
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
            render(el: HTMLElement, data: SeriesData) {
                const t = win.Chart.tokens;
                const ui = win.Chart.ui;
                const s: SeriesInput = data.series[0] || { data: [] };
                const color = seriesColor(ui, s, 0, win.Chart.ui.palette() || win.Chart.ui.charts(9));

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
                return win.Chart.render(el, option);
            },
        },

        area: {
            id: "area",
            title: "Area",
            example: "Basic Area Chart",
            group: "core",
            dataKeys: ["labels", "series"],
            render(el: HTMLElement, data: SeriesData) {
                const t = win.Chart.tokens;
                const ui = win.Chart.ui;
                const s: SeriesInput = data.series[0] || { data: [] };
                const color = seriesColor(ui, s, 0, win.Chart.ui.palette() || win.Chart.ui.charts(9));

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
                return win.Chart.render(el, option);
            },
        },

        "area-stacked": {
            id: "area-stacked",
            title: "Stacked Area",
            example: "Stacked Area Chart",
            group: "core",
            dataKeys: ["labels", "series"],
            render(el: HTMLElement, data: SeriesData) {
                const t = win.Chart.tokens;
                const ui = win.Chart.ui;
                const colors = win.Chart.ui.palette() || win.Chart.ui.charts(9);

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
                return win.Chart.render(el, option);
            },
        },

        bar: {
            id: "bar",
            title: "Bar",
            example: "Basic Bar",
            group: "core",
            dataKeys: ["labels", "series"],
            render(el: HTMLElement, data: SeriesData) {
                const t = win.Chart.tokens;
                const ui = win.Chart.ui;
                const r = ui.radius();
                const s: SeriesInput = data.series[0] || { data: [] };
                const color = seriesColor(ui, s, 0, win.Chart.ui.palette() || win.Chart.ui.charts(9));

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
                return win.Chart.render(el, option);
            },
        },

        "bar-grouped": {
            id: "bar-grouped",
            title: "Grouped Bar",
            example: "Grouped Bar Chart",
            group: "core",
            dataKeys: ["labels", "series"],
            render(el: HTMLElement, data: SeriesData) {
                const t = win.Chart.tokens;
                const ui = win.Chart.ui;
                const r = ui.radius();
                const colors = win.Chart.ui.palette() || win.Chart.ui.charts(9);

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
                return win.Chart.render(el, option);
            },
        },

        "bar-stacked": {
            id: "bar-stacked",
            title: "Stacked Bar",
            example: "Stacked Bar Chart",
            group: "core",
            dataKeys: ["labels", "series"],
            render(el: HTMLElement, data: SeriesData) {
                const t = win.Chart.tokens;
                const ui = win.Chart.ui;
                const r = ui.radius();
                const colors = win.Chart.ui.palette() || win.Chart.ui.charts(9);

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
                return win.Chart.render(el, option);
            },
        },

        "bar-horizontal-stacked": {
            id: "bar-horizontal-stacked",
            title: "Horizontal Bar",
            example: "Stacked Horizontal Bar",
            group: "core",
            dataKeys: ["labels", "series"],
            render(el: HTMLElement, data: HorizontalSeriesData) {
                const t = win.Chart.tokens;
                const ui = win.Chart.ui;
                const r = ui.radius();
                const colors = win.Chart.ui.palette() || win.Chart.ui.charts(9);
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
                return win.Chart.render(el, option);
            },
        },

        waterfall: {
            id: "waterfall",
            title: "Waterfall",
            example: "Waterfall Chart",
            group: "core",
            dataKeys: ["steps"],
            render(el: HTMLElement, data: StepsData) {
                const t = win.Chart.tokens;
                const ui = win.Chart.ui;
                const r = ui.radius();
                const steps = data.steps;

                const placeholder: number[] = [];
                const bars: Array<{ value: number; itemStyle: { color: string; borderRadius: number[] } }> = [];
                const meta: WaterfallMeta[] = [];
                const running: number[] = [];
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
                            itemStyle: { color: t.surface + "00" },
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
                    formatter: (params: TooltipParam[]) => {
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
                return win.Chart.render(el, option);
            },
        },
    };

    win.ChartCatalog = win.ChartCatalog || {};
    Object.assign(win.ChartCatalog, CATALOG);
})();
