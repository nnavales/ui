type AnyObj = Record<string, any>;

function isObj(v: unknown): v is AnyObj {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

const MAX_R = 2;
const capRadius = (r: unknown): unknown => {
  if (Array.isArray(r)) return r.map((v) => Math.min(Number(v) || 0, MAX_R));
  if (typeof r === 'number') return Math.min(r, MAX_R);
  return r;
};
const capItem = (item: any): any =>
  item && typeof item === 'object' && !Array.isArray(item) && item.itemStyle
    ? { ...item, itemStyle: { ...item.itemStyle, borderRadius: capRadius(item.itemStyle.borderRadius) } }
    : item;

export function stylize(option: AnyObj, opts?: { showLabels?: boolean }): AnyObj {
  const opt = option || {};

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
    ax.axisLine = { show: false };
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
    ax.axisLabel.fontSize = 10;
    ax.axisLabel.margin = 12;
  });

  // Series
  if (Array.isArray(opt.series)) {
    opt.series.forEach((s: AnyObj) => {
      if (!isObj(s)) return;
      const t = s.type;
      if (t === 'line') {
        s.lineStyle = isObj(s.lineStyle) ? { ...s.lineStyle } : {};
        s.lineStyle.width = s.lineStyle.width != null ? s.lineStyle.width : 1.5;
        s.lineStyle.cap = 'round';
        s.lineStyle.join = 'round';
        if (s.smooth === true || s.smooth === 0.25) s.smooth = 0.25;
        s.showSymbol = false;
        s.emphasis = isObj(s.emphasis) ? s.emphasis : {};
        s.emphasis.lineStyle = isObj(s.emphasis.lineStyle) ? { ...s.emphasis.lineStyle } : {};
        s.emphasis.lineStyle.width = 2;
      } else if (t === 'bar') {
        if (s.silent) return; // placeholder del waterfall
        s.barMaxWidth = Math.min(Number(s.barMaxWidth) || 16, 16);
        s.itemStyle = isObj(s.itemStyle) ? { ...s.itemStyle } : {};
        s.itemStyle.borderRadius = capRadius(s.itemStyle.borderRadius ?? [2, 2, 0, 0]);
        if (Array.isArray(s.data)) s.data = s.data.map(capItem);
        if (opts?.showLabels) {
          s.label = isObj(s.label) ? s.label : { show: true, position: 'top', fontSize: 10 };
          s.label.show = true;
          if (s.label.fontSize == null) s.label.fontSize = 10;
          s.label.textBorderWidth = 0;
          s.label.textBorderColor = 'transparent';
        }
      } else if (t === 'pie') {
        s.radius = ['64%', '74%'];
        s.padAngle = 2;
        s.itemStyle = isObj(s.itemStyle) ? { ...s.itemStyle } : {};
        s.itemStyle.borderRadius = 2;
        if (opts?.showLabels) {
          s.label = isObj(s.label) ? s.label : { show: true, fontSize: 10, formatter: '{b}\n{d}%' };
          s.label.show = true;
          if (s.label.fontSize == null) s.label.fontSize = 10;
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
          s.symbolSize = 7;
        }
      } else if (t === 'radar') {
        s.symbolSize = s.symbolSize != null ? s.symbolSize : 4;
      } else if (t === 'sankey') {
        s.nodeWidth = s.nodeWidth != null ? s.nodeWidth : 4;
        s.nodeGap = s.nodeGap != null ? s.nodeGap : 16;
      } else if (t === 'funnel') {
        s.gap = s.gap != null ? s.gap : 3;
      } else if (t === 'gauge') {
        if (isObj(s.progress)) s.progress.width = 4;
        else s.progress = { show: true, width: 4 };
        if (isObj(s.axisLine) && isObj(s.axisLine.lineStyle)) s.axisLine.lineStyle.width = 4;
        else s.axisLine = { lineStyle: { width: 4 } };
        s.axisTick = { show: false };
        s.splitLine = { show: false };
        s.pointer = { show: false };
        s.anchor = { show: false };
        s.axisLabel = { show: false };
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
