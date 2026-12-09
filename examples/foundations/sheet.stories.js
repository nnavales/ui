import { Modal, Sheet } from "ui-library";

let uid = 0;

const apiRow = (type, value, description) =>
  `<tr>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border);white-space:nowrap"><code>${type}</code></td>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border)"><code>${value}</code></td>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border);color:var(--muted-foreground)">${description}</td>
  </tr>`;

const modalSheet = ({ label, side = "right", floating = false, withFooter = false }) => {
  const id = `sheet-modal-${++uid}`;
  const wrap = document.createElement("div");
  wrap.className = "stack";
  wrap.style.gap = "var(--spacing-2)";
  const btn = document.createElement("button");
  btn.className = "btn modal-open";
  btn.type = "button";
  btn.dataset.modalTarget = id;
  btn.textContent = `Open ${label.toLowerCase()}`;

  const sheet = document.createElement("aside");
  sheet.className = `sheet sheet-${side} modal${floating ? " sheet-floating" : ""}`;
  sheet.id = id;
  sheet.setAttribute("role", "dialog");
  sheet.setAttribute("aria-modal", "true");
  sheet.setAttribute("aria-labelledby", `${id}-title`);
  sheet.innerHTML = `
    <div class="sheet-header">
      <h2 class="sheet-title" id="${id}-title">Sheet title</h2>
      <p class="sheet-description detail">A short description of this panel.</p>
    </div>
    <div class="sheet-content">Panel content goes here. The sheet is a fixed, scrollable surface.</div>
    ${withFooter ? `<div class="sheet-footer"><button class="btn modal-close" type="button">Cancel</button><button class="btn btn-action modal-close" type="button">Save</button></div>` : ""}`;

  wrap.append(Object.assign(document.createElement("span"), { className: "caption", textContent: label }), Object.assign(document.createElement("div"), {}));
  wrap.lastChild.append(btn, sheet);
  return wrap;
};

export default {
  title: "Foundations/Sheet",
};

export const Overview = {
  render: () => {
    const root = document.createElement("div");
    root.style.display = "flex";
    root.style.flexDirection = "column";
    root.style.gap = "calc(var(--u) * 4)";
    root.style.padding = "calc(var(--u) * 4)";

    const examples = document.createElement("div");
    examples.style.display = "flex";
    examples.style.flexWrap = "wrap";
    examples.style.gap = "calc(var(--u) * 4)";
    examples.append(
      modalSheet({ label: "Right" }),
      modalSheet({ label: "Left", side: "left" }),
      modalSheet({ label: "Top", side: "top" }),
      modalSheet({ label: "Bottom", side: "bottom" }),
      modalSheet({ label: "Floating", floating: true, withFooter: true }),
    );

    const api = document.createElement("div");
    api.innerHTML = `
      <div class="stack" style="gap:var(--spacing-3)">
        <p class="detail">API</p>
        <p class="caption">Sheet es una superficie lateral/fija. Para comportamiento modal, usá <code>Modal</code> con <code>.sheet.modal</code>.</p>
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
              ${apiRow("Base", "sheet", "Contenedor.")}
              ${apiRow("Posición", "sheet-right / sheet-left / sheet-top / sheet-bottom", "Lado del panel.")}
              ${apiRow("Variante", "sheet-floating", "Offset y radio flotante.")}
              ${apiRow("Hijos", "sheet-header/title/description/content/footer", "Estructura interna.")}
              ${apiRow("Close", "sheet-close (auto)", "Botón X fijo inyectado por <code>Sheet.init</code>.")}
              ${apiRow("JS", "Sheet.init/of/destroy", "Inyecta close y ciclo de vida.")}
              ${apiRow("Comportamiento", "Modal", "Usá <code>.sheet.modal</code>. El controller de Sheet expone <code>open/close/toggle/isOpen</code>.")}
            </tbody>
          </table>
        </div>
      </div>`;

    root.append(examples, api);
    Sheet.init(root);
    Modal.init(root);
    return root;
  },
};
