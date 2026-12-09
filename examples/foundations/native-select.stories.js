import { NativeSelect } from "ui-library";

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

const nativeSelect = ({ disabled = false, invalid = false } = {}) => {
  const select = document.createElement("select");
  select.className = "native-select";
  if (disabled) select.disabled = true;
  if (invalid) select.setAttribute("aria-invalid", "true");

  ["Choose a framework", "Vanilla JS", "TypeScript", "Web Components"].forEach((label, index) => {
    const opt = document.createElement("option");
    opt.textContent = label;
    if (index === 0) {
      opt.selected = true;
      opt.disabled = true;
    }
    select.append(opt);
  });

  return select;
};

export default {
  title: "Foundations/NativeSelect",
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
      cell("Default", nativeSelect({})),
      cell("Invalid", nativeSelect({ invalid: true })),
      cell("Disabled", nativeSelect({ disabled: true })),
    );

    const api = document.createElement("div");
    api.innerHTML = `
      <div class="stack" style="gap:var(--spacing-3)">
        <p class="detail">API</p>
        <p class="caption">Native select estilado. <code>NativeSelect.init()</code> auto-envuelve el select para el chevron por defecto.</p>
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
              ${apiRow("Base", ".native-select", "Select nativo; init auto-envuelve si falta wrapper.")}
              ${apiRow("JS", "NativeSelect.init/of/destroy", "Ciclo de vida.")}
              ${apiRow("Estado", 'aria-invalid="true"', "Inválido; usa <code>--edge-destructive</code>.")}
              ${apiRow("Estado", "disabled", "Deshabilitado.")}
            </tbody>
          </table>
        </div>
      </div>`;

    root.append(examples, api);
    NativeSelect.init(root);
    return root;
  },
};
