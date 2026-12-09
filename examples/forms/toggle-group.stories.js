import { ToggleGroup } from "ui-library";

const apiRow = (type, value, description) =>
  `<tr>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border);white-space:nowrap"><code>${type}</code></td>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border)"><code>${value}</code></td>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border);color:var(--muted-foreground)">${description}</td>
  </tr>`;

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

const group = ({ vertical = false, pressed = 1 } = {}) => {
  const root = document.createElement("div");
  root.className = `toggle-group${vertical ? " toggle-group-vertical" : ""}`;
  root.setAttribute("role", "group");
  root.setAttribute("aria-label", "Alignment");

  ["Left", "Center", "Right"].forEach((label, index) => {
    const item = document.createElement("button");
    item.type = "button";
    item.className = "toggle-group-item";
    item.dataset.value = label.toLowerCase();
    item.setAttribute("aria-pressed", index === pressed ? "true" : "false");
    item.textContent = label;
    root.append(item);
  });

  return root;
};

export default {
  title: "Forms/ToggleGroup",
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
    examples.style.display = "grid";
    examples.style.gridTemplateColumns = "repeat(auto-fit, minmax(min(calc(var(--u) * 60), 100%), 1fr))";
    examples.style.gap = "calc(var(--u) * 4)";
    examples.style.alignItems = "start";

    const single = group({ pressed: 1 });
    const status = document.createElement("p");
    status.className = "caption";
    status.textContent = "Selected: center";
    single.addEventListener("togglegroupchange", (e) => {
      status.textContent = `Selected: ${e.detail.value}`;
    });
    const singleWrap = document.createElement("div");
    singleWrap.className = "stack";
    singleWrap.style.gap = "var(--spacing-2)";
    singleWrap.append(single, status);

    examples.append(
      cell("Single select", singleWrap),
      cell("Vertical", group({ vertical: true, pressed: 0 })),
    );

    const api = document.createElement("div");
    api.innerHTML = `
      <div class="stack" style="gap:var(--spacing-3)">
        <p class="detail">API</p>
        <p class="caption">Selector single-select entre opciones. Botones con <code>aria-pressed</code> dentro de <code>.toggle-group</code>.</p>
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
              ${apiRow("Base", "toggle-group", "Contenedor del grupo.")}
              ${apiRow("Variante", "toggle-group-vertical", "Layout vertical.")}
              ${apiRow("Item", "toggle-group-item[aria-pressed]", "Opción seleccionable.")}
              ${apiRow("JS", "ToggleGroup.init/of/destroy", "Ciclo de vida.")}
              ${apiRow("Controller", "getValue/setValue", "Lee o activa la opción por su <code>data-value</code>; <code>null</code> deselecciona.")}
              ${apiRow("Evento", "togglegroupchange", "Detail: <code>{ value, button }</code>.")}
            </tbody>
          </table>
        </div>
      </div>`;

    root.append(examples, api);
    ToggleGroup.init(root);
    return root;
  },
};
