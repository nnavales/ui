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

- `line` — Line: Trend over ordered categories with one or more lines.
- `area` — Area: Trend over categories with a filled area under the first series.
- `area-stacked` — Stacked Area: Composition over time with stacked filled areas.
- `bar` — Bar: Compare values across a single category axis.
- `bar-grouped` — Grouped Bar: Compare multiple series side by side per category.
- `bar-stacked` — Stacked Bar: Show how series add up to a total per category.
- `bar-horizontal-stacked` — Horizontal Bar: Stacked bars with horizontal layout, useful for long category names.
- `waterfall` — Waterfall: Explain a running total with increments, decrements and subtotals.
- `pie` — Pie: Show parts of a whole as a doughnut with a ring and border options.
- `scatter` — Scatter: Plot paired numeric values to show relationship or clustering.
- `quadrant` — Quadrant: Place labeled items on a two-axis plane split into four quadrants.
- `bubble` — Bubble: Plot three-dimensional values with the third dimension mapped to marker size.
- `histogram` — Histogram: Show the frequency distribution of binned numeric data.
- `boxplot` — Boxplot: Compare distributions across categories with median, quartiles and outliers.
- `heatmap-cartesian` — Heatmap: Show magnitude across two categorical axes with a color scale.
- `candlestick` — Candlestick: Show open, high, low and close values over categories.

### Advanced

- `regression` — Regression: Plot observations and a fitted linear regression line.
- `scatter-matrix` — Scatter Matrix: Compare pairs of dimensions from the same rows.
- `correlation-matrix` — Correlation Matrix: Show pairwise correlations from -1 to 1 as a labeled heatmap.
- `treemap` — Treemap: Show hierarchy and part-to-whole values as nested rectangles.
- `sankey` — Sankey: Show flow and volume between named nodes.
- `funnel` — Funnel: Show conversion through ordered stages, largest to smallest.
- `radar` — Radar: Compare several series across shared indicators on a polygon grid.
- `gauge` — Gauge: Show a single value on a 0-100 arc.
- `map-argentina` — Argentina Map: Color Argentine provinces by numeric value or category.

Use the `preset` field and provide the data shape expected by that preset (see Chart component API/docs for full data contracts).

## Data fields

| Field | Type | Example |
| --- | --- | --- |
| `template` | string | chart |
| `kicker` | string | EDIT: sección |
| `title` | string | EDIT: título del post |
| `subtitle` | string | EDIT: la conclusión en una línea, opcional. |
| `footer` | array | [2 items] |
| `preset` | string | bar |
| `data` | object | {labels, series} |
| `labels` | boolean | true |
| `barWidth` | number | 56 |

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

