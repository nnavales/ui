# Chart

ECharts chart mounted by the engine into an empty container. Config changes are pushed through.update`, except when the card chrome appears or disappears, which needs a fresh mount. Updates with content equal to the previous config are skipped, so inline config objects do not repaint on unrelated re-renders.

## When to use

- Use Chart to show trends, comparisons, distributions, and part-to-whole data.
- Start with a preset from the catalog and pass the data it requires.

## When not to use

- Do not use Chart for a single value. Use MetricCard instead.
- Do not pass a preset without its required data keys. Run Chart.validate when data comes from a server.

## Minimal usage

### Vanilla

```html
<div id="revenue"></div>
<script type="module">
  import { Chart } from "@nnavales/ui";
  Chart.mount(document.getElementById("revenue"), {
    preset: "bar",
    data: { labels: ["Q1", "Q2", "Q3", "Q4"], series: [{ name: "Revenue", data: [42, 58, 71, 64] }] },
    title: "Revenue by quarter",
    legend: true,
  });
</script>
```

### React

```tsx
import { Chart } from "@nnavales/ui/react";

<Chart
  config={{
    preset: "bar",
    data: { labels: ["Q1", "Q2", "Q3", "Q4"], series: [{ name: "Revenue", data: [42, 58, 71, 64] }] },
    title: "Revenue by quarter",
    legend: true,
  }}
/>
```

### Svelte

```svelte
<script>
  import { Chart } from "@nnavales/ui/svelte";

  const config = {
    preset: "bar",
    data: { labels: ["Q1", "Q2", "Q3", "Q4"], series: [{ name: "Revenue", data: [42, 58, 71, 64] }] },
    title: "Revenue by quarter",
    legend: true,
  };
</script>

<Chart {config} />
```

## API

### Vanilla

#### Methods

| Method | Signature | Description |
| --- | --- | --- |
| `create` | `(config: ChartConfig) => HTMLElement` | Create a detached chart (canvas or card) without mounting it. |
| `mount` | `(container: HTMLElement \| null, config: ChartConfig) => ChartController \| null` | Create and append a chart to a container. |
| `init` | `(root?: ParentNode) => ChartController[]` | Initialize declarative [data-chart] hosts from JSON config. |
| `of` | `(element: Element \| null \| undefined) => ChartController \| undefined` | Find the for a chart root, canvas or any ancestor element. |
| `destroy` | `(root?: ParentNode \| null) => void` | Destroy one chart or every chart inside a root. |
| `validate` | `(preset: string, data: unknown) => string \| null` | Check that a preset has all the data keys it requires. |
| `refresh` | `() => Record<string, string>` | Re-read CSS tokens and repaint mounted charts. |
| `expand` | `(config: ChartConfig) => void` | Open a chart in the fullscreen modal. |
| `collapse` | `() => void` | Closes the expanded chart modal. |
| `presets` | `Record<string, ChartPreset>` | Registry of available chart presets. |
| `theme` | `Record<string, string>` | Current chart theme tokens. |

#### Events

| Event | Description |
| --- | --- |
| `chartchange` | Custom event dispatched from the component element. |
| `chartrender` | Custom event dispatched from the component element. |

### React

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `config` (required) | Prop | `ChartConfig` | - | The config value. |
| `canvasStyle` | Prop | `CSSProperties` | - | Inline styles applied to the chart canvas element after mount, for example a minHeight. |
| `className` | Prop | `string` | - | Additional CSS classes. |

### Svelte

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `config` (required) | Prop | `ChartConfig` | - | The config value. |
| `canvasStyle` | Prop | `string` | - | Inline styles applied to the chart canvas element after mount, for example a minHeight. |
| `class` | Prop | `string` | - | Additional CSS classes. |

### Chart options

| Option | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `preset` | `string` | No | - | Preset id from the catalog. Required for preset configurations; do not combine with option. |
| `data` | `ChartData` | No | - | Preset data. Required when preset is set; its fields depend on the preset. |
| `option` | `ChartOption` | No | - | Raw ECharts option for a custom chart. Required for option configurations; do not combine with preset or data. |
| `title` | `string` | No | - | Card title. Passing a header option mounts the chart inside the card chrome. |
| `titleAlign` | `"left" \| "center"` | No | `left` | Chart title alignment. |
| `description` | `string` | No | - | Card description shown under the title. |
| `legend` | `boolean` | No | - | Render the interactive legend strip. |
| `expand` | `boolean` | No | - | Add the fullscreen button and open this chart in a modal. |
| `labels` | `boolean` | No | - | Show data labels on charts that support them (bar, pie and map). |
| `colors` | `TokenOverrides \| null` | No | - | Override theme color tokens by name, for example { chart1: "#f00" }. |
| `palette` | `string[] \| null` | No | - | Replace the categorical palette. |
| `card` | `boolean` | No | - | Force or suppress the card surface. |
| `controls` | `ChartControl[]` | No | - | Interactive controls shown in the card or expanded modal. |
| `onControlChange` | `(change: ChartControlChange) => ChartConfigPatch \| void` | No | - | Callback fired when a control changes; return a patch to update the chart. |
| `className` | `string` | No | - | Extra classes for the card root. |

### Geometry options

| Option | Type | Description | Presets |
| --- | --- | --- | --- |
| `barWidth` | `number \| string` | Bar, column and box thickness in px or category percentage. | `bar` `bar-grouped` `bar-stacked` `bar-horizontal-stacked` `waterfall` `histogram` `boxplot` `candlestick` |
| `lineWidth` | `number` | Stroke width in px for line, area, regression and radar series. | `line` `area` `area-stacked` `regression` `radar` |
| `symbolSize` | `number` | Point diameter in px; scales the largest bubble in bubble charts. | `scatter` `quadrant` `bubble` `boxplot` `regression` `scatter-matrix` `radar` |
| `ringWidth` | `number` | Pie ring thickness in percentage points of the outer radius. | `pie` |
| `gaugeWidth` | `number` | Gauge progress arc and track thickness in px. | `gauge` |
| `nodeWidth` | `number` | Sankey node width in px. | `sankey` |
| `gapWidth` | `number` | Gap between adjacent shapes in px for funnel, treemap and sankey. | `treemap` `sankey` `funnel` |
| `borderWidth` | `number` | Border width in px for outlined shapes. | `pie` `scatter` `quadrant` `bubble` `boxplot` `heatmap-cartesian` `candlestick` `regression` `scatter-matrix` `correlation-matrix` `treemap` `funnel` `map-argentina` |

### Core presets

General-purpose charts for trends, comparison, composition and distributions.

| Preset | Data | Geometry | Description |
| --- | --- | --- | --- |
| `line` (Line; Basic Line Chart) | `labels: string[]` Category labels for the x-axis. `series: { name?: string; color?: string; data: number[] }[]` Line series. Each entry draws one line. `yAxis?: { min?: number; max?: number }` Optional value-axis bounds. `endLabels?: boolean` Show value/name labels at line ends (multi-series). | `lineWidth` | Trend over ordered categories with one or more lines. |
| `area` (Area; Basic Area Chart) | `labels: string[]` Category labels for the x-axis. `series: { name?: string; color?: string; data: number[] }[]` Area series; the first entry is drawn. | `lineWidth` | Trend over categories with a filled area under the first series. |
| `area-stacked` (Stacked Area; Stacked Area Chart) | `labels: string[]` Category labels for the x-axis. `series: { name?: string; color?: string; data: number[] }[]` Stacked area series; all entries share the total. | `lineWidth` | Composition over time with stacked filled areas. |
| `bar` (Bar; Basic Bar) | `labels: string[]` Category labels for the x-axis. `series: { name?: string; color?: string; data: number[] }[]` Bar series. Each entry draws a bar per label. | `barWidth` | Compare values across a single category axis. |
| `bar-grouped` (Grouped Bar; Grouped Bar Chart) | `labels: string[]` Category labels for the x-axis. `series: { name?: string; color?: string; data: number[] }[]` One bar group per series entry. | `barWidth` | Compare multiple series side by side per category. |
| `bar-stacked` (Stacked Bar; Stacked Bar Chart) | `labels: string[]` Category labels for the x-axis. `series: { name?: string; color?: string; data: number[] }[]` Stacked bar series; entries are summed. | `barWidth` | Show how series add up to a total per category. |
| `bar-horizontal-stacked` (Horizontal Bar; Stacked Horizontal Bar) | `labels: Array<string \| { name: string; description?: string }>` Row labels; objects add a secondary description. `series: { name?: string; color?: string; data: number[] }[]` Stacked bar series drawn left to right. | `barWidth` | Stacked bars with horizontal layout, useful for long category names. |
| `waterfall` (Waterfall; Waterfall Chart) | `steps: { name: string; delta?: number \| null }[]` Ordered steps. A null or omitted delta renders the running total as a subtotal. `labelsText?: Record<string, string>` Locale overrides for chart labels such as the cumulative tooltip line. | `barWidth` | Explain a running total with increments, decrements and subtotals. |
| `pie` (Pie; Doughnut Chart) | `items: { name: string; value: number }[]` Slices to draw. `seriesName: string` Series name shown in the tooltip. `valueLabel: string` Tooltip label for the raw value. `shareLabel: string` Tooltip label for the percentage. | `ringWidth` `borderWidth` | Show parts of a whole as a doughnut with a ring and border options. |
| `scatter` (Scatter; Basic Scatter Chart) | `labels: string[]` Point labels indexed by dataIndex. `points: [number, number][]` X and Y values for each point. `seriesName: string` Series name shown in the tooltip. `xLabel: string` X-axis name and tooltip label. `yLabel: string` Y-axis name and tooltip label. | `symbolSize` `borderWidth` | Plot paired numeric values to show relationship or clustering. |
| `quadrant` (Quadrant; 2x2 Quadrant Axes) | `items: { name: string; x: number; y: number; size?: number; src?: string; hideLabel?: boolean }[]` Points to place. src can render an image marker. `xAxis?: { left?: string; right?: string; min?: number; max?: number }` Axis end labels and bounds. `yAxis?: { top?: string; bottom?: string; min?: number; max?: number }` Axis end labels and bounds. | `symbolSize` `borderWidth` | Place labeled items on a two-axis plane split into four quadrants. |
| `bubble` (Bubble; Bubble Chart) | `labels: string[]` Point labels shared across groups. `groups: { name: string; points: [number, number, number][] }[]` Series groups. Each point holds X, Y and size. `amountLabel: string` Tooltip label for X. `frequencyLabel: string` Tooltip label for Y. `ticketLabel: string` Tooltip label for the size value. | `symbolSize` `borderWidth` | Plot three-dimensional values with the third dimension mapped to marker size. |
| `histogram` (Histogram; Histogram with Custom Series) | `bins: [number, number][]` Pairs of bin start and frequency. `min: number` X-axis minimum. `max: number` X-axis maximum. `binWidth: number` Width of each bin. `amountLabel: string` X-axis label. `frequencyLabel: string` Y-axis and tooltip label. `rangeLabel: string` Tooltip label for the bin range. `tooltipTitle: string` Tooltip title. | `barWidth` | Show the frequency distribution of binned numeric data. |
| `boxplot` (Boxplot; Multiple Categories) | `categories: string[]` Category labels for the x-axis. `boxes: [number, number, number, number, number][]` Each box holds min, Q1, median, Q3 and max. `outliers: [number, number][]` Outlier pairs as category index and value. `boxLabel: string` Legend and tooltip label for boxes. `outlierLabel: string` Legend label for outliers. `minLabel: string` Tooltip label for the minimum. `q1Label: string` Tooltip label for Q1. `medianLabel: string` Tooltip label for the median. `q3Label: string` Tooltip label for Q3. `maxLabel: string` Tooltip label for the maximum. `outlierValueLabel: string` Tooltip label for an outlier value. | `barWidth` `symbolSize` `borderWidth` | Compare distributions across categories with median, quartiles and outliers. |
| `heatmap-cartesian` (Heatmap; Heatmap on Cartesian) | `categories: string[]` Column categories for the x-axis. `months: string[]` Row categories for the y-axis. `matrix: [number, number, number \| null][]` Cells as column index, row index and value. `seriesName: string` Series name. `amountLabel: string` Tooltip label for the cell value. `visualMin: number` Minimum of the color scale. `visualMax: number` Maximum of the color scale. `highLabel: string` Label for the high end of the scale. `lowLabel: string` Label for the low end of the scale. `colors?: string[]` Two or more colors for the visual scale. | `borderWidth` | Show magnitude across two categorical axes with a color scale. |
| `candlestick` (Candlestick; Basic Candlestick) | `labels: string[]` Category labels for the x-axis. `ohlc: [number, number, number, number][]` Open, close, low and high for each period. `seriesName: string` Series name. `openLabel: string` Tooltip label for open. `closeLabel: string` Tooltip label for close. `lowLabel: string` Tooltip label for low. `highLabel: string` Tooltip label for high. | `barWidth` `borderWidth` | Show open, high, low and close values over categories. |

### Advanced presets

Specialized statistical, hierarchical, flow and domain charts.

| Preset | Data | Geometry | Description |
| --- | --- | --- | --- |
| `regression` (Regression; Linear Regression) | `points: [number, number][]` Observed X and Y values. `names: [string, string]` Names for the observations and the fitted line. | `lineWidth` `symbolSize` `borderWidth` | Plot observations and a fitted linear regression line. |
| `scatter-matrix` (Scatter Matrix; Scatter Matrix) | `points: number[][]` Rows of dimension values. `dimensions: string[]` Dimension names addressed by pairs. `pairs: [number, number][]` Dimension index pairs; the first three are drawn. | `symbolSize` `borderWidth` | Compare pairs of dimensions from the same rows. |
| `correlation-matrix` (Correlation Matrix; Correlation Matrix (Heatmap)) | `dimensions: string[]` Axis and tooltip labels. `matrix: number[][]` Square matrix of correlation values between -1 and 1. | `borderWidth` | Show pairwise correlations from -1 to 1 as a labeled heatmap. |
| `treemap` (Treemap; Basic Treemap) | `tree: { name: string; value?: number; children?: TreeNode[] }[]` Root nodes with optional nested children. | `gapWidth` `borderWidth` | Show hierarchy and part-to-whole values as nested rectangles. |
| `sankey` (Sankey; Basic Sankey) | `nodes: string[]` Node names. `links: { source: string; target: string; value: number }[]` Directed links between node names. | `nodeWidth` `gapWidth` | Show flow and volume between named nodes. |
| `funnel` (Funnel; Funnel Chart) | `steps: { name: string; value: number; itemStyle?: { color?: string } }[]` Stages from top to bottom. | `gapWidth` `borderWidth` | Show conversion through ordered stages, largest to smallest. |
| `radar` (Radar; Basic Radar) | `indicators: Array<string \| { name: string; max?: number }>` Axes of the radar. `series: { name: string; values: number[] }[]` One value per indicator for each series. | `lineWidth` `symbolSize` | Compare several series across shared indicators on a polygon grid. |
| `gauge` (Gauge; Gauge Basic Chart) | `value: number` Value from 0 to 100. `name: string` Metric name shown below the value. | `gaugeWidth` | Show a single value on a 0-100 arc. |
| `map-argentina` (Argentina Map; Choropleth by Province) | `regions: { name: string; value: number \| string }[]` Province values. Strings switch the map to a categorical palette. `valueLabel?: string` Tooltip label for the region value. `seriesName?: string` Series name. `center?: [number, number]` Map center. `layoutCenter?: Array<number \| string>` Layout center. `layoutSize?: string \| number` Layout size. | `borderWidth` | Color Argentine provinces by numeric value or category. |

### CSS classes

| Class | Kind | Description |
| --- | --- | --- |
| `.chart-card` | Base | Card container used when a chart is configured with header options. |
| `.chart-canvas` | Part | Canvas container filled by the chart engine. |

### Data attributes

| Attribute | Values | Default |
| --- | --- | --- |
| `data-chart` | - | - |
| `data-chart-config` | - | - |

### CSS variables

| Variable | Value |
| --- | --- |
| `--height` | `calc(var(--u) * 115)` |
| `--width` | `100%` |

## Examples

### Vanilla

#### Line chart with expand

```html
<div id="sessions"></div>
<script type="module">
  import { Chart } from "@nnavales/ui";
  Chart.mount(document.getElementById("sessions"), {
    preset: "line",
    data: { labels: ["Jan", "Feb", "Mar", "Apr"], series: [{ name: "Sessions", data: [18, 24, 21, 32] }] },
    title: "Sessions",
    expand: true,
    legend: true,
  });
</script>
```

#### Pie chart with labels

```html
<div id="traffic"></div>
<script type="module">
  import { Chart } from "@nnavales/ui";
  Chart.mount(document.getElementById("traffic"), {
    preset: "pie",
    data: {
      items: [
        { name: "Direct", value: 45 },
        { name: "Search", value: 30 },
        { name: "Social", value: 25 },
      ],
    },
    title: "Traffic sources",
    labels: true,
    legend: true,
  });
</script>
```

### React

#### Line chart with expand

```tsx
import { Chart } from "@nnavales/ui/react";

<Chart
  config={{
    preset: "line",
    data: { labels: ["Jan", "Feb", "Mar", "Apr"], series: [{ name: "Sessions", data: [18, 24, 21, 32] }] },
    title: "Sessions",
    expand: true,
    legend: true,
  }}
  canvasStyle={{ minHeight: "280px" }}
/>
```

#### Pie chart with labels

```tsx
import { Chart } from "@nnavales/ui/react";

<Chart
  config={{
    preset: "pie",
    data: {
      items: [
        { name: "Direct", value: 45 },
        { name: "Search", value: 30 },
        { name: "Social", value: 25 },
      ],
    },
    title: "Traffic sources",
    labels: true,
    legend: true,
  }}
/>
```

### Svelte

#### Line chart with expand

```svelte
<script>
  import { Chart } from "@nnavales/ui/svelte";
</script>

<Chart config={{
  preset: "line",
  data: { labels: ["Jan", "Feb", "Mar", "Apr"], series: [{ name: "Sessions", data: [18, 24, 21, 32] }] },
  title: "Sessions",
  expand: true,
  legend: true,
}} canvasStyle="min-height: 280px" />
```

#### Pie chart with labels

```svelte
<script>
  import { Chart } from "@nnavales/ui/svelte";
</script>

<Chart config={{
  preset: "pie",
  data: {
    items: [
      { name: "Direct", value: 45 },
      { name: "Search", value: 30 },
      { name: "Social", value: 25 },
    ],
  },
  title: "Traffic sources",
  labels: true,
  legend: true,
}} />
```
