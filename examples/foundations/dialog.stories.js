import { icon } from "../icons.js";
import { Modal } from "ui-library";
let uid = 0;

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
    const root = document.createElement("div");
    root.style.display = "flex";
    root.style.flexDirection = "column";
    root.style.gap = "calc(var(--u) * 4)";
    root.style.padding = "calc(var(--u) * 4)";

    const modalDialog = ({ label, centered = false, destructive = false, withIcon = false }) => {
      const id = `dialog-modal-${++uid}`;
      const wrap = document.createElement("div");
      wrap.className = "stack";
      wrap.style.gap = "var(--spacing-2)";
      const btn = document.createElement("button");
      btn.className = "btn modal-open";
      btn.type = "button";
      btn.dataset.modalTarget = id;
      btn.textContent = `Open ${label.toLowerCase()}`;
      const d = document.createElement("div");
      d.className = `dialog modal${centered ? " dialog-centered" : ""}${destructive ? " dialog-destructive" : ""}`;
      d.id = id;
      d.setAttribute("role", "dialog");
      d.setAttribute("aria-modal", "true");
      d.setAttribute("aria-labelledby", `${id}-title`);
      d.innerHTML = `
        <div class="dialog-header">${withIcon ? `<span class="dialog-icon">${icon().outerHTML}</span>` : ""}
          <h2 class="dialog-title" id="${id}-title">${destructive ? "Delete project" : "Dialog title"}</h2>
          <p class="dialog-description detail">A short description of the action and its consequences.</p>
        </div>
        <div class="dialog-content">Dialog body content goes here.</div>
        <div class="dialog-footer">
          <button class="btn modal-close" type="button">Cancel</button>
          <button class="btn ${destructive ? "btn-destructive" : "btn-action"} modal-close" type="button">${destructive ? "Delete project" : "Confirm"}</button>
        </div>`;
      wrap.append(Object.assign(document.createElement("span"), { className: "caption", textContent: label }), Object.assign(document.createElement("div"), {}));
      wrap.lastChild.append(btn, d);
      return wrap;
    };

    const examples = document.createElement("div");
    examples.style.display = "flex";
    examples.style.flexWrap = "wrap";
    examples.style.gap = "calc(var(--u) * 4)";
    examples.append(
      modalDialog({ label: "Default" }),
      modalDialog({ label: "Centered", centered: true }),
      modalDialog({ label: "With icon", withIcon: true }),
      modalDialog({ label: "Destructive", destructive: true, withIcon: true }),
    );

    const api = document.createElement("div");
    api.innerHTML = `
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
              ${apiRow("Comportamiento", "Modal", "Dialog consume Modal. <code>.dialog</code> actúa como host; el controller expone <code>open/close/toggle/isOpen</code>.")}
            </tbody>
          </table>
        </div>
      </div>`;

    root.append(examples, api);
    Modal.init(root);
    return root;
  },
};
