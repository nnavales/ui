import type { ChartInternalApi } from "./chart.js";
import { catalog } from "./catalog-registry.js";
import { resolveLocale } from "../../internal/locale.js";
import { chartLabels } from "./chart-labels.js";

export function register(api: ChartInternalApi): void {

interface Option {
 [key: string]: unknown;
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

type ChartUI = ChartInternalApi["ui"];

interface SeriesInput {
 name?: string;
 color?: string;
 data?: number[];
}

interface SeriesData {
 labels: string[];
 series: SeriesInput[];
 endLabels?: boolean;
 [key: string]: unknown;
}

interface SeriesWithData extends SeriesInput {
 data: number[];
}

interface HorizontalLabel {
 name: string;
 description?: string;
}

interface HorizontalSeriesData {
 labels: Array<string | HorizontalLabel>;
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

function fade(ui: any, color: string, top: number, bottom: number): Option {
 return {
 type: "linear", x: 0, y: 0, x2: 0, y2: 1,
 colorStops: [{ offset: 0, color: ui.withAlpha(color, top) }, { offset: 1, color: ui.withAlpha(color, bottom) }],
 };
}

function seriesColor(ui: ChartUI, series: SeriesInput, index: number, palette: string[]): string {
 const custom = ui.palette && ui.palette();
 return series.color ? ui.resolveColor(series.color) as string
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
 const ui = api.ui;
 const palette = api.ui.palette() || api.ui.charts(9);

 const yAxisOpt = (data as { yAxis?: { min?: number; max?: number } }).yAxis;
 const option = Object.assign(ui.baseOption(), {
 xAxis: ui.categoryAxis(data.labels),
 yAxis: Object.assign(ui.valueAxis(), {
 ...(typeof yAxisOpt?.min === "number" ? { min: yAxisOpt.min, scale: true } : {}),
 ...(typeof yAxisOpt?.max === "number" ? { max: yAxisOpt.max } : {}),
 }),
 series: (data.series || []).map((s: SeriesInput, i: number) => {
 const color = seriesColor(ui, s, i, palette);
 return {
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
 ...((data as { endLabels?: boolean }).endLabels && (data.series || []).length > 1
  ? {
   endLabel: {
    show: true,
    distance: 8,
    formatter: (params: { value?: unknown }) => `${s.name ?? ""} ${params.value ?? ""}`.trim(),
   },
  }
  : {}),
 };
 }),
 });
 option.tooltip = Object.assign(ui.tooltipBase(), {
 formatter: rowsTooltip(ui),
 });
 return api.render(el, option);
 },
 },

 area: {
 id: "area",
 title: "Area",
 example: "Basic Area Chart",
 group: "core",
 dataKeys: ["labels", "series"],
 render(el: HTMLElement, data: SeriesData) {
 const ui = api.ui;
 const s: SeriesInput = data.series[0] || { data: [] };
 const color = seriesColor(ui, s, 0, api.ui.palette() || api.ui.charts(9));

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
 areaStyle: { color: fade(ui, color, 0.33, 0.02) },
 emphasis: { focus: "series" },
 }],
 });
 option.tooltip = Object.assign(ui.tooltipBase(), {
 formatter: rowsTooltip(ui),
 });
 return api.render(el, option);
 },
 },

 "area-stacked": {
 id: "area-stacked",
 title: "Stacked Area",
 example: "Stacked Area Chart",
 group: "core",
 dataKeys: ["labels", "series"],
 render(el: HTMLElement, data: SeriesData) {
 const ui = api.ui;
 const colors = api.ui.palette() || api.ui.charts(9);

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
 areaStyle: { color: fade(ui, color, 0.4, 0.094) },
 emphasis: { focus: "series" },
 };
 }),
 });
 option.tooltip = Object.assign(ui.tooltipBase(), {
 formatter: seriesTooltip(ui),
 });
 return api.render(el, option);
 },
 },

 bar: {
 id: "bar",
 title: "Bar",
 example: "Basic Bar",
 group: "core",
 dataKeys: ["labels", "series"],
 render(el: HTMLElement, data: SeriesData) {
 const ui = api.ui;
 const r = ui.radius();
 const s: SeriesInput = data.series[0] || { data: [] };
 const color = seriesColor(ui, s, 0, api.ui.palette() || api.ui.charts(9));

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
 return api.render(el, option);
 },
 },

 "bar-grouped": {
 id: "bar-grouped",
 title: "Grouped Bar",
 example: "Grouped Bar Chart",
 group: "core",
 dataKeys: ["labels", "series"],
 render(el: HTMLElement, data: SeriesData) {
 const ui = api.ui;
 const r = ui.radius();
 const colors = api.ui.palette() || api.ui.charts(9);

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
 return api.render(el, option);
 },
 },

 "bar-stacked": {
 id: "bar-stacked",
 title: "Stacked Bar",
 example: "Stacked Bar Chart",
 group: "core",
 dataKeys: ["labels", "series"],
 render(el: HTMLElement, data: SeriesData) {
 const ui = api.ui;
 const r = ui.radius();
 const colors = api.ui.palette() || api.ui.charts(9);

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
 return api.render(el, option);
 },
 },

 "bar-horizontal-stacked": {
 id: "bar-horizontal-stacked",
 title: "Horizontal Bar",
 example: "Stacked Horizontal Bar",
 group: "core",
 dataKeys: ["labels", "series"],
 render(el: HTMLElement, data: HorizontalSeriesData) {
 const t = api.tokens;
 const ui = api.ui;
 const r = ui.radius();
 const colors = api.ui.palette() || api.ui.charts(9);
 const last = data.series.length - 1;

 const rows = data.labels.map((label) => (typeof label === "string" ? { name: label } : label));
 const yRows = rows.slice().reverse();
 const yCats = yRows.map((row) => row.name);
 const hasDesc = yRows.some((row) => Boolean(row.description));
 const yAxis = ui.categoryAxis(yCats);
 yAxis.axisLabel = Object.assign({}, yAxis.axisLabel, { color: t.foreground });
 // With descriptions, labels form a fixed left column (about a third
 // of the width) instead of containLabel auto-sizing, which
 // underestimate the rich second line and clip long descriptions.
 const labelCol = Math.min(320, Math.max(140, Math.round(((el as HTMLElement).clientWidth || 600) * 0.31)));
 if (hasDesc) {
 const nameSize = parseFloat(t.fontSizeSm || "") || undefined;
 const descSize = Math.round((parseFloat(t.fontSizeXs || "") || 12) * 0.68);
 const nameStyle: Record<string, unknown> = { color: t.foreground, fontWeight: 500, lineHeight: 20, padding: [8, 0, 0, 0] };
 if (nameSize) nameStyle.fontSize = nameSize;
 yAxis.axisLabel = Object.assign({}, yAxis.axisLabel, {
 align: "left",
 margin: labelCol - 12,
 showMinLabel: true,
 showMaxLabel: true,
 formatter: (_value: unknown, index: number) => {
 const row = yRows[index];
 if (!row) return "";
 return row.description ? `{name|${row.name}}\n{desc|${row.description}}` : `{name|${row.name}}`;
 },
 rich: {
 name: nameStyle,
 desc: { color: t.mutedForeground, fontSize: descSize, lineHeight: 12, padding: [4, 0, 0, 0] },
 },
 });
 }

 const option = Object.assign(ui.baseOption(), {
 grid: Object.assign({}, ui.baseOption().grid, { top: 28, right: 64, ...(hasDesc ? { left: labelCol, containLabel: false, top: 36, bottom: 48 } : {}) }),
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
 return api.render(el, option);
 },
 },

 waterfall: {
 id: "waterfall",
 title: "Waterfall",
 example: "Waterfall Chart",
 group: "core",
 dataKeys: ["steps"],
 render(el: HTMLElement, data: StepsData) {
 const t = api.tokens;
 const ui = api.ui;
 const r = ui.radius();
 const steps = data.steps;
 const L = chartLabels(resolveLocale(el).language, (data as any).labelsText);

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
 stackStrategy: "all",
 silent: true,
 itemStyle: { color: t.surface + "00" },
 emphasis: { disabled: true },
 data: placeholder,
 },
 {
 name: "waterfall",
 type: "bar",
 stack: "total",
 stackStrategy: "all",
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
 '<div style="margin-top:4px;padding-top:4px;border-top:1px solid ' + t.border + '">' + L.cumulative + ': <b>' + running[i] + "</b></div>",
 ];
 return ui.tooltipRows(rows, steps[i].name);
 },
 });
 return api.render(el, option);
 },
 },
};

Object.assign(catalog, CATALOG);
}
