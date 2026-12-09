import { Popover } from "ui-library";

const popover = ({ side = "bottom", label = "Open popover", open = false } = {}) => {
  const root = document.createElement("div");
  root.className = "popover";
  root.dataset.side = side;
  if (open) root.dataset.storyOpen = "";
  root.innerHTML = `
    <button class="btn" type="button">${label}</button>
    <div>Popover content.</div>`;
  return root;
};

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

export default {
  title: "Forms/Popover",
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
    examples.className = "stack";
    examples.style.gap = "var(--spacing-4)";

    examples.append(cell("Default", popover({})));
    examples.append(cell("Open", popover({ open: true })));

    const sides = document.createElement("div");
    sides.className = "cluster";
    sides.style.gap = "calc(var(--u) * 6)";
    sides.style.paddingBlock = "calc(var(--u) * 16)";
    ["top", "bottom", "left", "right"].forEach((side) => {
      sides.append(popover({ side, label: side, open: true }));
    });
    examples.append(cell("Sides", sides));

    const api = document.createElement("div");
    api.innerHTML = `
      <div class="stack" style="gap:var(--spacing-3)">
        <p class="detail">API</p>
        <p class="caption">Popover es un contenedor flotante click-driven. <code>data-open</code> y <code>data-placement</code> son runtime-owned.</p>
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
              ${apiRow("Base", "popover", "Contenedor raíz.")}
              ${apiRow("Trigger", "popover-trigger (opcional)", "Trigger de apertura. Si no está, JS usa el primer botón/link/focusable dentro de <code>.popover</code>.")}
              ${apiRow("Contenido", "hijos de .popover", "Cualquier contenido; JS crea el panel flotante si falta.")}
              ${apiRow("Input", "data-side", "Preferencia: <code>top|bottom|left|right</code>.")}
              ${apiRow("Input", "data-align", "Alineación: <code>start|center|end</code>.")}
              ${apiRow("Estado", "data-open / data-placement", "Runtime-owned.")}
              ${apiRow("Evento", "popoverchange", "Detalle: <code>{ open: boolean }</code>.")}
              ${apiRow("JS", "Popover.init/of/destroy", "Ciclo de vida.")}
              ${apiRow("JS", "Popover.create/mount", "Crea o monta un popover desde opciones.")}
              ${apiRow("Controller", "open/close/toggle/isOpen", "Control programático.")}
            </tbody>
          </table>
        </div>
      </div>`;

    root.append(examples, api);

    Popover.init(root);
    root.querySelectorAll("[data-story-open]").forEach((el) => {
      el.removeAttribute("data-story-open");
      Popover.of(el)?.open();
    });

    return root;
  },
};
