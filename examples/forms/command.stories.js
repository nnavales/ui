import { Command, Modal } from "ui-library";
import { hydrateIcons } from "../icons.js";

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

const commandBody = ({ grouped = false, disabled = false, empty = false } = {}) => {
  const item = (value, label, shortcut, isDisabled = false) => `
    <div class="command-item" data-value="${value}"${isDisabled ? ' aria-disabled="true"' : ""}>
      <span class="command-item-icon" data-icon="demo"></span>
      <span>${label}</span>
      ${shortcut ? `<span class="command-shortcut"><span class="kbd">${shortcut}</span></span>` : ""}
    </div>`;

  const body = empty
    ? '<div class="command-empty">No matching commands.</div>'
    : grouped
      ? `<div class="command-group">
          <div class="command-label">File</div>
          ${item("new-file", "New file", "⌘N")}
          ${item("open-file", "Open file", "⌘O", disabled)}
        </div>
        <div class="command-group">
          <div class="command-label">View</div>
          ${item("toggle-sidebar", "Toggle sidebar", "⌘B")}
        </div>`
      : `${item("new-file", "New file", "⌘N")}
        ${item("open-file", "Open file", "⌘O", disabled)}
        ${item("toggle-sidebar", "Toggle sidebar", "⌘B")}`;

  return `
    <input class="command-input" type="text" placeholder="Type a command..." aria-label="Command">
    ${body}`;
};

let uid = 0;
const commandModal = ({ title, grouped = false, disabled = false, empty = false } = {}) => {
  const host = document.createElement("div");
  host.style.display = "flex";
  host.style.flexDirection = "column";
  host.style.gap = "var(--spacing-2)";
  host.style.alignItems = "start";

  const id = `command-modal-${++uid}`;
  const trigger = document.createElement("button");
  trigger.className = "btn modal-open";
  trigger.type = "button";
  trigger.dataset.modalTarget = id;
  trigger.textContent = title;

  const dialog = document.createElement("div");
  dialog.className = "dialog command-dialog";
  dialog.id = id;
  dialog.setAttribute("role", "dialog");
  dialog.setAttribute("aria-modal", "true");
  dialog.setAttribute("aria-label", title);
  dialog.innerHTML = `<div class="command">${commandBody({ grouped, disabled, empty })}</div>`;

  host.append(trigger, dialog);
  return host;
};

export default {
  title: "Forms/Command",
};

export const Overview = {
  render: () => {
    const root = document.createElement("div");
    root.style.display = "flex";
    root.style.flexDirection = "column";
    root.style.gap = "calc(var(--u) * 4)";
    root.style.padding = "calc(var(--u) * 4)";
    root.style.maxWidth = "calc(var(--u) * 180)";

    const examples = document.createElement("div");
    examples.style.display = "flex";
    examples.style.flexWrap = "wrap";
    examples.style.gap = "calc(var(--u) * 4)";
    examples.style.alignItems = "start";

    examples.append(
      commandModal({ title: "Default" }),
      commandModal({ title: "Grouped", grouped: true }),
      commandModal({ title: "Disabled item", disabled: true }),
      commandModal({ title: "Empty", empty: true }),
    );

    const api = document.createElement("div");
    api.innerHTML = `
      <div class="stack" style="gap:var(--spacing-3)">
        <p class="detail">API</p>
        <p class="caption">Paleta de comandos. Puede usarse inline o como command dialog dentro de un modal.</p>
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
              ${apiRow("Base", "command + command-input", "Mínimo. JS crea search/list/icono si faltan.")}
              ${apiRow("Items", "command-item[data-value]", "Acciones seleccionables.")}
              ${apiRow("Grupos", "command-group / command-label", "Agrupación opcional.")}
              ${apiRow("Estado", "command-empty / aria-disabled", "Sin resultados o item deshabilitado.")}
              ${apiRow("Runtime", "data-highlighted", "Highlight controlado por JS.")}
              ${apiRow("Inline", ".command", "Uso directo en página/panel.")}
              ${apiRow("Dialog", "dialog.command-dialog (host de Modal)", "Patrón command palette en modal; cierra y resetea al cerrarse.")}
              ${apiRow("JS", "Command.init/of/destroy", "Ciclo de vida.")}
              ${apiRow("Controller", "open/close/toggle/isOpen", "Control de visibilidad cuando se usa como palette.")}
              ${apiRow("Evento", "commandaction", "Detail: <code>{ value }</code>.")}
            </tbody>
          </table>
        </div>
      </div>`;

    root.append(examples, api);
    hydrateIcons(root);
    Command.init(root);
    Modal.init(root);
    return root;
  },
};
