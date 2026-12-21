import type { ChartInternalApi } from "./chart.js";
import { catalog } from "./catalog-registry.js";
import type { ChartGeometry } from "./chart-style.js";

export function register(api: ChartInternalApi): void {

type ChartOption = NonNullable<Parameters<ChartInternalApi["render"]>[1]>;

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
 withAlpha(color: unknown, alpha: number): string;
 palette(): string[] | null;
 geometry(): ChartGeometry;
 charts(count: number): string[];
};

type PieTooltipParam = { color: string; value: number; percent: number; name: string };
type ArrayTooltipParam = { value: number[]; dataIndex: number; color: string; seriesName: string; seriesIndex: number };
type BoxplotTooltipParam = { seriesType?: string; dataIndex: number; value?: number[]; data?: number[] };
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

type QuadrantItem = { name: string; x: number; y: number; size?: number; src?: string; hideLabel?: boolean };

type QuadrantData = {
 items: QuadrantItem[];
 xAxis?: { left?: string; right?: string; min?: number; max?: number };
 yAxis?: { top?: string; bottom?: string; min?: number; max?: number };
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

const ui = (): ChartUI => api.ui;
const tokens = (): ChartTokens => api.tokens;

Object.assign(catalog, {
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
 const palette = api.ui.palette() || api.ui.charts(9);
 const seriesData = items.map((item, i) => ({
 name: item.name,
 value: item.value,
 itemStyle: {
 color: palette[i % palette.length],
 borderColor: t.border,
 borderWidth: 2,
 },
 }));
 const option = Object.assign(u.baseOption(), {
 tooltip: Object.assign(u.tooltipBase(), {
 trigger: "item",
 formatter: (p: PieTooltipParam): string => u.tooltipRows([
 u.tooltipRow(p.color, valueLabel, p.value),
 u.tooltipRow(p.color, shareLabel, p.percent + '%'),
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
 return api.render(el, option);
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
 itemStyle: { color: u.withAlpha(t.chart1, 0.8), borderColor: t.chart1, borderWidth: 1 },
 emphasis: {
 scale: 1.4,
 itemStyle: { color: t.chart1, borderColor: t.foreground, borderWidth: 1 },
 },
 data: points,
 }],
 });
 return api.render(el, option);
 },
 },

 quadrant: {
 id: "quadrant",
 title: "Quadrant",
 example: "2x2 Quadrant Axes",
 group: "core",
 dataKeys: ["items"],
 render(el: HTMLElement, data: QuadrantData): ChartController | null {
 const t = tokens();
 const u = ui();
 const items = Array.isArray(data?.items) ? data.items : [];
 const xa = data?.xAxis || {};
 const ya = data?.yAxis || {};
 const niceRange = (values: number[]): number => {
 const raw = Math.max(1, ...values.map((v) => Math.abs(v) || 1));
 const power = Math.pow(10, Math.floor(Math.log10(raw)));
 const scaled = raw / power;
 const step = scaled <= 1 ? 1 : scaled <= 2 ? 2 : scaled <= 5 ? 5 : 10;
 return step * power;
 };
 const xRange = niceRange(items.map((item) => item.x));
 const yRange = niceRange(items.map((item) => item.y));
 const xMin = typeof xa.min === "number" ? xa.min : -xRange;
 const xMax = typeof xa.max === "number" ? xa.max : xRange;
 const yMin = typeof ya.min === "number" ? ya.min : -yRange;
 const yMax = typeof ya.max === "number" ? ya.max : yRange;
 const scaled = (parseFloat(t.fontSizeXs || "") || 12) > 12;
 const endLabelSize = scaled ? (parseFloat(t.fontSizeSm || "") || 14) : 13;
 const circleSize = scaled ? 64 : 44;
 const wrapName = (name: string): string => {
 const maxChars = scaled ? 10 : 8;
 const lines: string[] = [];
 let current = "";
 for (const word of name.split(/\s+/)) {
 if (!current) current = word;
 else if (`${current} ${word}`.length <= maxChars) current = `${current} ${word}`;
 else { lines.push(current); current = word; }
 }
 if (current) lines.push(current);
 return lines.join("\n");
 };
 const arrowGap = scaled ? 18 : 14;
 const labelWidth = (text: string): number => Math.ceil(text.length * endLabelSize * 0.62);
 const marginLeft = xa.left ? Math.max(110, labelWidth(xa.left) + arrowGap + 8) : 110;
 const marginRight = xa.right ? Math.max(110, labelWidth(xa.right) + arrowGap + 8) : 110;
 const marginTop = ya.top ? Math.max(44, endLabelSize + arrowGap + 8) : 44;
 const marginBottom = ya.bottom ? Math.max(44, endLabelSize + arrowGap + 8) : 44;
 const chartWidth = el.clientWidth || 600;
 const chartHeight = el.clientHeight || 400;
 const availWidth = Math.max(120, chartWidth - marginLeft - marginRight);
 const availHeight = Math.max(120, chartHeight - marginTop - marginBottom);
 const side = Math.min(availWidth, availHeight);
 const gridLeft = marginLeft + Math.round((availWidth - side) / 2);
 const gridTop = marginTop + Math.round((availHeight - side) / 2);
 const gridRight = gridLeft + side;
 const gridBottom = gridTop + side;
 const resolveImage = (src: string): string => {
 const base = (window as unknown as Record<string, unknown>).POST_DATA_BASE_URL;
 const absolute = /^([a-z][a-z0-9+.-]*:|\/)/i.test(src);
 const url = !absolute && typeof base === "string" && base ? new URL(src, base).href : src;
 return url.startsWith("image://") ? url : `image://${url}`;
 };
 const endLabel = (text: string, position: Record<string, unknown>) => ({
 type: "text",
 ...position,
 style: { text, fill: t.foreground, fontSize: endLabelSize, fontWeight: 500, fontFamily: t.fontFamily },
 });
 const geometry = u.geometry();
 const defaultSymbolSize = geometry.symbolSize ?? circleSize;
 const graphics: Record<string, unknown>[] = [];
 if (ya.top) graphics.push(endLabel(ya.top, { left: gridLeft + side / 2 - labelWidth(ya.top) / 2, top: gridTop - arrowGap - endLabelSize }));
 if (ya.bottom) graphics.push(endLabel(ya.bottom, { left: gridLeft + side / 2 - labelWidth(ya.bottom) / 2, top: gridBottom + arrowGap }));
 if (xa.left) graphics.push(endLabel(xa.left, { left: gridLeft - arrowGap - labelWidth(xa.left), top: gridTop + side / 2 - endLabelSize * 0.45 }));
 if (xa.right) graphics.push(endLabel(xa.right, { left: gridRight + arrowGap, top: gridTop + side / 2 - endLabelSize * 0.45 }));

 const option = Object.assign(u.baseOption(), {
 grid: { left: gridLeft, top: gridTop, width: side, height: side, containLabel: false },
 xAxis: {
 type: "value", min: xMin, max: xMax, splitNumber: 4,
 axisLine: { show: true, onZero: true, symbol: ["arrow", "arrow"], symbolStartArrow: true, symbolSize: scaled ? [10, 14] : [8, 10], lineStyle: { color: t.mutedForeground, width: scaled ? 2 : 1.5 } },
 axisTick: { show: false },
 axisLabel: { show: false },
 splitLine: { show: false },
 },
 yAxis: {
 type: "value", min: yMin, max: yMax, splitNumber: 4,
 axisLine: { show: true, onZero: true, symbol: ["arrow", "arrow"], symbolStartArrow: true, symbolSize: scaled ? [10, 14] : [8, 10], lineStyle: { color: t.mutedForeground, width: scaled ? 2 : 1.5 } },
 axisTick: { show: false },
 axisLabel: { show: false },
 splitLine: { show: false },
 },
 ...(graphics.length ? { graphic: graphics } : {}),
 series: [{
 name: "Quadrant",
 type: "scatter",
 data: items.map((item) => ({
 name: item.name,
 value: [item.x, item.y],
 symbolSize: item.size ?? defaultSymbolSize,
 ...(item.src ? { symbol: resolveImage(item.src) } : {}),
 ...(item.hideLabel ? { label: { show: false } } : {}),
 })),
 itemStyle: { color: u.withAlpha(t.mutedForeground, 0.18), borderColor: t.mutedForeground, borderWidth: scaled ? 2 : 1.5 },
 label: {
 show: true,
 position: "inside",
 color: t.foreground,
 fontSize: scaled ? 12 : 11,
 fontFamily: t.fontFamily,
 formatter: (p: { name?: string }) => wrapName(p.name || ""),
 },
 emphasis: { focus: "series", scale: 1.05 },
 }],
 });
 option.tooltip = Object.assign(u.tooltipBase(), {
 trigger: "item",
 formatter: (p: ArrayTooltipParam) => u.tooltipRows([
 u.tooltipRow(p.color, "X", Array.isArray(p.value) ? p.value[0] : p.value),
 u.tooltipRow(p.color, "Y", Array.isArray(p.value) ? p.value[1] : ""),
 ], p.seriesName),
 });
 return api.render(el, option);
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
 const palette = api.ui.palette() || api.ui.charts(9);
 const scaledBubble = (parseFloat(t.fontSizeXs || "") || 12) > 12;
 const bubbleScale = scaledBubble ? 1.6 : 1;
 const series = groups.map((group, gi) => {
 const color = palette[gi % palette.length];
 return {
 name: group.name,
 type: "scatter",
 symbolSize: (value: number[]): number => Math.max(Math.sqrt(value[2]) * 1.5 * bubbleScale, 8 * bubbleScale),
 itemStyle: {
 color: u.withAlpha(color, 0.6),
 borderColor: color,
 borderWidth: scaledBubble ? 2 : 1.5,
 },
 emphasis: { focus: "series" },
 data: group.points,
 };
 });
 const option = Object.assign(u.baseOption(), {
 tooltip: Object.assign(u.tooltipBase(), {
 trigger: "item",
 formatter: (p: ArrayTooltipParam): string => {
 const offset = groups.slice(0, p.seriesIndex || 0).reduce((n, g) => n + (g.points?.length || 0), 0);
 const label = labels[offset + (p.dataIndex || 0)] ?? labels[p.dataIndex] ?? '';
 return u.tooltipRows([
 u.tooltipRow(p.color, amountLabel, p.value[0]),
 u.tooltipRow(p.color, frequencyLabel, p.value[1]),
 u.tooltipRow(p.color, ticketLabel, p.value[2]),
 ], `${p.seriesName} · ${label}`);
 },
 }),
 legend: u.legend(groups.map((group) => group.name)),
 xAxis: Object.assign(u.valueAxis(), { scale: true, name: amountLabel }),
 yAxis: Object.assign(u.valueAxis(), { scale: true, name: frequencyLabel }),
 series,
 });
 return api.render(el, option);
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
 const rawBarWidth = u.geometry().barWidth;
 const widthText = typeof rawBarWidth === "string" ? rawBarWidth.trim() : "";
 const percent = widthText.endsWith("%") ? parseFloat(widthText) : NaN;
 const barFraction = Number.isFinite(percent)
 ? Math.min(Math.max(percent, 0), 100) / 100
 : null;
 const barPxNumber = typeof rawBarWidth === "number" && Number.isFinite(rawBarWidth)
 ? rawBarWidth
 : (widthText && !widthText.endsWith("%") ? parseFloat(widthText) : NaN);
 const barPx = barFraction === null && Number.isFinite(barPxNumber) ? barPxNumber : null;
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
 renderItem: (_params: unknown, api: CustomRenderAPI): ChartOption => {
 const start = api.coord([api.value(0), 0]);
 const end = api.coord([api.value(0) + binWidth, api.value(1)]);
 const full = Math.max(end[0] - start[0], 1);
 let x = start[0] + 1;
 let width = Math.max(full - 2, 1);
 if (barPx !== null) {
   width = Math.min(Math.max(barPx, 1), full);
   x = start[0] + (full - width) / 2;
 } else if (barFraction !== null) {
   width = Math.min(Math.max(full * barFraction, 1), full);
   x = start[0] + (full - width) / 2;
 }
 return {
 type: "rect",
 shape: {
 x,
 y: end[1],
 width,
 height: Math.max(start[1] - end[1], 0),
 },
 style: { fill: u.withAlpha(t.chart1, 0.8), stroke: t.chart1, lineWidth: 1 },
 };
 },
 data: bins,
 }],
 });
 return api.render(el, option);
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
 const v = (p as any).data || p.value || [];
 return u.tooltipRows([
 u.tooltipRow(t.mutedForeground, maxLabel, v[4]),
 u.tooltipRow(t.chart1, q3Label, v[3]),
 u.tooltipRow(t.chart1, medianLabel, v[2]),
 u.tooltipRow(t.chart1, q1Label, v[1]),
 u.tooltipRow(t.mutedForeground, minLabel, v[0]),
 ], categories[p.dataIndex]);
 }
 const pv = (p as any).data || p.value || [];
 return u.tooltipRows([
 u.tooltipRow(t.chart9, outlierValueLabel, pv[1]),
 ], categories[pv[0]]);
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
 color: u.withAlpha(t.chart1, 0.27),
 borderColor: t.chart1,
 borderWidth: 2,
 },
 emphasis: {
 itemStyle: { color: u.withAlpha(t.chart1, 0.47), borderColor: t.chart1, borderWidth: 2 },
 },
 },
 {
 name: outlierLabel,
 type: "scatter",
 data: outliers,
 symbolSize: 8,
 itemStyle: { color: u.withAlpha(t.chart9, 0.8), borderColor: t.chart9, borderWidth: 1 },
 },
 ],
 });
 return api.render(el, option);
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
 visualMin, visualMax,
 } = data;
 const palette = Array.isArray(data.colors) && data.colors.length
 ? data.colors
 : [t.border, t.chart1];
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
 color: t.foreground,
 fontFamily: t.fontFamily,
 fontSize: 10,
 fontWeight: "bold",
 formatter: (p: HeatmapLabelParam): string => p.value[2] == null ? "" : String(p.value[2]),
 },
 itemStyle: { borderColor: t.border, borderWidth: 2, borderRadius: 2 },
 emphasis: { itemStyle: { borderColor: t.foreground, borderWidth: 2 } },
 }],
 });
 return api.render(el, option);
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
 return api.render(el, option);
 },
 },
});
}
