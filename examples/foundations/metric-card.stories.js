import { MetricCard } from "ui-library";
import { icon as svgIcon } from "../icons.js";

const cell = (title, node) => {
  const wrap = document.createElement("div");
  wrap.className = "stack";
  wrap.style.gap = "var(--spacing-2)";
  const label = document.createElement("span");
  label.className = "caption";
  label.textContent = title;
  wrap.append(label, node);
  return wrap;
};

const apiRow = (type, value, description) =>
  `<tr>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border);white-space:nowrap"><code>${type}</code></td>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border)"><code>${value}</code></td>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border);color:var(--muted-foreground)">${description}</td>
  </tr>`;

const icon = () => svgIcon("demo").outerHTML;

const metric = ({
  accent = "",
  clickable = false,
  inverse = false,
  trend = "",
  empty = false,
  error = false,
  title = "Total revenue",
  value = "$24,580",
  change = "+12.4%",
  context = "vs last month",
  footer = "Updated 2 minutes ago",
  actions = false,
} = {}) => {
  const root = document.createElement("div");
  root.className = ["metric-card", accent && "metric-card-accent", inverse && "metric-card-inverse"]
    .filter(Boolean)
    .join(" ");
  if (accent) root.style.setProperty("--metric-card-accent", accent);
  if (clickable) root.dataset.action = "open";

  root.innerHTML =
    `<div class="metric-card-header">${icon()}` +
    `<span class="metric-card-title">${title}</span>` +
    (actions ? `<span class="metric-card-actions"><button class="btn btn-icon" type="button" data-action="info" aria-label="Info">${icon()}</button></span>` : "") +
    `</div>` +
    `<div class="metric-card-value">${empty ? "—" : value}</div>` +
    (error
      ? `<p class="metric-card-error">Could not load data</p>`
      : trend
      ? `<div class="metric-card-change metric-card-trend-${trend}"><span>${change}</span><span>${context}</span></div>`
      : "") +
    (footer ? `<div class="metric-card-footer">${footer}</div>` : "");

  return root;
};

export default {
  title: "Foundations/MetricCard",
};

export const Overview = {
  render: () => {
    const root = document.createElement("div");
    root.style.display = "flex";
    root.style.flexDirection = "column";
    root.style.gap = "calc(var(--u) * 4)";
    root.style.padding = "calc(var(--u) * 4)";
    root.style.maxWidth = "calc(var(--u) * 120)";

    const examples = document.createElement("div");
    examples.style.display = "grid";
    examples.style.gridTemplateColumns = "repeat(auto-fit, minmax(min(calc(var(--u) * 65), 100%), 1fr))";
    examples.style.gap = "calc(var(--u) * 4)";
    examples.style.alignItems = "start";

    const clickable = metric({ clickable: true, actions: true, title: "Open details" });
    const status = document.createElement("p");
    status.className = "caption";
    status.textContent = "Action: none";
    clickable.addEventListener("metriccardaction", (e) => {
      status.textContent = `Action: ${e.detail.source}${e.detail.action ? ` (${e.detail.action})` : ""}`;
    });
    const clickableWrap = document.createElement("div");
    clickableWrap.className = "stack";
    clickableWrap.style.gap = "var(--spacing-2)";
    clickableWrap.append(clickable, status);

    examples.append(
      cell("Default", metric({})),
      cell("Accent", metric({ accent: "var(--accent-green)", title: "Healthy", trend: "up", change: "+8%" })),
      cell("Error", metric({ error: true, title: "Unavailable" })),
      cell("Empty", metric({ empty: true, title: "No data", footer: "" })),
      cell("Clickable", clickableWrap),
    );

    const api = document.createElement("div");
    api.innerHTML = `
      <div class="stack" style="gap:var(--spacing-3)">
        <p class="detail">API</p>
        <p class="caption">Superficie CSS con JS opcional. Estructura: header (icono svg + title + actions opcionales), value, change/error opcional, footer opcional.</p>
        <div style="overflow:auto">
          <table style="width:100%;border-collapse:collapse;font-size:var(--text-xs)">
            <thead>
              <tr>
                <th style="text-align:left;padding:var(--spacing-2);border-block-end:1px solid var(--border)">Tipo</th>
                <th style="text-align:left;padding:var(--spacing-2);border-block-end:1px solid var(--border)">Valor</th>
                <th style="text-align:left;padding:var(--spacing-2);border-block-end:1px solid var(--border)">Uso</th>
              </tr>
            </thead>
            <tbody>
              ${apiRow("Base", "metric-card", "Contenedor de la métrica.")}
              ${apiRow("Hijos", "metric-card-header/title/actions/value/change/footer/error", "Estructura interna; icono/svg directo en header.")}
              ${apiRow("Acento", "metric-card-accent + --metric-card-accent", "Barra de acento; acepta cualquier color/variable.")}
              ${apiRow("Clickable", "data-action", "En la card habilita click/teclado; en un hijo, acción interna.")}
              ${apiRow("JS", "MetricCard.init/of/destroy", "Ciclo de vida.")}
              ${apiRow("Evento", "metriccardaction", "Detail: <code>{ source, action, button, card }</code>.")}
            </tbody>
          </table>
        </div>
      </div>`;

    root.append(examples, api);
    MetricCard.init(root);
    return root;
  },
};
