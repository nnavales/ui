import { Tabs } from "ui-library";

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

const labels = ["Overview", "Activity", "Settings"];

const tabs = ({ variant = "", active = 0, disabled = -1 } = {}) => {
  const root = document.createElement("div");
  root.className = `tabs ${variant}`.trim();
  root.innerHTML = `
    <div class="tabs-list" aria-label="Account sections">
      ${labels.map((label, index) => `
        <button class="tabs-trigger" type="button" data-value="tab-${index}"${index === active ? ' aria-selected="true"' : ""}${index === disabled ? " disabled" : ""}>${label}</button>`).join("")}
    </div>
    ${labels.map((label, index) => `
      <div class="tabs-content" data-value="tab-${index}"><p>${label} panel content.</p></div>`).join("")}`;
  return root;
};

export default {
  title: "Forms/Tabs",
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
    examples.style.display = "grid";
    examples.style.gridTemplateColumns = "repeat(auto-fit, minmax(min(calc(var(--u) * 70), 100%), 1fr))";
    examples.style.gap = "calc(var(--u) * 4)";
    examples.style.alignItems = "start";

    examples.append(
      cell("Default", tabs()),
      cell("Line", tabs({ variant: "tabs-line" })),
      cell("Line full", tabs({ variant: "tabs-line tabs-line-full" })),
      cell("Disabled tab", tabs({ disabled: 2 })),
    );

    const api = document.createElement("div");
    api.innerHTML = `
      <div class="stack" style="gap:var(--spacing-3)">
        <p class="detail">API</p>
        <p class="caption">Tabs con triggers y panels vinculados por <code>data-value</code>.</p>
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
              ${apiRow("Base", "tabs / tabs-list / tabs-trigger / tabs-content", "Estructura.")}
              ${apiRow("Vínculo", "data-value", "Conecta trigger con panel.")}
              ${apiRow("Estado inicial", "aria-selected=\"true\"", "Tab activa al inicializar.")}
              ${apiRow("Variantes", "tabs-line, tabs-line-full", "Layout/estilo.")}
              ${apiRow("JS", "Tabs.init/of/destroy", "Ciclo de vida. <code>of</code> busca ancestros.")}
              ${apiRow("JS", "Tabs.create/mount", "Crea desde <code>{ items, value, label, className }</code>.")}
              ${apiRow("Controller", "getValue() / setValue(value)", "Lee/activa un tab.")}
              ${apiRow("Evento", "tabschange", "Detail: { value }.")}
            </tbody>
          </table>
        </div>
      </div>`;

    root.append(examples, api);
    Tabs.init(root);
    return root;
  },
};
