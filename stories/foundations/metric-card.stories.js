import { Icons, MetricCard } from "ui-library";
// Foundations/MetricCard — CSS-only surface plus MetricCard.init(root) for
// clickable cards (role, tabindex, aria-label and keyboard activation).

const view = (html, style = "") => {
  const root = document.createElement("div");
  if (style) root.setAttribute("style", style);
  root.innerHTML = html.trim();
  MetricCard.init(root);
  return root;
};

const icon = (name) => Icons.create(name).outerHTML;

const cell = (label, markup) =>
  `<div style="display:flex;flex-direction:column;gap:8px;padding:12px;border:1px solid var(--border);border-radius:var(--radius)">` +
  `<span style="font-size:11px;color:var(--muted-foreground)">${label}</span>${markup}</div>`;

const metric = ({
  accent = "",
  clickable = false,
  size = "",
  inverse = false,
  accentBar = false,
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
  const attrs = [
    accent && `data-accent="${accent}"`,
    clickable && "data-clickable",
    size && `data-size="${size}"`,
    inverse && "data-inverse",
    accentBar && "data-accent-bar",
  ]
    .filter(Boolean)
    .join(" ");
  return `<div class="metric-card"${attrs ? " " + attrs : ""}>` +
    `<div class="metric-card-header"><span class="metric-card-icon">${icon("checkCircle")}</span>` +
    `<span class="metric-card-title">${title}</span>` +
    (actions ? `<span class="metric-card-actions"><button class="btn btn-sm btn-icon" data-action="info" aria-label="Info">${icon("infoCircle")}</button></span>` : "") +
    `</div>` +
    `<div class="metric-card-value"${empty ? " data-empty" : ""}>${empty ? "—" : value}</div>` +
    (error
      ? `<p class="metric-card-error">Could not load data</p>`
      : trend
        ? `<div class="metric-card-change" data-trend="${trend}"><span>${change}</span><span>${context}</span></div>`
        : "") +
    (footer ? `<div class="metric-card-footer">${footer}</div>` : "") +
    `</div>`;
};

export default {
  title: "Foundations/MetricCard",
  parameters: { layout: "centered" },
};

export const Default = { render: () => view(metric({}), "width:300px") };

export const Accents = {
  render: () =>
    view(
      [
        metric({ accent: "green", title: "Healthy", trend: "up", change: "+8%" }),
        metric({ accent: "red", title: "Failures", trend: "down", change: "+3%" }),
        metric({ accent: "yellow", title: "Pending", trend: "up", change: "+1%" }),
      ].join(""),
      "display:flex;flex-wrap:wrap;gap:12px",
    ),
};

export const Clickable = {
  render: () => view(metric({ clickable: true, actions: true, title: "Open details" }), "width:300px"),
};

export const Small = { render: () => view(metric({ size: "small" }), "width:220px") };

export const Trends = {
  render: () =>
    view(
      [
        metric({ trend: "up", change: "+12.4%" }),
        metric({ trend: "down", change: "-4.1%" }),
        metric({ trend: "up", inverse: true, change: "+12.4%" }),
      ].join(""),
      "display:flex;flex-wrap:wrap;gap:12px",
    ),
};

export const ErrorAndEmpty = {
  render: () =>
    view([metric({ error: true, title: "Unavailable" }), metric({ empty: true, title: "No data" })].join(""), "display:flex;flex-wrap:wrap;gap:12px"),
};

export const Gallery = {
  render: () => {
    const variants = [
      { label: "Default", opts: {} },
      { label: "Green", opts: { accent: "green", trend: "up" } },
      { label: "Red", opts: { accent: "red", trend: "down" } },
      { label: "Yellow", opts: { accent: "yellow" } },
      { label: "Clickable", opts: { clickable: true } },
      { label: "Small", opts: { size: "small" } },
      { label: "Accent bar", opts: { accentBar: true, accent: "green" } },
      { label: "Inverse trend", opts: { inverse: true, trend: "up" } },
      { label: "Error", opts: { error: true } },
      { label: "Empty", opts: { empty: true } },
      { label: "With actions", opts: { actions: true } },
    ];
    return view(
      `<div style="display:flex;flex-wrap:wrap;gap:16px">${variants
        .map((variant) => cell(variant.label, metric(variant.opts)))
        .join("")}</div>`,
      "padding:16px",
    );
  },
  parameters: { layout: "fullscreen" },
};
