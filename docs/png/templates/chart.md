# chart

Any chart preset

- **Template id:** `chart`
- **Canvas:** 1024x576 (16:9), export 2048x1152 (scale 2)
- **Example data:** `ports/png/examples/chart.json`
- **Note:** Renders a chart preset from the `preset` + chart data fields. Use Chart docs/presets for valid `preset` and data shape.

## Scaffold

```bash
ui png create chart --out chart.json
```

## Export

```bash
ui png --data chart.json --out chart.png
```

## Chart variants (presets)

### Core

- `line` — Line. Trend over ordered categories with one or more lines. Data: `labels`, `series`, `yAxis?`, `endLabels?`.
- `area` — Area. Trend over categories with a filled area under the first series. Data: `labels`, `series`.
- `area-stacked` — Stacked Area. Composition over time with stacked filled areas. Data: `labels`, `series`.
- `bar` — Bar. Compare values across a single category axis. Data: `labels`, `series`.
- `bar-grouped` — Grouped Bar. Compare multiple series side by side per category. Data: `labels`, `series`.
- `bar-stacked` — Stacked Bar. Show how series add up to a total per category. Data: `labels`, `series`.
- `bar-horizontal-stacked` — Horizontal Bar. Stacked bars with horizontal layout, useful for long category names. Data: `labels`, `series`.
- `waterfall` — Waterfall. Explain a running total with increments, decrements and subtotals. Data: `steps`, `labelsText?`.
- `pie` — Pie. Show parts of a whole as a doughnut with a ring and border options. Data: `items`, `seriesName`, `valueLabel`, `shareLabel`.
- `scatter` — Scatter. Plot paired numeric values to show relationship or clustering. Data: `labels`, `points`, `seriesName`, `xLabel`, `yLabel`.
- `quadrant` — Quadrant. Place labeled items on a two-axis plane split into four quadrants. Data: `items`, `xAxis?`, `yAxis?`.
- `bubble` — Bubble. Plot three-dimensional values with the third dimension mapped to marker size. Data: `labels`, `groups`, `amountLabel`, `frequencyLabel`, `ticketLabel`.
- `histogram` — Histogram. Show the frequency distribution of binned numeric data. Data: `bins`, `min`, `max`, `binWidth`, `amountLabel`, `frequencyLabel`, `rangeLabel`, `tooltipTitle`.
- `boxplot` — Boxplot. Compare distributions across categories with median, quartiles and outliers. Data: `categories`, `boxes`, `outliers`, `boxLabel`, `outlierLabel`, `minLabel`, `q1Label`, `medianLabel`, `q3Label`, `maxLabel`, `outlierValueLabel`.
- `heatmap-cartesian` — Heatmap. Show magnitude across two categorical axes with a color scale. Data: `categories`, `months`, `matrix`, `seriesName`, `amountLabel`, `visualMin`, `visualMax`, `highLabel`, `lowLabel`, `colors?`.
- `candlestick` — Candlestick. Show open, high, low and close values over categories. Data: `labels`, `ohlc`, `seriesName`, `openLabel`, `closeLabel`, `lowLabel`, `highLabel`.

### Advanced

- `regression` — Regression. Plot observations and a fitted linear regression line. Data: `points`, `names`.
- `scatter-matrix` — Scatter Matrix. Compare pairs of dimensions from the same rows. Data: `points`, `dimensions`, `pairs`.
- `correlation-matrix` — Correlation Matrix. Show pairwise correlations from -1 to 1 as a labeled heatmap. Data: `dimensions`, `matrix`.
- `treemap` — Treemap. Show hierarchy and part-to-whole values as nested rectangles. Data: `tree`.
- `sankey` — Sankey. Show flow and volume between named nodes. Data: `nodes`, `links`.
- `funnel` — Funnel. Show conversion through ordered stages, largest to smallest. Data: `steps`.
- `radar` — Radar. Compare several series across shared indicators on a polygon grid. Data: `indicators`, `series`.
- `gauge` — Gauge. Show a single value on a 0-100 arc. Data: `value`, `name`.
- `map-argentina` — Argentina Map. Color Argentine provinces by numeric value or category. Data: `regions`, `valueLabel?`, `seriesName?`, `center?`, `layoutCenter?`, `layoutSize?`.

Use `preset` and provide the matching data shape. For full option/data contracts, use the Chart component API (`docs/components/chart.md`) and the chart preset catalog in `apps/docs/src/api.json`.

## Data fields

| Field | Type | Example | Notes |
| --- | --- | --- | --- |
| `template` | string | chart | Template id (must match template name). |
| `kicker` | string | EDIT: sección | Small label above title. |
| `title` | string | EDIT: título del post | Main title. |
| `subtitle` | string | EDIT: la conclusión en una línea, opcional. | Supporting title/description. |
| `footer` | array | [2 items] | Footer/source text. |
| `preset` | string | bar | Chart preset id (for chart template). |
| `data` | object | {labels, series} | Chart/template data payload; shape depends on preset/template. |
| `labels` | boolean | true | Chart labels toggle or labels data depending on template. |
| `barWidth` | number | 56 | Bar width (px number or category percentage string). |

## Example JSON

```json
{
  "template": "chart",
  "kicker": "EDIT: sección",
  "title": "EDIT: título del post",
  "subtitle": "EDIT: la conclusión en una línea, opcional.",
  "footer": [
    "EDIT: @tu-handle",
    "EDIT: fuente de datos"
  ],
  "preset": "bar",
  "data": {
    "labels": [
      "Ene",
      "Feb",
      "Mar",
      "Abr",
      "May",
      "Jun"
    ],
    "series": [
      {
        "name": "Sesiones",
        "data": [
          18,
          24,
          21,
          32,
          28,
          36
        ]
      }
    ]
  },
  "labels": true,
  "barWidth": 56
}
```

