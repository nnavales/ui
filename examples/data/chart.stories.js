import { Chart } from "ui-library";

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
  regression: { points: [[10, 8], [20, 18], [30, 28], [40, 35], [50, 50], [60, 55], [70, 72]], names: ["Data", "Trend"] },
  "scatter-matrix": { points: [[1,2,3],[2,4,5],[3,3,4],[4,6,7],[5,5,6],[6,8,9]], dimensions: ["A","B","C"], pairs: [[0,1],[0,2],[1,2]] },
  "correlation-matrix": { dimensions: ["A","B","C","D"], matrix: [[1,0.6,0.2,-0.1],[0.6,1,0.4,0.1],[0.2,0.4,1,0.7],[-0.1,0.1,0.7,1]] },
  treemap: { tree: [{ name: "A", value: 40, children: [{ name: "A1", value: 20 }, { name: "A2", value: 20 }] }, { name: "B", value: 30 }, { name: "C", value: 20 }] },
  sankey: { nodes: ["Source", "Mid A", "Mid B", "End"], links: [{ source: "Source", target: "Mid A", value: 5 }, { source: "Source", target: "Mid B", value: 3 }, { source: "Mid A", target: "End", value: 5 }, { source: "Mid B", target: "End", value: 3 }] },
  funnel: { steps: [{ name: "Visit", value: 100 }, { name: "Signup", value: 60 }, { name: "Trial", value: 35 }, { name: "Paid", value: 18 }] },
  radar: { indicators: ["Speed","Power","Defense","Skill","HP"], series: [{ name: "A", values: [80,70,60,90,75] }, { name: "B", values: [60,85,75,65,80] }] },
  gauge: { value: 72, name: "Score" },
  quadrant: { items: [{ name: "Lutheran", x: -45, y: 55 }, { name: "Presbyterian", x: -25, y: 38 }, { name: "Methodist", x: -22, y: 12 }, { name: "Anglican", x: 18, y: 62 }, { name: "Eastern Orthodox", x: 48, y: 48 }, { name: "Catholic", x: 78, y: 68 }, { name: "Oriental Orthodox", x: 58, y: 18 }, { name: "Baptist", x: -42, y: -28 }, { name: "Pentecostal", x: -18, y: -42 }, { name: "Evangelical", x: -62, y: -68 }, { name: "Church of Christ", x: -28, y: -72 }, { name: "Jehovah Witness", x: 38, y: -18 }, { name: "Latter-Day Saint", x: 72, y: -38 }, { name: "Seventh-Day Adventist", x: 42, y: -60 }], xAxis: { left: "Decentralized", right: "Centralized", min: -100, max: 100 }, yAxis: { top: "Institutional", bottom: "Personal", min: -100, max: 100 } },
  "map-argentina": { regions: [{ name: "Buenos Aires", value: 100 }, { name: "Córdoba", value: 78 }, { name: "Santa Fe", value: 74 }, { name: "Mendoza", value: 55 }, { name: "Tucumán", value: 48 }, { name: "Entre Ríos", value: 42 }, { name: "Salta", value: 40 }, { name: "Misiones", value: 38 }, { name: "Chaco", value: 36 }, { name: "Corrientes", value: 35 }, { name: "Santiago del Estero", value: 34 }, { name: "San Juan", value: 30 }, { name: "Jujuy", value: 28 }, { name: "Río Negro", value: 27 }, { name: "Neuquén", value: 25 }, { name: "Formosa", value: 20 }, { name: "Chubut", value: 22 }, { name: "San Luis", value: 19 }, { name: "Catamarca", value: 14 }, { name: "La Rioja", value: 13 }, { name: "La Pampa", value: 13 }, { name: "Santa Cruz", value: 10 }, { name: "Tierra del Fuego", value: 8 }] },
};

export default { title: "Data/Chart" };

export const Overview = {
  render: () => {
    Chart.refresh();
    const root = document.createElement("div");
    root.style.display = "flex";
    root.style.flexDirection = "column";
    root.style.gap = "calc(var(--u) * 6)";
    root.style.padding = "calc(var(--u) * 4)";
    root.style.maxWidth = "1200px";

    const intro = document.createElement("div");
    intro.className = "stack";
    intro.style.gap = "var(--spacing-2)";
    intro.innerHTML = `<p class="detail">Chart</p><p class="caption">Render de gráficos (ECharts) con presets del catálogo y API para canvas/card. Estilos y tipografía monospace aplicados globalmente.</p>`;
    root.append(intro);

    // API table
    const api = document.createElement("div");
    api.innerHTML = `
      <div class="stack" style="gap:var(--spacing-3)">
        <p class="detail">API</p>
        <div style="overflow:auto">
          <table style="width:100%;border-collapse:collapse;font-size:var(--text-xs)">
            <thead>
              <tr>
                <th style="text-align:left;padding:var(--spacing-2);border-block-end:1px solid var(--border)">Miembro</th>
                <th style="text-align:left;padding:var(--spacing-2);border-block-end:1px solid var(--border)">Tipo / firma</th>
                <th style="text-align:left;padding:var(--spacing-2);border-block-end:1px solid var(--border)">Descripción</th>
              </tr>
            </thead>
            <tbody>
              ${apiRow("Chart.mount", "(container, config) => controller|null", "Crea y monta un chart. Config con { preset, data } o { option }.")}
              ${apiRow("Chart.init", "(root?) => controllers[]", "Inicializa hosts <code>[data-chart]</code> con JSON inline o en <code>&lt;script type=application/json class=chart-config&gt;</code>.")}
              ${apiRow("Chart.create", "(config) => HTMLElement", "Crea el chart sin montarlo. Devuelve canvas o card según el config.")}
              ${apiRow("Chart.of", "(element) => controller|undefined", "Busca el controller desde el root, el canvas o un contenedor. <code>get</code> queda como alias deprecado.")}
              ${apiRow("Chart.destroy", "(root?)", "Destruye un chart o todos los que estén dentro de root.")}
              ${apiRow("Chart.validate", "(preset, data) => string|null", "Valida las dataKeys requeridas por el preset.")}
              ${apiRow("Chart.refresh", "() => Tokens", "Relee los tokens CSS y repinta los charts montados.")}
              ${apiRow("Chart.presets", "Record<string,preset>", "Catálogo de presets disponibles (getter).")}
              ${apiRow("Chart.theme", "Tokens", "Tokens activos del tema (getter).")}
              ${apiRow("config", "ChartConfig", "title, description, legend, expand, labels, barWidth, colors, palette, card, controls.")}
              ${apiRow("controller.update", "(patch) => void", "Actualiza data, preset u option sin volver a montar.")}
              ${apiRow("controller.destroy", "() => void", "Destruye la instancia y libera ECharts.")}
              ${apiRow("Chart.expand/collapse", "modal helpers", "Expande o colapsa un chart en el modal. Antes <code>open/close</code>.")}
            </tbody>
          </table>
        </div>
      </div>`;
    root.append(api);

    // Presets grid
    const presetsTitle = document.createElement("p");
    presetsTitle.className = "detail";
    presetsTitle.textContent = "Presets (catálogo)";
    root.append(presetsTitle);

    const grid = document.createElement("div");
    grid.style.display = "grid";
    grid.style.gridTemplateColumns = "repeat(auto-fit, minmax(min(calc(var(--u) * 95), 100%), 1fr))";
    grid.style.gap = "calc(var(--u) * 4)";

    Object.keys(Chart.presets).forEach((id) => {
      const preset = Chart.presets[id];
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
        Chart.mount(host, {
          preset: id,
          data: sample,
          title: preset?.title || id,
          legend: true,
          card: false,
        });
        const inner = host.querySelector(".chart-card-canvas");
        if (inner) inner.style.minHeight = "280px";
      } catch (e) {
        const err = document.createElement("pre");
        err.className = "caption";
        err.style.whiteSpace = "pre-wrap";
        err.textContent = String(e);
        host.append(err);
      }
    });

    root.append(grid);

    // Examples: expand + description
    const examplesTitle = document.createElement("p");
    examplesTitle.className = "detail";
    examplesTitle.style.marginTop = "calc(var(--u) * 2)";
    examplesTitle.textContent = "Ejemplos";
    root.append(examplesTitle);

    const examplesGrid = document.createElement("div");
    examplesGrid.style.display = "grid";
    examplesGrid.style.gridTemplateColumns = "repeat(auto-fit, minmax(min(calc(var(--u) * 95), 100%), 1fr))";
    examplesGrid.style.gap = "calc(var(--u) * 4)";

    const ex1 = document.createElement("div");
    try {
      Chart.mount(ex1, {
        preset: "line",
        data: SAMPLES.line,
        title: "Sessions (expandible)",
        description: "Tendencia semanal con detalle en modal.",
        legend: true,
        expand: true,
      });
    } catch (e) {
      ex1.textContent = String(e);
    }
    examplesGrid.append(ex1);

    const ex2 = document.createElement("div");
    try {
      Chart.mount(ex2, {
        preset: "bar",
        data: SAMPLES.bar,
        title: "Revenue por trimestre",
        description: "Comparativa Q1–Q4.",
        legend: true,
        expand: true,
      });
    } catch (e) {
      ex2.textContent = String(e);
    }
    examplesGrid.append(ex2);

    const ex3 = document.createElement("div");
    try {
      Chart.mount(ex3, {
        preset: "bar",
        data: SAMPLES.bar,
        labels: true,
        title: "Bar con etiquetas",
        description: "labels: true en series bar.",
        legend: true,
        expand: true,
      });
    } catch (e) {
      ex3.textContent = String(e);
    }
    examplesGrid.append(ex3);

    const ex4 = document.createElement("div");
    try {
      Chart.mount(ex4, {
        preset: "pie",
        data: SAMPLES.pie,
        labels: true,
        title: "Pie con etiquetas",
        description: "labels: true muestra etiqueta y porcentaje.",
        legend: true,
        expand: true,
      });
    } catch (e) {
      ex4.textContent = String(e);
    }
    examplesGrid.append(ex4);

    const ex5 = document.createElement("div");
    try {
      const host = document.createElement("div");
      host.dataset.chart = JSON.stringify({
        preset: "bar",
        data: SAMPLES.bar,
        title: "Init declarativo",
        description: "Montado por Chart.init desde data-chart JSON.",
        legend: true,
      });
      ex5.append(host);
      Chart.init(ex5);
    } catch (e) {
      ex5.textContent = String(e);
    }
    examplesGrid.append(ex5);

    root.append(examplesGrid);
    return root;
  },
};
