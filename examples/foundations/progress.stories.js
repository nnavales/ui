import { Progress } from "ui-library";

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

const progress = ({ value = 45, max = 100, label = "Upload progress" } = {}) => {
  const wrapper = document.createElement("div");
  wrapper.className = "progress-wrapper";
  wrapper.innerHTML = `
    <div class="progress-header">
      <span class="progress-label">${label}</span>
      <span class="progress-value"></span>
    </div>
    <progress class="progress" value="${value}" max="${max}"></progress>`;
  return wrapper;
};

export default {
  title: "Foundations/Progress",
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

    const interactive = progress({ value: 25, label: "Interactive" });
    const buttons = document.createElement("div");
    buttons.className = "group";
    [0, 50, 100].forEach((value) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "btn";
      button.textContent = `Set ${value}`;
      button.addEventListener("click", () => Progress.of(interactive)?.setValue(value));
      buttons.appendChild(button);
    });
    const interactiveWrap = document.createElement("div");
    interactiveWrap.className = "stack";
    interactiveWrap.style.gap = "var(--spacing-2)";
    interactiveWrap.append(interactive, buttons);

    examples.append(
      cell("Default", progress({ value: 45 })),
      cell("Empty", progress({ value: 0, label: "Not started" })),
      cell("Complete", progress({ value: 100, label: "Complete" })),
      cell("Custom max", progress({ value: 3, max: 4, label: "Steps" })),
      cell("Interactive", interactiveWrap),
    );

    const api = document.createElement("div");
    api.innerHTML = `
      <div class="stack" style="gap:var(--spacing-3)">
        <p class="detail">API</p>
        <p class="caption"><code>Progress.init()</code> lee value/max y renderiza <code>.progress-value</code>. Acepta <code>.progress</code> suelto o wrapper explícito.</p>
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
              ${apiRow("Base", ".progress", "Control nativo; init auto-envuelve en wrapper si falta.")}
              ${apiRow("JS", "Progress.init/of/destroy", "Ciclo de vida.")}
              ${apiRow("Controller", "getValue() / setValue(next)", "Lee/escribe valor.")}
              ${apiRow("Evento", "progresschange", "Detail: <code>{ value: number }</code>.")}
            </tbody>
          </table>
        </div>
      </div>`;

    root.append(examples, api);
    Progress.init(root);
    return root;
  },
};
