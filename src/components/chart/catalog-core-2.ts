(() => {
    "use strict";

    type ChartOption = Record<string, unknown>;

    type ChartTokens = Record<string, string>;

    type ChartController = {
        element: HTMLElement;
        chart: unknown;
        update(next: ChartOption): void;
        resize(): void;
        destroy(): void;
    };

    type ChartUI = {
        baseOption(): ChartOption;
        tooltipBase(): ChartOption;
        categoryAxis(data: string[]): ChartOption;
        valueAxis(): ChartOption;
        legend(names: string[]): ChartOption;
        tooltipRow(color: string, label: string, value: unknown): string;
        tooltipRows(rows: string[], header?: string): string;
        radius(): number;
        palette(): string[] | null;
        charts(count: number): string[];
    };

    type ChartAPI = {
        render(el: HTMLElement, option: ChartOption): ChartController | null;
        ui: ChartUI;
        tokens: ChartTokens;
    };

    type WindowWithChart = Window & {
        Chart: ChartAPI;
        ChartCatalog: Record<string, unknown>;
    };

    type PieTooltipParam = { color: string; value: number; percent: number; name: string };
    type ArrayTooltipParam = { value: number[]; dataIndex: number; color: string; seriesName: string };
    type BoxplotTooltipParam = { seriesType?: string; dataIndex: number; value: number[] };
    type CandlestickTooltipParam = {
        data?: number[];
        value?: number[];
        dataIndex: number;
        axisValue: string;
    };
    type HeatmapLabelParam = { value: (number | null)[] };
    type CustomRenderAPI = {
        value(index: number): number;
        coord(point: number[]): number[];
    };

    type PieData = {
        items: { name: string; value: number }[];
        seriesName: string;
        valueLabel: string;
        shareLabel: string;
    };

    type ScatterData = {
        labels: string[];
        points: number[][];
        seriesName: string;
        xLabel: string;
        yLabel: string;
    };

    type BubbleData = {
        labels: string[];
        groups: { name: string; points: number[][] }[];
        amountLabel: string;
        frequencyLabel: string;
        ticketLabel: string;
    };

    type HistogramData = {
        bins: number[][];
        min: number;
        max: number;
        binWidth: number;
        amountLabel: string;
        frequencyLabel: string;
        rangeLabel: string;
        tooltipTitle: string;
    };

    type BoxplotData = {
        categories: string[];
        boxes: number[][];
        outliers: number[][];
        boxLabel: string;
        outlierLabel: string;
        minLabel: string;
        q1Label: string;
        medianLabel: string;
        q3Label: string;
        maxLabel: string;
        outlierValueLabel: string;
    };

    type HeatmapData = {
        categories: string[];
        months: string[];
        matrix: (number | null)[][];
        seriesName: string;
        amountLabel: string;
        visualMin: number;
        visualMax: number;
        highLabel: string;
        lowLabel: string;
        colors?: string[];
    };

    type CandlestickData = {
        labels: string[];
        ohlc: number[][];
        seriesName: string;
        openLabel: string;
        closeLabel: string;
        lowLabel: string;
        highLabel: string;
    };

    const chartWindow = window as unknown as WindowWithChart;

    const ui = (): ChartUI => chartWindow.Chart.ui;
    const tokens = (): ChartTokens => chartWindow.Chart.tokens;

    chartWindow.ChartCatalog = chartWindow.ChartCatalog || {};

    Object.assign(chartWindow.ChartCatalog, {
        pie: {
            id: "pie",
            title: "Pie",
            example: "Doughnut Chart",
            group: "core",
            dataKeys: ["items", "seriesName", "valueLabel", "shareLabel"],
            render(el: HTMLElement, data: PieData): ChartController | null {
                const t = tokens();
                const u = ui();
                const { items, seriesName, valueLabel, shareLabel } = data;
                const palette = chartWindow.Chart.ui.palette() || chartWindow.Chart.ui.charts(9);
                const seriesData = items.map((item, i) => ({
                    name: item.name,
                    value: item.value,
                    itemStyle: {
                        color: palette[i % palette.length],
                        borderColor: t.surface,
                        borderWidth: 2,
                    },
                }));
                const option = Object.assign(u.baseOption(), {
                    tooltip: Object.assign(u.tooltipBase(), {
                        trigger: "item",
                        formatter: (p: PieTooltipParam): string => u.tooltipRows([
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
                            color: t.foreground,
                            fontSize: 11,
                            fontFamily: t.fontFamily,
                            formatter: "{b}\n{d}%",
                        },
                        labelLine: { lineStyle: { color: t.border } },
                        emphasis: { scale: true, scaleSize: 6 },
                        data: seriesData,
                    }],
                });
                return chartWindow.Chart.render(el, option);
            },
        },

        scatter: {
            id: "scatter",
            title: "Scatter",
            example: "Basic Scatter Chart",
            group: "core",
            dataKeys: ["labels", "points", "seriesName", "xLabel", "yLabel"],
            render(el: HTMLElement, data: ScatterData): ChartController | null {
                const t = tokens();
                const u = ui();
                const { labels, points, seriesName, xLabel, yLabel } = data;
                const option = Object.assign(u.baseOption(), {
                    tooltip: Object.assign(u.tooltipBase(), {
                        trigger: "item",
                        formatter: (p: ArrayTooltipParam): string => u.tooltipRows([
                            u.tooltipRow(t.chart1, xLabel, p.value[0]),
                            u.tooltipRow(t.chart3, yLabel, p.value[1]),
                        ], labels[p.dataIndex]),
                    }),
                    xAxis: Object.assign(u.valueAxis(), { scale: true, name: xLabel }),
                    yAxis: Object.assign(u.valueAxis(), { scale: true, name: yLabel }),
                    series: [{
                        name: seriesName,
                        type: "scatter",
                        symbolSize: 13,
                        itemStyle: { color: t.chart1 + "CC", borderColor: t.chart1, borderWidth: 1 },
                        emphasis: {
                            scale: 1.4,
                            itemStyle: { color: t.chart1, borderColor: t.foreground, borderWidth: 1 },
                        },
                        data: points,
                    }],
                });
                return chartWindow.Chart.render(el, option);
            },
        },

        bubble: {
            id: "bubble",
            title: "Bubble",
            example: "Bubble Chart",
            group: "core",
            dataKeys: ["labels", "groups", "amountLabel", "frequencyLabel", "ticketLabel"],
            render(el: HTMLElement, data: BubbleData): ChartController | null {
                const t = tokens();
                const u = ui();
                const { labels, groups, amountLabel, frequencyLabel, ticketLabel } = data;
                const palette = chartWindow.Chart.ui.palette() || chartWindow.Chart.ui.charts(9);
                const series = groups.map((group, gi) => {
                    const color = palette[gi % palette.length];
                    return {
                        name: group.name,
                        type: "scatter",
                        symbolSize: (value: number[]): number => Math.max(Math.sqrt(value[2]) * 1.5, 8),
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
                        formatter: (p: ArrayTooltipParam): string => u.tooltipRows([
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
                return chartWindow.Chart.render(el, option);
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
            render(el: HTMLElement, data: HistogramData): ChartController | null {
                const t = tokens();
                const u = ui();
                const {
                    bins, min, max, binWidth,
                    amountLabel, frequencyLabel, rangeLabel, tooltipTitle,
                } = data;
                const option = Object.assign(u.baseOption(), {
                    tooltip: Object.assign(u.tooltipBase(), {
                        trigger: "item",
                        formatter: (p: ArrayTooltipParam): string => u.tooltipRows([
                            u.tooltipRow(t.chart1, rangeLabel, `${p.value[0]} – ${p.value[0] + binWidth}`),
                            u.tooltipRow(t.chart1, frequencyLabel, p.value[1]),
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
                        renderItem: (params: unknown, api: CustomRenderAPI): ChartOption => {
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
                                style: { fill: t.chart1 + "CC", stroke: t.chart1, lineWidth: 1 },
                            };
                        },
                        data: bins,
                    }],
                });
                return chartWindow.Chart.render(el, option);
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
            render(el: HTMLElement, data: BoxplotData): ChartController | null {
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
                        formatter: (params: BoxplotTooltipParam | BoxplotTooltipParam[]): string => {
                            const p = Array.isArray(params) ? params[0] : params;
                            if (p.seriesType === "boxplot") {
                                const v = p.value;
                                return u.tooltipRows([
                                    u.tooltipRow(t.mutedForeground, maxLabel, v[4]),
                                    u.tooltipRow(t.chart1, q3Label, v[3]),
                                    u.tooltipRow(t.chart1, medianLabel, v[2]),
                                    u.tooltipRow(t.chart1, q1Label, v[1]),
                                    u.tooltipRow(t.mutedForeground, minLabel, v[0]),
                                ], categories[p.dataIndex]);
                            }
                            return u.tooltipRows([
                                u.tooltipRow(t.chart9, outlierValueLabel, p.value[1]),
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
                                color: t.chart1 + "44",
                                borderColor: t.chart1,
                                borderWidth: 2,
                            },
                            emphasis: {
                                itemStyle: { color: t.chart1 + "77", borderColor: t.chart1, borderWidth: 2 },
                            },
                        },
                        {
                            name: outlierLabel,
                            type: "scatter",
                            data: outliers,
                            symbolSize: 8,
                            itemStyle: { color: t.chart9 + "CC", borderColor: t.chart9, borderWidth: 1 },
                        },
                    ],
                });
                return chartWindow.Chart.render(el, option);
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
            render(el: HTMLElement, data: HeatmapData): ChartController | null {
                const t = tokens();
                const u = ui();
                const {
                    categories, months, matrix, seriesName, amountLabel,
                    visualMin, visualMax, highLabel, lowLabel,
                } = data;
                const palette = Array.isArray(data.colors) && data.colors.length
                    ? data.colors
                    : chartWindow.Chart.ui.charts(9);
                const option = Object.assign(u.baseOption(), {
                    grid: { top: 8, left: 8, right: 8, bottom: 8, containLabel: true },
                    tooltip: Object.assign(u.tooltipBase(), {
                        trigger: "item",
                        position: "top",
                        formatter: (p: ArrayTooltipParam): string => u.tooltipRows([
                            u.tooltipRow(t.chart1, amountLabel, p.value[2]),
                        ], `${categories[p.value[0]]} · ${months[p.value[1]]}`),
                    }),
                    xAxis: Object.assign(u.categoryAxis(categories), {
                        splitArea: { show: false },
                        axisLabel: { color: t.mutedForeground, fontSize: 10, fontFamily: t.fontFamily, interval: 0 },
                    }),
                    yAxis: Object.assign(u.categoryAxis(months), {
                        splitArea: { show: false },
                        axisLabel: { color: t.mutedForeground, fontSize: 10, fontFamily: t.fontFamily },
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
                            color: t.surface,
                            fontFamily: t.fontFamily,
                            fontSize: 10,
                            fontWeight: "bold",
                            formatter: (p: HeatmapLabelParam): string => p.value[2] == null ? "" : String(p.value[2]),
                        },
                        itemStyle: { borderColor: t.surface, borderWidth: 2, borderRadius: 2 },
                        emphasis: { itemStyle: { borderColor: t.foreground, borderWidth: 2 } },
                    }],
                });
                return chartWindow.Chart.render(el, option);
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
            render(el: HTMLElement, data: CandlestickData): ChartController | null {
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
                            label: { backgroundColor: t.hover, color: t.foreground },
                        },
                        formatter: (params: CandlestickTooltipParam[]): string => {
                            const p = params[0];
                            const raw = p.data || [];
                            const v = raw.length >= 4 ? raw : (p.value || []);
                            return u.tooltipRows([
                                u.tooltipRow(t.mutedForeground, openLabel, v[0]),
                                u.tooltipRow(t.mutedForeground, closeLabel, v[1]),
                                u.tooltipRow(t.chart1, lowLabel, v[2]),
                                u.tooltipRow(t.chart2, highLabel, v[3]),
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
                            /* Gain/loss is semantic, not a categorical slot. */
                            color: t.success,
                            color0: t.destructive,
                            borderColor: t.success,
                            borderColor0: t.destructive,
                        },
                    }],
                });
                return chartWindow.Chart.render(el, option);
            },
        },
    });
})();
