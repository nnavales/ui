import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import ts from "typescript5";

// Documentation metadata for every Chart preset. The preset ids, titles,
// groups and dataKeys are read from the runtime catalog sources; this module
// adds the explanation and data contract that the API JSON files publish.
// build-api fails if a catalog preset is missing here or vice versa.

const SERIES = "{ name?: string; color?: string; data: number[] }[]";
const LABELS = "string[]";

const PRESET_META = {
  line: {
    description: "Trend over ordered categories with one or more lines.",
    geometry: ["lineWidth"],
    data: [
      { name: "labels", type: LABELS, description: "Category labels for the x-axis." },
      { name: "series", type: SERIES, description: "Line series. Each entry draws one line." },
      { name: "yAxis", type: "{ min?: number; max?: number }", optional: true, description: "Optional value-axis bounds." },
      { name: "endLabels", type: "boolean", optional: true, description: "Show value/name labels at line ends (multi-series)." },
    ],
  },
  area: {
    description: "Trend over categories with a filled area under the first series.",
    geometry: ["lineWidth"],
    data: [
      { name: "labels", type: LABELS, description: "Category labels for the x-axis." },
      { name: "series", type: SERIES, description: "Area series; the first entry is drawn." },
    ],
  },
  "area-stacked": {
    description: "Composition over time with stacked filled areas.",
    geometry: ["lineWidth"],
    data: [
      { name: "labels", type: LABELS, description: "Category labels for the x-axis." },
      { name: "series", type: SERIES, description: "Stacked area series; all entries share the total." },
    ],
  },
  bar: {
    description: "Compare values across a single category axis.",
    geometry: ["barWidth"],
    data: [
      { name: "labels", type: LABELS, description: "Category labels for the x-axis." },
      { name: "series", type: SERIES, description: "Bar series. Each entry draws a bar per label." },
    ],
  },
  "bar-grouped": {
    description: "Compare multiple series side by side per category.",
    geometry: ["barWidth"],
    data: [
      { name: "labels", type: LABELS, description: "Category labels for the x-axis." },
      { name: "series", type: SERIES, description: "One bar group per series entry." },
    ],
  },
  "bar-stacked": {
    description: "Show how series add up to a total per category.",
    geometry: ["barWidth"],
    data: [
      { name: "labels", type: LABELS, description: "Category labels for the x-axis." },
      { name: "series", type: SERIES, description: "Stacked bar series; entries are summed." },
    ],
  },
  "bar-horizontal-stacked": {
    description: "Stacked bars with horizontal layout, useful for long category names.",
    geometry: ["barWidth"],
    data: [
      { name: "labels", type: "Array<string | { name: string; description?: string }>", description: "Row labels; objects add a secondary description." },
      { name: "series", type: SERIES, description: "Stacked bar series drawn left to right." },
    ],
  },
  waterfall: {
    description: "Explain a running total with increments, decrements and subtotals.",
    geometry: ["barWidth"],
    data: [
      { name: "steps", type: "{ name: string; delta?: number | null }[]", description: "Ordered steps. A null or omitted delta renders the running total as a subtotal." },
      { name: "labelsText", type: "Record<string, string>", optional: true, description: "Locale overrides for chart labels such as the cumulative tooltip line." },
    ],
  },
  pie: {
    description: "Show parts of a whole as a doughnut with a ring and border options.",
    geometry: ["ringWidth", "borderWidth"],
    data: [
      { name: "items", type: "{ name: string; value: number }[]", description: "Slices to draw." },
      { name: "seriesName", type: "string", description: "Series name shown in the tooltip." },
      { name: "valueLabel", type: "string", description: "Tooltip label for the raw value." },
      { name: "shareLabel", type: "string", description: "Tooltip label for the percentage." },
    ],
  },
  scatter: {
    description: "Plot paired numeric values to show relationship or clustering.",
    geometry: ["symbolSize", "borderWidth"],
    data: [
      { name: "labels", type: LABELS, description: "Point labels indexed by dataIndex." },
      { name: "points", type: "[number, number][]", description: "X and Y values for each point." },
      { name: "seriesName", type: "string", description: "Series name shown in the tooltip." },
      { name: "xLabel", type: "string", description: "X-axis name and tooltip label." },
      { name: "yLabel", type: "string", description: "Y-axis name and tooltip label." },
    ],
  },
  quadrant: {
    description: "Place labeled items on a two-axis plane split into four quadrants.",
    geometry: ["symbolSize", "borderWidth"],
    data: [
      { name: "items", type: "{ name: string; x: number; y: number; size?: number; src?: string; hideLabel?: boolean }[]", description: "Points to place. src can render an image marker." },
      { name: "xAxis", type: "{ left?: string; right?: string; min?: number; max?: number }", optional: true, description: "Axis end labels and bounds." },
      { name: "yAxis", type: "{ top?: string; bottom?: string; min?: number; max?: number }", optional: true, description: "Axis end labels and bounds." },
    ],
  },
  bubble: {
    description: "Plot three-dimensional values with the third dimension mapped to marker size.",
    geometry: ["symbolSize", "borderWidth"],
    data: [
      { name: "labels", type: LABELS, description: "Point labels shared across groups." },
      { name: "groups", type: "{ name: string; points: [number, number, number][] }[]", description: "Series groups. Each point holds X, Y and size." },
      { name: "amountLabel", type: "string", description: "Tooltip label for X." },
      { name: "frequencyLabel", type: "string", description: "Tooltip label for Y." },
      { name: "ticketLabel", type: "string", description: "Tooltip label for the size value." },
    ],
  },
  histogram: {
    description: "Show the frequency distribution of binned numeric data.",
    geometry: ["barWidth"],
    data: [
      { name: "bins", type: "[number, number][]", description: "Pairs of bin start and frequency." },
      { name: "min", type: "number", description: "X-axis minimum." },
      { name: "max", type: "number", description: "X-axis maximum." },
      { name: "binWidth", type: "number", description: "Width of each bin." },
      { name: "amountLabel", type: "string", description: "X-axis label." },
      { name: "frequencyLabel", type: "string", description: "Y-axis and tooltip label." },
      { name: "rangeLabel", type: "string", description: "Tooltip label for the bin range." },
      { name: "tooltipTitle", type: "string", description: "Tooltip title." },
    ],
  },
  boxplot: {
    description: "Compare distributions across categories with median, quartiles and outliers.",
    geometry: ["barWidth", "symbolSize", "borderWidth"],
    data: [
      { name: "categories", type: LABELS, description: "Category labels for the x-axis." },
      { name: "boxes", type: "[number, number, number, number, number][]", description: "Each box holds min, Q1, median, Q3 and max." },
      { name: "outliers", type: "[number, number][]", description: "Outlier pairs as category index and value." },
      { name: "boxLabel", type: "string", description: "Legend and tooltip label for boxes." },
      { name: "outlierLabel", type: "string", description: "Legend label for outliers." },
      { name: "minLabel", type: "string", description: "Tooltip label for the minimum." },
      { name: "q1Label", type: "string", description: "Tooltip label for Q1." },
      { name: "medianLabel", type: "string", description: "Tooltip label for the median." },
      { name: "q3Label", type: "string", description: "Tooltip label for Q3." },
      { name: "maxLabel", type: "string", description: "Tooltip label for the maximum." },
      { name: "outlierValueLabel", type: "string", description: "Tooltip label for an outlier value." },
    ],
  },
  "heatmap-cartesian": {
    description: "Show magnitude across two categorical axes with a color scale.",
    geometry: ["borderWidth"],
    data: [
      { name: "categories", type: LABELS, description: "Column categories for the x-axis." },
      { name: "months", type: LABELS, description: "Row categories for the y-axis." },
      { name: "matrix", type: "[number, number, number | null][]", description: "Cells as column index, row index and value." },
      { name: "seriesName", type: "string", description: "Series name." },
      { name: "amountLabel", type: "string", description: "Tooltip label for the cell value." },
      { name: "visualMin", type: "number", description: "Minimum of the color scale." },
      { name: "visualMax", type: "number", description: "Maximum of the color scale." },
      { name: "highLabel", type: "string", description: "Label for the high end of the scale." },
      { name: "lowLabel", type: "string", description: "Label for the low end of the scale." },
      { name: "colors", type: "string[]", optional: true, description: "Two or more colors for the visual scale." },
    ],
  },
  candlestick: {
    description: "Show open, high, low and close values over categories.",
    geometry: ["barWidth", "borderWidth"],
    data: [
      { name: "labels", type: LABELS, description: "Category labels for the x-axis." },
      { name: "ohlc", type: "[number, number, number, number][]", description: "Open, close, low and high for each period." },
      { name: "seriesName", type: "string", description: "Series name." },
      { name: "openLabel", type: "string", description: "Tooltip label for open." },
      { name: "closeLabel", type: "string", description: "Tooltip label for close." },
      { name: "lowLabel", type: "string", description: "Tooltip label for low." },
      { name: "highLabel", type: "string", description: "Tooltip label for high." },
    ],
  },
  regression: {
    description: "Plot observations and a fitted linear regression line.",
    geometry: ["lineWidth", "symbolSize", "borderWidth"],
    data: [
      { name: "points", type: "[number, number][]", description: "Observed X and Y values." },
      { name: "names", type: "[string, string]", description: "Names for the observations and the fitted line." },
    ],
  },
  "scatter-matrix": {
    description: "Compare pairs of dimensions from the same rows.",
    geometry: ["symbolSize", "borderWidth"],
    data: [
      { name: "points", type: "number[][]", description: "Rows of dimension values." },
      { name: "dimensions", type: LABELS, description: "Dimension names addressed by pairs." },
      { name: "pairs", type: "[number, number][]", description: "Dimension index pairs; the first three are drawn." },
    ],
  },
  "correlation-matrix": {
    description: "Show pairwise correlations from -1 to 1 as a labeled heatmap.",
    geometry: ["borderWidth"],
    data: [
      { name: "dimensions", type: LABELS, description: "Axis and tooltip labels." },
      { name: "matrix", type: "number[][]", description: "Square matrix of correlation values between -1 and 1." },
    ],
  },
  treemap: {
    description: "Show hierarchy and part-to-whole values as nested rectangles.",
    geometry: ["gapWidth", "borderWidth"],
    data: [
      { name: "tree", type: "{ name: string; value?: number; children?: TreeNode[] }[]", description: "Root nodes with optional nested children." },
    ],
  },
  sankey: {
    description: "Show flow and volume between named nodes.",
    geometry: ["nodeWidth", "gapWidth"],
    data: [
      { name: "nodes", type: LABELS, description: "Node names." },
      { name: "links", type: "{ source: string; target: string; value: number }[]", description: "Directed links between node names." },
    ],
  },
  funnel: {
    description: "Show conversion through ordered stages, largest to smallest.",
    geometry: ["gapWidth", "borderWidth"],
    data: [
      { name: "steps", type: "{ name: string; value: number; itemStyle?: { color?: string } }[]", description: "Stages from top to bottom." },
    ],
  },
  radar: {
    description: "Compare several series across shared indicators on a polygon grid.",
    geometry: ["lineWidth", "symbolSize"],
    data: [
      { name: "indicators", type: "Array<string | { name: string; max?: number }>", description: "Axes of the radar." },
      { name: "series", type: "{ name: string; values: number[] }[]", description: "One value per indicator for each series." },
    ],
  },
  gauge: {
    description: "Show a single value on a 0-100 arc.",
    geometry: ["gaugeWidth"],
    data: [
      { name: "value", type: "number", description: "Value from 0 to 100." },
      { name: "name", type: "string", description: "Metric name shown below the value." },
    ],
  },
  "map-argentina": {
    description: "Color Argentine provinces by numeric value or category.",
    geometry: ["borderWidth"],
    data: [
      { name: "regions", type: "{ name: string; value: number | string }[]", description: "Province values. Strings switch the map to a categorical palette." },
      { name: "valueLabel", type: "string", optional: true, description: "Tooltip label for the region value." },
      { name: "seriesName", type: "string", optional: true, description: "Series name." },
      { name: "center", type: "[number, number]", optional: true, description: "Map center." },
      { name: "layoutCenter", type: "Array<number | string>", optional: true, description: "Layout center." },
      { name: "layoutSize", type: "string | number", optional: true, description: "Layout size." },
    ],
  },
};

const GROUPS = [
  { id: "core", title: "Core", description: "General-purpose charts for trends, comparison, composition and distributions." },
  { id: "advanced", title: "Advanced", description: "Specialized statistical, hierarchical, flow and domain charts." },
];

const CONFIG_OPTIONS = [
  { name: "preset", type: "string", optional: true, defaultValue: "-", description: "Preset id from the catalog. Required for preset configurations; do not combine with option." },
  { name: "data", type: "ChartData", optional: true, defaultValue: "-", description: "Preset data. Required when preset is set; its fields depend on the preset." },
  { name: "option", type: "ChartOption", optional: true, defaultValue: "-", description: "Raw ECharts option for a custom chart. Required for option configurations; do not combine with preset or data." },
  { name: "title", type: "string", optional: true, defaultValue: "-", description: "Card title. Passing a header option mounts the chart inside the card chrome." },
  { name: "titleAlign", type: "\"left\" | \"center\"", optional: true, defaultValue: "left", description: "Chart title alignment." },
  { name: "description", type: "string", optional: true, defaultValue: "-", description: "Card description shown under the title." },
  { name: "legend", type: "boolean", optional: true, defaultValue: "-", description: "Render the interactive legend strip." },
  { name: "expand", type: "boolean", optional: true, defaultValue: "-", description: "Add the fullscreen button and open this chart in a modal." },
  { name: "labels", type: "boolean", optional: true, defaultValue: "-", description: "Show data labels on charts that support them (bar, pie and map)." },
  { name: "barWidth", type: "number | string", optional: true, defaultValue: "-", description: "Bar, column and box thickness. Accepts px or a category percentage." },
  { name: "lineWidth", type: "number", optional: true, defaultValue: "-", description: "Line, area, regression and radar stroke width in px." },
  { name: "symbolSize", type: "number", optional: true, defaultValue: "-", description: "Point diameter in px. For bubble charts it scales the largest bubble." },
  { name: "ringWidth", type: "number", optional: true, defaultValue: "-", description: "Pie ring thickness in percentage points of the chart radius." },
  { name: "gaugeWidth", type: "number", optional: true, defaultValue: "-", description: "Gauge arc thickness in px." },
  { name: "nodeWidth", type: "number", optional: true, defaultValue: "-", description: "Sankey node width in px." },
  { name: "gapWidth", type: "number", optional: true, defaultValue: "-", description: "Gap between shapes in px (funnel, treemap, sankey nodes)." },
  { name: "borderWidth", type: "number", optional: true, defaultValue: "-", description: "Border width in px for outlined shapes." },
  { name: "colors", type: "TokenOverrides | null", optional: true, defaultValue: "-", description: "Override theme color tokens by name, for example { chart1: \"#f00\" }." },
  { name: "palette", type: "string[] | null", optional: true, defaultValue: "-", description: "Replace the categorical palette." },
  { name: "card", type: "boolean", optional: true, defaultValue: "-", description: "Force or suppress the card surface." },
  { name: "controls", type: "ChartControl[]", optional: true, defaultValue: "-", description: "Interactive controls shown in the card or expanded modal." },
  { name: "onControlChange", type: "(change: ChartControlChange) => ChartConfigPatch | void", optional: true, defaultValue: "-", description: "Callback fired when a control changes; return a patch to update the chart." },
  { name: "className", type: "string", optional: true, defaultValue: "-", description: "Extra classes for the card root." },
];

const GEOMETRY = [
  { name: "barWidth", type: "number | string", description: "Bar, column and box thickness in px or category percentage." },
  { name: "lineWidth", type: "number", description: "Stroke width in px for line, area, regression and radar series." },
  { name: "symbolSize", type: "number", description: "Point diameter in px; scales the largest bubble in bubble charts." },
  { name: "ringWidth", type: "number", description: "Pie ring thickness in percentage points of the outer radius." },
  { name: "gaugeWidth", type: "number", description: "Gauge progress arc and track thickness in px." },
  { name: "nodeWidth", type: "number", description: "Sankey node width in px." },
  { name: "gapWidth", type: "number", description: "Gap between adjacent shapes in px for funnel, treemap and sankey." },
  { name: "borderWidth", type: "number", description: "Border width in px for outlined shapes." },
];

function propName(prop) {
  if (ts.isIdentifier(prop.name) || ts.isStringLiteral(prop.name) || ts.isNumericLiteral(prop.name)) {
    return prop.name.text;
  }
  return undefined;
}

function literalValue(node) {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
  if (ts.isNumericLiteral(node)) return Number(node.text);
  if (node.kind === ts.SyntaxKind.TrueKeyword) return true;
  if (node.kind === ts.SyntaxKind.FalseKeyword) return false;
  if (node.kind === ts.SyntaxKind.NullKeyword) return null;
  if (ts.isArrayLiteralExpression(node)) {
    const values = node.elements.map(literalValue);
    return values.every((value) => value !== undefined) ? values : undefined;
  }
  return undefined;
}

function literalProp(node, name) {
  for (const prop of node.properties) {
    if (!ts.isPropertyAssignment(prop) && !ts.isShorthandPropertyAssignment(prop)) continue;
    if (propName(prop) !== name) continue;
    if (ts.isShorthandPropertyAssignment(prop)) return prop.name.text;
    return literalValue(prop.initializer);
  }
  return undefined;
}

function catalogPresets(root) {
  const files = [
    "src/components/chart/catalog-core-1.ts",
    "src/components/chart/catalog-core-2.ts",
    "src/components/chart/catalog-advanced.ts",
  ];
  const found = [];
  for (const file of files) {
    const path = resolve(root, file);
    const sf = ts.createSourceFile(path, readFileSync(path, "utf8"), ts.ScriptTarget.Latest, true);
    const visit = (node) => {
      if (ts.isObjectLiteralExpression(node)) {
        const id = literalProp(node, "id");
        if (typeof id === "string" && node.properties.some((prop) => propName(prop) === "render")) {
          const title = literalProp(node, "title");
          const example = literalProp(node, "example");
          const group = literalProp(node, "group");
          const dataKeys = literalProp(node, "dataKeys");
          if (typeof title === "string" && typeof example === "string" && typeof group === "string" && Array.isArray(dataKeys)) {
            found.push({ id, title, example, group, dataKeys });
          }
        }
      }
      ts.forEachChild(node, visit);
    };
    visit(sf);
  }
  return found;
}

export function buildChartDocs(root) {
  const entries = catalogPresets(root);
  if (!entries.length) throw new Error("build-api: no Chart presets found in catalog sources");
  const seen = new Set(entries.map((entry) => entry.id));
  for (const entry of entries) {
    if (!PRESET_META[entry.id]) throw new Error(`build-api: missing Chart API metadata for preset "${entry.id}"`);
  }
  for (const id of Object.keys(PRESET_META)) {
    if (!seen.has(id)) throw new Error(`build-api: Chart API metadata references unknown preset "${id}"`);
  }
  const groups = new Map(GROUPS.map((group) => [group.id, group]));
  const presets = entries.map((entry) => {
    const meta = PRESET_META[entry.id];
    const group = groups.get(entry.group);
    if (!group) throw new Error(`build-api: unknown Chart preset group "${entry.group}" for "${entry.id}"`);
    return {
      ...entry,
      description: meta.description,
      geometry: meta.geometry.filter((key) => GEOMETRY.some((field) => field.name === key)),
      data: meta.data.map((field) => ({
        name: field.name,
        type: field.type,
        optional: Boolean(field.optional),
        description: field.description,
      })),
    };
  });
  for (const entry of presets) {
    for (const key of entry.dataKeys) {
      if (!entry.data.some((field) => field.name === key && !field.optional)) {
        throw new Error(`build-api: Chart preset "${entry.id}" is missing required data field docs for "${key}"`);
      }
    }
  }
  const geometry = GEOMETRY.map((field) => ({
    ...field,
    appliesTo: presets.filter((preset) => preset.geometry.includes(field.name)).map((preset) => preset.id),
  }));
  return {
    summary: "Charts render ECharts presets or raw ECharts options with shared chrome, theming and geometry options.",
    groups: [...groups.values()],
    config: CONFIG_OPTIONS.map((field) => ({ ...field, values: [] })),
    geometry,
    presets,
    usage: {
      preset: '{ preset: "line", data: { labels: ["Jan", "Feb"], series: [{ name: "Sales", data: [40, 65] }] } }',
      option: '{ option: { xAxis: { type: "category", data: ["Q1", "Q2"] }, yAxis: { type: "value" }, series: [{ type: "bar", data: [12, 18] }] } }',
    },
  };
}
