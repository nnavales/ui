import { Chart, ChartCatalog } from "ui-library";

const apiRow = (type, value, description) =>
  `<tr>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border);white-space:nowrap"><code>${type}</code></td>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border)"><code>${value}</code></td>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border);color:var(--muted-foreground)">${description}</td>
  </tr>`;

const SAMPLES = {
  line: { labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"], series: [{ name: "Sessions", data: [18, 24, 21, 32, 28, 36] }] },
  area: { labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"], series: [{ name: "Revenue", data: [42, 58, 71, 64, 80, 92] }] },
  "area-stacked": { labels: ["Mon", "Tue", "Wed", "Thu", "Fri"], series: [{ name: "Desktop", data: [120, 132, 101, 134, 90] }, { name: "Mobile", data: [80, 92, 74, 110, 68] }] },
  bar: { labels: ["Q1", "Q2", "Q3", "Q4"], series: [{ name: "Revenue", data: [42, 58, 71, 64] }] },
  "bar-grouped": { labels: ["Mon", "Tue", "Wed", "Thu", "Fri"], series: [{ name: "Desktop", data: [120, 132, 101, 134, 90] }, { name: "Mobile", data: [80, 92, 74, 110, 68] }] },
  "bar-stacked": { labels: ["Mon", "Tue", "Wed", "Thu", "Fri"], series: [{ name: "Direct", data: [30, 40, 35, 50, 49] }, { name: "Search", data: [20, 22, 21, 24, 20] }, { name: "Social", data: [12, 18, 15, 16, 14] }] },
  "bar-horizontal-stacked": { labels: ["Team A", "Team B", "Team C"], series: [{ name: "Done", data: [12, 18, 9] }, { name: "In progress", data: [5, 7, 6] }, { name: "Todo", data: [3, 2, 8] }] },
  waterfall: { steps: [{ name: "Start", delta: 120 }, { name: "Sales", delta: 45 }, { name: "Refunds", delta: -18 }, { name: "Costs", delta: -32 }, { name: "End", delta: null }] },
  pie: { items: [{ name: "Direct", value: 45 }, { name: "Search", value: 30 }, { name: "Social", value: 15 }, { name: "Referral", value: 10 }], seriesName: "Traffic", valueLabel: "Visits", shareLabel: "Share" },
  scatter: { labels: ["A", "B", "C", "D", "E"], points: [[10, 20], [25, 35], [40, 28], [55, 60], [70, 45]], seriesName: "Items", xLabel: "X", yLabel: "Y" },
  bubble: { labels: ["A", "B", "C"], groups: [{ name: "Product A", points: [[20, 30, 40], [40, 50, 20]] }, { name: "Product B", points: [[30, 20, 25], [60, 70, 35]] }], amountLabel: "Amount", frequencyLabel: "Frequency", ticketLabel: "Ticket" },
  histogram: { bins: [[0,5],[10,18],[20,32],[30,14],[40,6]], min: 0, max: 50, binWidth: 10, amountLabel: "Amount", frequencyLabel: "Count", rangeLabel: "Range", tooltipTitle: "Distribution" },
  boxplot: { categories: ["Mon", "Tue", "Wed", "Thu"], boxes: [[10, 20, 30, 40, 50], [15, 25, 35, 45, 55], [8, 18, 28, 38, 48], [12, 22, 32, 42, 52]], outliers: [[0, 2], [3, 60]], boxLabel: "Box", outlierLabel: "Outlier", minLabel: "Min", q1Label: "Q1", medianLabel: "Median", q3Label: "Q3", maxLabel: "Max", outlierValueLabel: "Value" },
  "heatmap-cartesian": { categories: ["Mon", "Tue", "Wed", "Thu", "Fri"], months: ["Jan", "Feb", "Mar", "Apr"], matrix: [[0,0,5],[1,0,12],[2,0,8],[3,0,15],[4,0,6],[0,1,9],[1,1,20],[2,1,14],[3,1,7],[4,1,11],[0,2,3],[1,2,8],[2,2,18],[3,2,10],[4,2,13],[0,3,16],[1,3,6],[2,3,9],[3,3,22],[4,3,4]], seriesName: "Activity", amountLabel: "Value", visualMin: 0, visualMax: 25, highLabel: "High", lowLabel: "Low" },
  candlestick: { labels: ["Mon", "Tue", "Wed", "Thu", "Fri"], ohlc: [[20, 34, 10, 38], [40, 35, 30, 50], [31, 38, 33, 44], [38, 15, 5, 42], [15, 25, 12, 30]], seriesName: "Price", openLabel: "Open", closeLabel: "Close", lowLabel: "Low", highLabel: "High" },
  regression: { points: [[10, 8], [20, 18], [30, 28], [40, 35], [50, 50], [60, 55], [70, 72]], names: { scatter: "Data", line: "Trend" } },
  "scatter-matrix": { points: [[1,2,3],[2,4,5],[3,3,4],[4,6,7],[5,5,6],[6,8,9]], dimensions: ["A", "B", "C"], pairs: [[0,1],[0,2],[1,2]] },
  "correlation-matrix": { dimensions: ["A", "B", "C", "D"], matrix: [[1,0.6,0.2,-0.1],[0.6,1,0.4,0.1],[0.2,0.4,1,0.7],[-0.1,0.1,0.7,1]] },
  treemap: { tree: [{ name: "A", value: 40, children: [{ name: "A1", value: 20 }, { name: "A2", value: 20 }] }, { name: "B", value: 30 }, { name: "C", value: 20 }] },
  sankey: { nodes: ["Source", "Mid A", "Mid B", "End"], links: [{ source: "Source", target: "Mid A", value: 5 }, { source: "Source", target: "Mid B", value: 3 }, { source: "Mid A", target: "End", value: 5 }, { source: "Mid B", target: "End", value: 3 }] },
  funnel: { steps: [{ name: "Visit", value: 100 }, { name: "Signup", value: 60 }, { name: "Trial", value: 35 }, { name: "Paid", value: 18 }] },
  radar: { indicators: [{ name: "Speed", max: 100 }, { name: "Power", max: 100 }, { name: "Defense", max: 100 }, { name: "Skill", max: 100 }, { name: "HP", max: 100 }], series: [{ name: "A", values: [80, 70, 60, 90, 75] }, { name: "B", values: [60, 85, 75, 65, 80] }] },
  gauge: { value: 72, name: "Score" },
};

export default { title: "Data/Chart" };

export const Overview = {
  render: () => {
    Chart.refreshTokens();
    const root = document.createElement("div");
    root.style.display = "flex";
    root.style.flexDirection = "column";
    root.style.gap = "calc(var(--u) * 4)";
    root.style.padding = "calc(var(--u) * 4)";

    const info = document.createElement("div");
    info.className = "stack";
    info.style.gap = "var(--spacing-2)";
    info.innerHTML = `<p class="detail">API</p><p class="caption">Chart.render(el, option) para canvas manual. Chart.mountCard(container, { preset, data, header, card }) para presets del catálogo.</p>`;
    root.append(info);

    const grid = document.createElement("div");
    grid.style.display = "grid";
    grid.style.gridTemplateColumns = "repeat(auto-fit, minmax(min(calc(var(--u) * 90), 100%), 1fr))";
    grid.style.gap = "calc(var(--u) * 4)";

    Object.keys(ChartCatalog).forEach((id) => {
      const preset = ChartCatalog[id];
      const sample = SAMPLES[id];
      const wrap = document.createElement("div");
      wrap.className = "stack";
      wrap.style.gap = "var(--spacing-2)";

      const label = document.createElement("span");
      label.className = "caption";
      label.textContent = `${id} · ${preset?.group || ""}`;

      const host = document.createElement("div");
      wrap.append(label, host);
      grid.append(wrap);

      if (!sample) {
        const missing = document.createElement("div");
        missing.className = "caption";
        missing.textContent = "Sin sample data en story.";
        host.append(missing);
        return;
      }

      try {
        Chart.mountCard(host, {
          preset: id,
          data: sample,
          card: false,
          header: { title: preset?.title || id, legend: true },
        });
        const inner = host.querySelector(".chart-card-canvas");
        if (inner) inner.style.height = "calc(var(--u) * 55)";
      } catch (e) {
        const err = document.createElement("pre");
        err.className = "caption";
        err.style.whiteSpace = "pre-wrap";
        err.textContent = String(e);
        host.append(err);
      }
    });

    root.append(grid);
    return root;
  },
};
