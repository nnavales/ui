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

const radio = ({ checked = false, disabled = false, label = "Option", name = "radio-story" } = {}) => {
  const wrap = document.createElement("label");
  wrap.className = "label";
  const input = document.createElement("input");
  input.className = "radio";
  input.type = "radio";
  input.name = name;
  input.checked = checked;
  input.disabled = disabled;
  wrap.append(input, document.createTextNode(label));
  return wrap;
};

export default {
  title: "Foundations/Radio",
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
    examples.style.gridTemplateColumns = "repeat(auto-fit, minmax(calc(var(--u) * 40), 1fr))";
    examples.style.gap = "calc(var(--u) * 4)";
    examples.style.alignItems = "start";

    const group = document.createElement("div");
    group.className = "stack";
    group.style.gap = "var(--spacing-2)";
    group.append(
      radio({ label: "Option A", name: "group-demo", checked: true }),
      radio({ label: "Option B", name: "group-demo" }),
      radio({ label: "Option C", name: "group-demo" }),
    );

    examples.append(
      cell("Default", radio({ label: "Default", name: "r-default" })),
      cell("Checked", radio({ label: "Checked", name: "r-checked", checked: true })),
      cell("Disabled", radio({ label: "Disabled", name: "r-disabled", disabled: true })),
      cell("Group", group),
    );

    const api = document.createElement("div");
    api.innerHTML = `
      <div class="stack" style="gap:var(--spacing-3)">
        <p class="detail">API</p>
        <p class="caption">Radio es un input nativo con <code>appearance: none</code>. CSS-only.</p>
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
              ${apiRow("Base", "radio", "Input radio estilado.")}
              ${apiRow("Estado", "checked", "Estado marcado nativo.")}
              ${apiRow("Estado", "disabled", "Deshabilitado.")}
              ${apiRow("Grupo", "name", "Agrupa radios mutuamente excluyentes.")}
            </tbody>
          </table>
        </div>
      </div>`;

    root.append(examples, api);
    return root;
  },
};
