import { view } from "../view.js";
import { Icons } from "../../src/components/icon/icons.js";

const icon = (name) => Icons.create(name).outerHTML;
let uid = 0;

const frame = (markup, height = 300) =>
  `<div style="position:relative;transform:translateZ(0);width:100%;height:${height}px;overflow:hidden;border:1px solid var(--border);border-radius:var(--radius);background:var(--bg)">${markup}</div>`;

const cell = (label, markup) =>
  `<div class="stack" style="width:min(100%, calc(var(--u) * 115));gap:var(--spacing-2)"><span class="caption">${label}</span>${frame(markup)}</div>`;

const dialog = ({ centered = false, destructive = false, withIcon = false } = {}) => {
  const id = `dialog-title-${++uid}`;
  return `<div class="dialog${centered ? " dialog-centered" : ""}${destructive ? " dialog-destructive" : ""}" role="dialog" aria-modal="true" aria-labelledby="${id}">` +
    `<div class="dialog-header">${withIcon ? `<span class="dialog-icon">${icon(destructive ? "alertTriangle" : "infoCircle")}</span>` : ""}` +
    `<h2 class="dialog-title" id="${id}">${destructive ? "Delete project" : "Dialog title"}</h2><p class="dialog-description">A short description of the action and its consequences.</p></div>` +
    `<div class="dialog-content">Dialog body content goes here.</div>` +
    `<div class="dialog-footer"><button class="btn btn-ghost">Cancel</button><button class="btn${destructive ? " btn-destructive" : " btn-action"}">${destructive ? "Delete project" : "Confirm"}</button></div>` +
    `</div>`;
};

const apiRow = (name, value, description) =>
  `<tr>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border);white-space:nowrap"><code>${name}</code></td>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border)"><code>${value}</code></td>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border);color:var(--muted-foreground)">${description}</td>
  </tr>`;

export default {
  title: "Foundations/Dialog",
};

export const Overview = {
  render: () => {
    const examples = [
      cell("Default", dialog({})),
      cell("Centered", dialog({ centered: true })),
      cell("With icon", dialog({ withIcon: true })),
      cell("Destructive", dialog({ destructive: true, withIcon: true })),
    ].join("");

    const api = `
      <div class="stack" style="gap:var(--spacing-3)">
        <p class="detail">API</p>
        <p class="caption">Dialog es un componente de superficie. Para comportamiento modal (overlay, foco, Escape, stack), usá <code>Modal</code> con <code>.dialog</code> como host (no hace falta <code>.modal</code>).</p>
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
              ${apiRow("Base", "dialog", "Contenedor del diálogo; usar con <code>role=\"dialog\" aria-modal=\"true\" aria-labelledby</code>.")}
              ${apiRow("Estructura", "dialog-header / dialog-content / dialog-footer", "Zonas de título/descripción, cuerpo y acciones.")}
              ${apiRow("Texto", "dialog-title / dialog-description", "Título y descripción.")}
              ${apiRow("Ícono", "dialog-icon", "Ícono opcional en el header.")}
              ${apiRow("Layout", "dialog-centered", "Centra header, contenido y acciones.")}
              ${apiRow("Variante", "dialog-destructive", "Tono destructivo para el ícono/acción.")}
              ${apiRow("Comportamiento", "Modal", "Dialog consume Modal. Usá <code>Modal.init/open/close</code>; <code>.dialog</code> actúa como host.")}
            </tbody>
          </table>
        </div>
      </div>`;

    return view(
      [examples, api].join(""),
      "display:flex;flex-direction:column;gap:calc(var(--u) * 4);padding:calc(var(--u) * 4)",
    );
  },
};
