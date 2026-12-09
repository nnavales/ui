import { Popover } from "ui-library";
import { icon } from "../icons.js";

const cell = (label, markup) =>
  `<div class="stack" style="gap:var(--spacing-2);padding:calc(var(--u) * 6);border:1px solid var(--border);border-radius:var(--radius);min-width:calc(var(--u) * 55)">` +
  `<span class="caption">${label}</span>${markup}</div>`;

const tooltip = ({ text = "Helpful context for this control", iconBtn = false } = {}) =>
  iconBtn
    ? `<span class="tooltip"><button class="btn btn-icon" aria-label="Information">${icon().outerHTML}</button><span class="tooltip-content" role="tooltip">${text}</span></span>`
    : `<span class="tooltip"><button class="btn">Hover me</button><span class="tooltip-content" role="tooltip">${text}</span></span>`;

const apiRow = (name, value, description) =>
  `<tr>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border);white-space:nowrap"><code>${name}</code></td>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border)"><code>${value}</code></td>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border);color:var(--muted-foreground)">${description}</td>
  </tr>`;

export default {
  title: "Foundations/Tooltip",
};

export const Overview = {
  render: () => {
    const root = document.createElement("div");
    root.style.display = "flex";
    root.style.flexDirection = "column";
    root.style.gap = "calc(var(--u) * 4)";
    root.style.padding = "calc(var(--u) * 4)";

    root.innerHTML = `
      <div class="stack" style="gap:var(--spacing-4)">
        <div style="display:flex;flex-wrap:wrap;gap:calc(var(--u) * 4)">
          ${cell("Default", tooltip())}
          ${cell("On icon", tooltip({ text: "More information", iconBtn: true }))}
        </div>
      </div>
      <div class="stack" style="gap:var(--spacing-3)">
        <p class="detail">API</p>
        <p class="caption">Tooltip es hover/focus-driven. El JS compartido es <code>Popover</code>; <code>data-open</code> y <code>data-placement</code> son runtime-owned.</p>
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
              ${apiRow("Base", "tooltip", "Contenedor raíz.")}
              ${apiRow("Contenido", "tooltip-content", "Texto del tooltip; usar <code>role=\"tooltip\"</code>.")}
              ${apiRow("Estado", "data-open / data-placement", "Runtime-owned.")}
              ${apiRow("A11y", "aria-describedby", "JS lo cablea entre trigger y contenido.")}
              ${apiRow("JS API", "Popover.init/of/destroy", "Ciclo de vida compartido con popover/hover-card. Controller: <code>open/close/toggle/isOpen</code>.")}
            </tbody>
          </table>
        </div>
      </div>`;

    Popover.init(root);
    return root;
  },
};
