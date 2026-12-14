type AnyObj = Record<string, any>;

function isObj(v: unknown): v is AnyObj {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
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

export function stylize(option: AnyObj, opts?: { showLabels?: boolean; fontSize?: number; barWidth?: number | string }): AnyObj {
  const opt = option || {};
  const labelSize = typeof opts?.fontSize === 'number' && opts.fontSize > 0 ? opts.fontSize : 10;
  // Contexts that enlarge type (social posts) also enlarge strokes and
  // radii, so charts stay visual when rasterized; screen defaults stay.
  const scaled = labelSize > 12;
  const barRadiusCap = scaled ? Math.round(labelSize / 3) : MAX_R;
  // Data labels sit one step above axis labels in enlarged contexts.
  const valueLabelSize = scaled ? Math.round(labelSize * 1.2) : labelSize;
  const valueLabelWeight = scaled ? 500 : undefined;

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

  // Series
  if (Array.isArray(opt.series)) {
    opt.series.forEach((s: AnyObj) => {
      if (!isObj(s)) return;
      const t = s.type;
      if (t === 'line') {
        s.lineStyle = isObj(s.lineStyle) ? { ...s.lineStyle } : {};
        s.lineStyle.width = s.lineStyle.width != null ? s.lineStyle.width : (scaled ? 3 : 1.5);
        s.lineStyle.cap = 'round';
        s.lineStyle.join = 'round';
        if (s.smooth === true || s.smooth === 0.25) s.smooth = 0.25;
        s.showSymbol = false;
        s.emphasis = isObj(s.emphasis) ? s.emphasis : {};
        s.emphasis.lineStyle = isObj(s.emphasis.lineStyle) ? { ...s.emphasis.lineStyle } : {};
        s.emphasis.lineStyle.width = scaled ? 4 : 2;
      } else if (t === 'bar') {
        if (s.silent) return; // placeholder del waterfall
        if (opts?.barWidth !== undefined) {
          s.barWidth = opts.barWidth;
          s.barMaxWidth = opts.barWidth;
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
        s.radius = scaled ? ['52%', '80%'] : ['64%', '74%'];
        s.padAngle = 2;
        s.itemStyle = isObj(s.itemStyle) ? { ...s.itemStyle } : {};
        s.itemStyle.borderRadius = scaled ? 4 : 2;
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
        if (typeof s.symbolSize !== 'function') {
          s.symbolSize = scaled ? 16 : 7;
        }
      } else if (t === 'radar') {
        s.symbolSize = s.symbolSize != null ? s.symbolSize : (scaled ? 8 : 4);
      } else if (t === 'sankey') {
        s.nodeWidth = s.nodeWidth != null ? s.nodeWidth : 4;
        s.nodeGap = s.nodeGap != null ? s.nodeGap : 16;
      } else if (t === 'funnel') {
        s.gap = s.gap != null ? s.gap : 3;
      } else if (t === 'gauge') {
        const gaugeWidth = scaled ? 14 : 4;
        if (isObj(s.progress)) s.progress.width = gaugeWidth;
        else s.progress = { show: true, width: gaugeWidth };
        if (isObj(s.axisLine) && isObj(s.axisLine.lineStyle)) s.axisLine.lineStyle.width = gaugeWidth;
        else s.axisLine = { lineStyle: { width: gaugeWidth } };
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
        if (scaled) {
          s.itemStyle = isObj(s.itemStyle) ? { ...s.itemStyle } : {};
          if (s.itemStyle.borderWidth == null || s.itemStyle.borderWidth <= 1) s.itemStyle.borderWidth = 2;
        }
      } else if (t === 'map') {
        if (opts?.showLabels) {
          s.label = isObj(s.label) ? s.label : { show: true };
          s.label.show = true;
          if (s.label.fontSize == null || (scaled && Number(s.label.fontSize) <= 12)) {
            s.label.fontSize = scaled ? Math.round(valueLabelSize * 0.75) : labelSize;
          }
        }
      } else if (t === 'heatmap') {
        s.itemStyle = isObj(s.itemStyle) ? { ...s.itemStyle } : {};
        if (s.itemStyle.borderWidth == null) s.itemStyle.borderWidth = 3;
        if (s.itemStyle.borderRadius == null) s.itemStyle.borderRadius = 2;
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
