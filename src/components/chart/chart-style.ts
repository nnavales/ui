type AnyObj = Record<string, any>;

function isObj(v: unknown): v is AnyObj {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

export type ChartGeometry = {
  /** Bar, column and box thickness (px or category percentage). */
  barWidth?: number | string;
  /** Line, area and radar stroke width in px. */
  lineWidth?: number;
  /** Point diameter in px. For bubble series, the largest bubble diameter. */
  symbolSize?: number;
  /** Pie ring thickness in percentage points of the chart radius. */
  ringWidth?: number;
  /** Gauge arc thickness in px. */
  gaugeWidth?: number;
  /** Sankey node width in px. */
  nodeWidth?: number;
  /** Gap between adjacent shapes in px (funnel, treemap, sankey nodes). */
  gapWidth?: number;
  /** Border width in px for outlined shapes. */
  borderWidth?: number;
};

export const CHART_GEOMETRY_KEYS = [
  "barWidth",
  "lineWidth",
  "symbolSize",
  "ringWidth",
  "gaugeWidth",
  "nodeWidth",
  "gapWidth",
  "borderWidth",
] as const;

export type ChartGeometryKey = typeof CHART_GEOMETRY_KEYS[number];

/** Pick only the defined geometry overrides from a config or options object. */
export function geometryOf(source: unknown): ChartGeometry {
  const result: ChartGeometry = {};
  if (!isObj(source)) return result;
  for (const key of CHART_GEOMETRY_KEYS) {
    const value = source[key];
    if (value !== undefined) (result as Record<string, unknown>)[key] = value;
  }
  return result;
}

function numberOr(value: unknown): number | undefined {
  if (value === undefined || value === null || value === "") return undefined;
  const n = Number(value);
  return Number.isFinite(n) ? n : undefined;
}

const MAX_R = 2;
const capRadius = (r: unknown, max: number = MAX_R): unknown => {
  if (Array.isArray(r)) return r.map((v) => Math.min(Number(v) || 0, max));
  if (typeof r === 'number') return Math.min(r, max);
  return r;
};
const capItem = (item: any, max: number = MAX_R): any =>
  item && typeof item === 'object' && !Array.isArray(item) && item.itemStyle
    ? { ...item, itemStyle: { ...item.itemStyle, borderRadius: capRadius(item.itemStyle.borderRadius, max) } }
    : item;

const pointValue = (item: unknown): unknown =>
  isObj(item) && "value" in item ? item.value : item;

export function stylize(
  option: AnyObj,
  opts?: { showLabels?: boolean; fontSize?: number } & ChartGeometry,
): AnyObj {
  const opt = option || {};
  const labelSize = typeof opts?.fontSize === 'number' && opts.fontSize > 0 ? opts.fontSize : 10;
  // Contexts that enlarge type (social posts) also enlarge strokes and
  // radii, so charts stay visual when rasterized; screen defaults stay.
  const scaled = labelSize > 12;
  const barRadiusCap = scaled ? Math.round(labelSize / 3) : MAX_R;
  // Data labels sit one step above axis labels in enlarged contexts.
  const valueLabelSize = scaled ? Math.round(labelSize * 1.2) : labelSize;
  const valueLabelWeight = scaled ? 500 : undefined;

  const barWidth = opts?.barWidth;
  const lineWidth = numberOr(opts?.lineWidth);
  const symbolSize = numberOr(opts?.symbolSize);
  const ringWidth = numberOr(opts?.ringWidth);
  const gaugeWidth = numberOr(opts?.gaugeWidth);
  const nodeWidth = numberOr(opts?.nodeWidth);
  const gapWidth = numberOr(opts?.gapWidth);
  const borderWidth = numberOr(opts?.borderWidth);

  // General animation
  opt.animationDuration = 240;
  opt.animationEasing = 'cubicOut';

  // Axes
  const axes = ([] as AnyObj[]).concat(
    Array.isArray(opt.xAxis) ? opt.xAxis : (opt.xAxis ? [opt.xAxis] : []),
    Array.isArray(opt.yAxis) ? opt.yAxis : (opt.yAxis ? [opt.yAxis] : [])
  );
  axes.forEach((ax) => {
    if (!isObj(ax)) return;
    ax.axisLine = isObj(ax.axisLine) && ax.axisLine.onZero === true
      ? { ...ax.axisLine, show: ax.axisLine.show !== false, onZero: true }
      : { show: false };
    ax.axisTick = { show: false };
    if (ax.type === 'value') {
      ax.splitLine = isObj(ax.splitLine) ? { ...ax.splitLine } : {};
      ax.splitLine.show = ax.splitLine.show !== false;
      const lineStyle = isObj(ax.splitLine.lineStyle) ? { ...ax.splitLine.lineStyle } : {};
      lineStyle.type = 'solid';
      lineStyle.opacity = 0.6;
      lineStyle.width = 1;
      ax.splitLine.lineStyle = lineStyle;
    } else {
      ax.splitLine = { show: false };
    }
    ax.axisLabel = isObj(ax.axisLabel) ? { ...ax.axisLabel } : {};
    ax.axisLabel.fontSize = labelSize;
    if (typeof ax.axisLabel.margin !== 'number') ax.axisLabel.margin = 12;
  });

  // Horizontal bars (value x, category y) label at the bar end, not on top.
  const firstAxis = (axis: any): AnyObj | undefined => (Array.isArray(axis) ? axis[0] : axis);
  const horizontalBars =
    (firstAxis(opt.xAxis)?.type === 'value' || firstAxis(opt.xAxis)?.type === 'time') &&
    firstAxis(opt.yAxis)?.type === 'category';

  const barSeriesCount = Array.isArray(opt.series)
    ? opt.series.filter((s: AnyObj) => isObj(s) && s.type === 'bar').length
    : 0;

  // Bubble radius is data-driven; scale all bubble series together so the
  // largest bubble gets the requested diameter.
  let bubbleFactor = 1;
  if (symbolSize !== undefined) {
    let bubbleMax = 0;
    if (Array.isArray(opt.series)) {
      opt.series.forEach((s: AnyObj) => {
        if (!isObj(s) || s.type !== 'scatter' || typeof s.symbolSize !== 'function') return;
        const data = Array.isArray(s.data) ? s.data : [];
        data.forEach((item: unknown) => {
          const size = Number(s.symbolSize(pointValue(item)));
          if (Number.isFinite(size) && size > bubbleMax) bubbleMax = size;
        });
      });
    }
    if (bubbleMax > 0) bubbleFactor = symbolSize / bubbleMax;
  }

  // Series
  if (Array.isArray(opt.series)) {
    opt.series.forEach((s: AnyObj) => {
      if (!isObj(s)) return;
      const t = s.type;
      if (t === 'line') {
        s.lineStyle = isObj(s.lineStyle) ? { ...s.lineStyle } : {};
        s.lineStyle.width = lineWidth !== undefined
          ? lineWidth
          : (s.lineStyle.width != null ? s.lineStyle.width : (scaled ? 3 : 1.5));
        s.lineStyle.cap = 'round';
        s.lineStyle.join = 'round';
        if (s.smooth === true || s.smooth === 0.25) s.smooth = 0.25;
        s.showSymbol = false;
        s.emphasis = isObj(s.emphasis) ? s.emphasis : {};
        s.emphasis.lineStyle = isObj(s.emphasis.lineStyle) ? { ...s.emphasis.lineStyle } : {};
        s.emphasis.lineStyle.width = lineWidth !== undefined ? lineWidth + 1 : (scaled ? 4 : 2);
      } else if (t === 'bar') {
        if (s.silent) return; // placeholder del waterfall
        if (barWidth !== undefined) {
          s.barWidth = barWidth;
          s.barMaxWidth = barWidth;
        } else {
          s.barMaxWidth = Math.min(Number(s.barMaxWidth) || 16, 16);
        }
        s.itemStyle = isObj(s.itemStyle) ? { ...s.itemStyle } : {};
        s.itemStyle.borderRadius = capRadius(s.itemStyle.borderRadius ?? [2, 2, 0, 0], barRadiusCap);
        if (Array.isArray(s.data)) s.data = s.data.map((item) => capItem(item, barRadiusCap));
        if (opts?.showLabels) {
          const stackedSegment = horizontalBars && !!s.stack && barSeriesCount > 1;
          s.label = isObj(s.label) ? s.label : { show: true, position: stackedSegment ? 'inside' : horizontalBars ? 'right' : 'top', distance: horizontalBars ? 8 : 5, fontSize: valueLabelSize, fontWeight: valueLabelWeight };
          s.label.show = true;
          if (s.label.fontSize == null) s.label.fontSize = valueLabelSize;
          if (s.label.fontWeight == null && valueLabelWeight !== undefined) s.label.fontWeight = valueLabelWeight;
          s.label.textBorderWidth = 0;
          s.label.textBorderColor = 'transparent';
        }
      } else if (t === 'pie') {
        const outerRadius = scaled ? 80 : 74;
        const ring = ringWidth !== undefined ? Math.max(0, ringWidth) : (scaled ? 28 : 10);
        const innerRadius = Math.max(0, outerRadius - ring);
        s.radius = [`${innerRadius}%`, `${outerRadius}%`];
        s.padAngle = 2;
        s.itemStyle = isObj(s.itemStyle) ? { ...s.itemStyle } : {};
        s.itemStyle.borderRadius = scaled ? 4 : 2;
        if (borderWidth !== undefined) {
          s.itemStyle.borderWidth = borderWidth;
          if (Array.isArray(s.data)) {
            s.data = s.data.map((item: AnyObj) => isObj(item)
              ? { ...item, itemStyle: { ...(isObj(item.itemStyle) ? item.itemStyle : {}), borderWidth } }
              : item);
          }
        }
        if (scaled) {
          s.labelLine = isObj(s.labelLine) ? { ...s.labelLine } : {};
          s.labelLine.lineStyle = { ...(isObj(s.labelLine.lineStyle) ? s.labelLine.lineStyle : {}), width: 2 };
        }
        if (opts?.showLabels) {
          s.label = isObj(s.label) ? s.label : { show: true, fontSize: valueLabelSize, fontWeight: valueLabelWeight, formatter: '{b}\n{d}%' };
          s.label.show = true;
          if (s.label.fontSize == null || (scaled && Number(s.label.fontSize) <= 12)) s.label.fontSize = valueLabelSize;
          if (s.label.fontWeight == null && valueLabelWeight !== undefined) s.label.fontWeight = valueLabelWeight;
          s.label.textBorderWidth = 0;
          s.label.textBorderColor = 'transparent';
        } else {
          s.label = { show: false };
        }
        s.emphasis = isObj(s.emphasis) ? s.emphasis : {};
        s.emphasis.scale = true;
        s.emphasis.scaleSize = 3;
      } else if (t === 'scatter') {
        if (symbolSize !== undefined) {
          if (typeof s.symbolSize === 'function') {
            const original = s.symbolSize;
            s.symbolSize = (value: unknown) => Number(original(pointValue(value))) * bubbleFactor;
          } else {
            s.symbolSize = symbolSize;
          }
        } else if (typeof s.symbolSize !== 'function') {
          s.symbolSize = scaled ? 16 : 7;
        }
        if (borderWidth !== undefined) {
          s.itemStyle = isObj(s.itemStyle) ? { ...s.itemStyle } : {};
          s.itemStyle.borderWidth = borderWidth;
        }
      } else if (t === 'radar') {
        s.symbolSize = symbolSize !== undefined
          ? symbolSize
          : (s.symbolSize != null ? s.symbolSize : (scaled ? 8 : 4));
        if (lineWidth !== undefined) {
          s.lineStyle = isObj(s.lineStyle) ? { ...s.lineStyle, width: lineWidth } : { width: lineWidth };
          if (Array.isArray(s.data)) {
            s.data = s.data.map((item: AnyObj) => {
              if (!isObj(item)) return item;
              const itemLine = isObj(item.lineStyle) ? { ...item.lineStyle } : {};
              itemLine.width = lineWidth;
              return { ...item, lineStyle: itemLine };
            });
          }
        }
      } else if (t === 'sankey') {
        s.nodeWidth = nodeWidth !== undefined ? nodeWidth : (s.nodeWidth != null ? s.nodeWidth : 4);
        s.nodeGap = gapWidth !== undefined ? gapWidth : (s.nodeGap != null ? s.nodeGap : 16);
      } else if (t === 'funnel') {
        s.gap = gapWidth !== undefined ? gapWidth : (s.gap != null ? s.gap : 3);
        if (borderWidth !== undefined) {
          s.itemStyle = isObj(s.itemStyle) ? { ...s.itemStyle } : {};
          s.itemStyle.borderWidth = borderWidth;
        }
      } else if (t === 'gauge') {
        const width = gaugeWidth !== undefined ? gaugeWidth : (scaled ? 14 : 4);
        if (isObj(s.progress)) s.progress.width = width;
        else s.progress = { show: true, width };
        if (isObj(s.axisLine) && isObj(s.axisLine.lineStyle)) s.axisLine.lineStyle.width = width;
        else s.axisLine = { lineStyle: { width } };
        if (scaled) {
          if (isObj(s.detail)) s.detail.fontSize = Math.round(valueLabelSize * 1.9);
          if (isObj(s.title) && Number(s.title.fontSize) <= 12) s.title.fontSize = labelSize;
        }
        s.axisTick = { show: false };
        s.splitLine = { show: false };
        s.pointer = { show: false };
        s.anchor = { show: false };
        s.axisLabel = { show: false };
      } else if (t === 'boxplot' || t === 'candlestick') {
        s.itemStyle = isObj(s.itemStyle) ? { ...s.itemStyle } : {};
        if (barWidth !== undefined) {
          if (t === 'boxplot') s.boxWidth = barWidth;
          else {
            s.barWidth = barWidth;
            s.barMaxWidth = barWidth;
          }
        }
        if (borderWidth !== undefined) s.itemStyle.borderWidth = borderWidth;
        else if (scaled && (s.itemStyle.borderWidth == null || s.itemStyle.borderWidth <= 1)) s.itemStyle.borderWidth = 2;
      } else if (t === 'map') {
        s.itemStyle = isObj(s.itemStyle) ? { ...s.itemStyle } : {};
        if (borderWidth !== undefined) s.itemStyle.borderWidth = borderWidth;
        if (opts?.showLabels) {
          s.label = isObj(s.label) ? s.label : { show: true };
          s.label.show = true;
          if (s.label.fontSize == null || (scaled && Number(s.label.fontSize) <= 12)) {
            s.label.fontSize = scaled ? Math.round(valueLabelSize * 0.75) : labelSize;
          }
        }
      } else if (t === 'heatmap') {
        s.itemStyle = isObj(s.itemStyle) ? { ...s.itemStyle } : {};
        if (borderWidth !== undefined) s.itemStyle.borderWidth = borderWidth;
        else if (s.itemStyle.borderWidth == null) s.itemStyle.borderWidth = 3;
        if (s.itemStyle.borderRadius == null) s.itemStyle.borderRadius = 2;
      } else if (t === 'treemap') {
        if (borderWidth !== undefined || gapWidth !== undefined) {
          s.itemStyle = isObj(s.itemStyle) ? { ...s.itemStyle } : {};
          if (borderWidth !== undefined) s.itemStyle.borderWidth = borderWidth;
          if (gapWidth !== undefined) s.itemStyle.gapWidth = gapWidth;
          if (Array.isArray(s.levels)) {
            s.levels = s.levels.map((level: AnyObj) => {
              if (!isObj(level)) return level;
              const itemStyle = isObj(level.itemStyle) ? { ...level.itemStyle } : {};
              if (borderWidth !== undefined) itemStyle.borderWidth = borderWidth;
              if (gapWidth !== undefined) itemStyle.gapWidth = gapWidth;
              return { ...level, itemStyle };
            });
          }
        }
      }
    });
  }

  // Hide legend if single (non-placeholder, non-silent) series
  if (Array.isArray(opt.series)) {
    const visible = opt.series.filter((s: any) => isObj(s) && !s.silent && s.name !== 'placeholder');
    if (visible.length <= 1) opt.legend = { show: false };
  }
  return opt;
}
