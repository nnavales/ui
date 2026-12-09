import { Popover } from "ui-library";

const cell = (label, markup) =>
  `<div class="stack" style="gap:var(--spacing-2);padding:calc(var(--u) * 8);border:1px solid var(--border);border-radius:var(--radius);min-width:min(calc(var(--u) * 65),100%)">` +
  `<span class="caption">${label}</span>${markup}</div>`;

const hoverCard = ({ rich = false } = {}) =>
  `<span class="hover-card"><button class="btn">${rich ? "Rich card" : "Hover card"}</button>` +
  `<span class="hover-card-content">` +
  (rich
    ? `<span class="stack" style="gap:var(--spacing-1)"><strong>Jamie Doe</strong><span class="caption">Product designer · joined 2024</span></span>` +
      `<span class="caption">Worked on the design system and component library.</span>`
    : `<strong>Card title</strong><span class="caption">A short description shown on hover.</span>`) +
  `</span></span>`;

const apiRow = (name, value, description) =>
  `<tr>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border);white-space:nowrap"><code>${name}</code></td>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border)"><code>${value}</code></td>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border);color:var(--muted-foreground)">${description}</td>
  </tr>`;

export default {
  title: "Foundations/HoverCard",
};

export const Overview = {
  render: () => {
    const root = document.createElement("div");
    root.style.display = "flex";
    root.style.flexDirection = "column";
    root.style.gap = "calc(var(--u) * 4)";
    root.style.padding = "calc(var(--u) * 4)";

    root.innerHTML = `
      <div style="display:flex;flex-wrap:wrap;gap:calc(var(--u) * 4)">
        ${cell("Default", hoverCard())}
        ${cell("Rich content", hoverCard({ rich: true }))}
      </div>
      <div class="stack" style="gap:var(--spacing-3)">
        <p class="detail">API</p>
        <p class="caption">Hover card es hover/focus-driven. El JS compartido es <code>Popover</code>; <code>data-open</code> y <code>data-placement</code> son runtime-owned.</p>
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
              ${apiRow("Base", "hover-card", "Contenedor raíz.")}
              ${apiRow("Contenido", "hover-card-content", "Panel flotante mostrado en hover/focus.")}
              ${apiRow("Estado", "data-open / data-placement", "Runtime-owned.")}
              ${apiRow("A11y", "aria-describedby", "JS lo cablea entre trigger y contenido.")}
              ${apiRow("JS API", "Popover.init/of/destroy", "Ciclo de vida compartido con popover/tooltip.")}
              ${apiRow("JS API", "Popover.create/mount", "Crea desde <code>{ trigger, content, variant, label, className }</code>.")}
              ${apiRow("Controller", "open/close/toggle/isOpen", "Control del overlay.")}
            </tbody>
          </table>
        </div>
      </div>`;

    Popover.init(root);
    return root;
  },
};
