import { Modal } from "ui-library";

let uid = 0;

const modalBlock = (label = "Open modal") => {
  const id = `modal-story-${++uid}`;
  return `
    <button class="btn modal-open" type="button" data-modal-target="${id}">${label}</button>
    <div class="modal" id="${id}" role="dialog" aria-modal="true" aria-label="Example modal">
      <div style="padding:var(--spacing-4);background:var(--surface);border-radius:var(--radius);box-shadow:var(--edge),var(--shadow);width:min(calc(var(--u) * 100), calc(100vw - var(--spacing-8)));margin:auto;position:fixed;inset:0;height:max-content;max-block-size:calc(var(--u) * 120);overflow:auto;z-index:var(--z-dialog)">
        <div class="stack" style="gap:var(--spacing-3)">
          <p class="detail">Modal content</p>
          <p class="body">Modal es la primitiva: overlay, foco, Escape, stack y scroll lock. El contenido es tuyo.</p>
          <div class="cluster">
            <button class="btn modal-close" type="button">Close</button>
          </div>
        </div>
      </div>
    </div>`;
};

const apiRow = (type, value, description) =>
  `<tr>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border);white-space:nowrap"><code>${type}</code></td>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border)"><code>${value}</code></td>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border);color:var(--muted-foreground)">${description}</td>
  </tr>`;

export default {
  title: "Forms/Modal",
};

export const Overview = {
  render: () => {
    const root = document.createElement("div");
    root.style.display = "flex";
    root.style.flexDirection = "column";
    root.style.gap = "calc(var(--u) * 4)";
    root.style.padding = "calc(var(--u) * 4)";
    root.style.maxWidth = "calc(var(--u) * 120)";

    root.innerHTML = `
      <div class="stack" style="gap:var(--spacing-3)">
        <p class="detail">Ejemplos</p>
        <div class="cluster">
          ${modalBlock("Open modal")}
        </div>
      </div>
      <div class="stack" style="gap:var(--spacing-3)">
        <p class="detail">API</p>
        <p class="caption">Primitiva JS para overlays: overlay, foco, Escape, stack y scroll lock.</p>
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
              ${apiRow("Base", "modal", "Host del modal. JS gestiona apertura, foco, Escape y stack.")}
              ${apiRow("Trigger", "modal-open", "Botón que abre; apunta con <code>data-modal-target</code>.")}
              ${apiRow("Close", "modal-close", "Botón dentro del modal que lo cierra.")}
              ${apiRow("Estado", "data-open / hidden", "Runtime-owned. <code>hidden</code> al init, <code>data-open</code> mientras está abierto.")}
              ${apiRow("Evento", "modalchange", "Detalle: <code>{ open: boolean }</code>.")}
              ${apiRow("JS API", "Modal.init/of/destroy", "Ciclo de vida. <code>init</code> bindea triggers/close.")}
              ${apiRow("JS API", "Modal.create/mount", "Crea desde <code>{ id, label, className, content }</code>.")}
              ${apiRow("Controller", "open/close/toggle/isOpen", "Control del host.")}
              ${apiRow("JS API", "Modal.open/close", "Control estático por host.")}
            </tbody>
          </table>
        </div>
      </div>`;

    Modal.init(root);
    return root;
  },
};
