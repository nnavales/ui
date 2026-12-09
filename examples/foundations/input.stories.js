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

const input = ({ attrs = "", placeholder = "Enter value", type = "text" } = {}) => {
  const el = document.createElement("input");
  el.className = "input";
  el.type = type;
  if (placeholder && type !== "file") el.placeholder = placeholder;
  if (attrs.includes("disabled")) el.disabled = true;
  if (attrs.includes("required")) el.required = true;
  if (attrs.includes('aria-invalid="true"')) el.setAttribute("aria-invalid", "true");
  if (attrs.includes('value="')) {
    const m = attrs.match(/value="([^"]*)"/);
    if (m) el.value = m[1];
  }
  return el;
};

export default {
  title: "Foundations/Input",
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

    examples.append(
      cell("Default", input({})),
      cell("Invalid", input({ attrs: 'aria-invalid="true" value="bad"' })),
      cell("Disabled", input({ attrs: "disabled", placeholder: "Disabled" })),
      cell("Required", (() => {
        const wrap = document.createElement("div");
        wrap.className = "stack";
        wrap.style.gap = "var(--spacing-2)";
        wrap.innerHTML = `<label class="label label-required">Email</label>`;
        wrap.append(input({ attrs: "required", placeholder: "you@example.com" }));
        return wrap;
      })()),
      cell("File", input({ type: "file" })),
    );

    const api = document.createElement("div");
    api.innerHTML = `
      <div class="stack" style="gap:var(--spacing-3)">
        <p class="detail">API</p>
        <p class="caption">Input es un control CSS. Usa <code>box-shadow: var(--edge)</code> como borde.</p>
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
              ${apiRow("Base", "input", "Campo de texto base.")}
              ${apiRow("Estado", "aria-invalid / :user-invalid", "Estado inválido.")}
              ${apiRow("Estado", "disabled / required", "Estados nativos.")}
              ${apiRow("Tipo", 'type="file"', "Selector de archivo.")}
            </tbody>
          </table>
        </div>
      </div>`;

    root.append(examples, api);
    return root;
  },
};
