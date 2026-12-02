import { view } from "../view.js";
import { Icons } from "../../src/components/icon/icons.js";

const icon = (name) => Icons.create(name).outerHTML;

const crumb = (label, { current = false, glyph = "", href = "#" } = {}) => {
  const body = glyph ? `${icon(glyph)}<span>${label}</span>` : label;
  return `<li class="breadcrumb-item">${
    current
      ? `<span class="breadcrumb-current" aria-current="page">${body}</span>`
      : `<a class="breadcrumb-link" href="${href}">${body}</a>`
  }</li>`;
};

const sep = () => `<li class="breadcrumb-separator" aria-hidden="true">/</li>`;

const trail = (items) =>
  `<nav class="breadcrumb" aria-label="Breadcrumb"><ol class="breadcrumb-list">${items
    .map((item, index) => (index === items.length - 1 ? crumb(item.label, item) : crumb(item.label, item) + sep()))
    .join("")}</ol></nav>`;

const cell = (label, markup) =>
  `<div class="stack" style="gap:var(--spacing-2)">` +
  `<span class="caption">${label}</span>${markup}</div>`;

const apiRow = (name, value, description) =>
  `<tr>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border);white-space:nowrap"><code>${name}</code></td>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border)"><code>${value}</code></td>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border);color:var(--muted-foreground)">${description}</td>
  </tr>`;

export default {
  title: "Foundations/Breadcrumb",
};

export const Overview = {
  render: () => {
    const examples = [
      cell("Default", trail([{ label: "Home" }, { label: "Components" }, { label: "Breadcrumb", current: true }])),
      cell("With icons", trail([{ label: "Home", glyph: "checkCircle" }, { label: "Settings", glyph: "search" }, { label: "Profile", current: true }])),
      cell(
        "With ellipsis",
        `<nav class="breadcrumb" aria-label="Breadcrumb"><ol class="breadcrumb-list">` +
          crumb("Home") + sep() +
          `<li class="breadcrumb-item"><span class="breadcrumb-ellipsis" aria-hidden="true">...</span></li>` + sep() +
          crumb("Current page", { current: true }) +
        `</ol></nav>`,
      ),
    ].join("");

    const api = `
      <div class="stack" style="gap:var(--spacing-3)">
        <p class="detail">API</p>
        <p class="caption">Breadcrumb es CSS-only. Usá <code>&lt;nav aria-label="Breadcrumb"&gt;</code> con una lista ordenada.</p>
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
              ${apiRow("Base", "breadcrumb", "Contenedor <code>&lt;nav&gt;</code> del breadcrumb.")}
              ${apiRow("Lista", "breadcrumb-list", "<code>&lt;ol&gt;</code> con items y separadores.")}
              ${apiRow("Item", "breadcrumb-item", "Contenedor <code>&lt;li&gt;</code> de cada crumb.")}
              ${apiRow("Link", "breadcrumb-link", "Link navegable a un nivel anterior.")}
              ${apiRow("Actual", "breadcrumb-current", "Nivel actual; usar con <code>aria-current=\"page\"</code>.")}
              ${apiRow("Separador", "breadcrumb-separator", "Separador visual entre items; marcar <code>aria-hidden=\"true\"</code>.")}
              ${apiRow("Ellipsis", "breadcrumb-ellipsis", "Indicador de niveles colapsados.")}
            </tbody>
          </table>
        </div>
      </div>`;

    return view(
      [
        `<div class="stack" style="gap:var(--spacing-4)">${examples}</div>`,
        api,
      ].join(""),
      "display:flex;flex-direction:column;gap:calc(var(--u) * 4);padding:calc(var(--u) * 4);max-width:calc(var(--u) * 120)",
    );
  },
};
