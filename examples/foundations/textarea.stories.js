import { Textarea } from "ui-library";

let host = null;

const cleanup = () => {
  if (host) Textarea.destroy(host);
  host = null;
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

const textarea = ({ attrs = {}, placeholder = "Write a message…" } = {}) => {
  const wrapper = document.createElement("div");
  wrapper.className = "textarea-wrapper";
  const el = document.createElement("textarea");
  el.className = "textarea";
  el.placeholder = placeholder;
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "disabled") el.disabled = Boolean(v);
    else el.setAttribute(k, String(v));
  }
  wrapper.append(el);
  return wrapper;
};

export default {
  title: "Foundations/Textarea",
  beforeEach: () => () => cleanup(),
};

export const Overview = {
  render: () => {
    cleanup();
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
      cell("Default", textarea({})),
      cell("Invalid", textarea({ attrs: { "aria-invalid": "true" }, placeholder: "Invalid input" })),
      cell("Disabled", textarea({ attrs: { disabled: true }, placeholder: "Unavailable" })),
      cell("Resize", textarea({ attrs: { style: "min-height:calc(var(--u) * 40)" }, placeholder: "Drag the bottom-right grip to resize" })),
    );

    const api = document.createElement("div");
    api.innerHTML = `
      <div class="stack" style="gap:var(--spacing-3)">
        <p class="detail">API</p>
        <p class="caption"><code>Textarea.init(root)</code> inyecta el grip de resize. Acepta <code>.textarea</code> suelto y auto-envuelve si falta wrapper.</p>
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
              ${apiRow("Base", ".textarea", "Control nativo; init auto-envuelve en wrapper si falta.")}
              ${apiRow("JS", "Textarea.init/of/destroy", "Ciclo de vida del grip; auto-envuelve si falta wrapper.")}
              ${apiRow("Estado", "aria-invalid / :user-invalid", "Inválido; usa <code>--edge-destructive</code>.")}
              ${apiRow("Estado", "disabled", "Deshabilitado; oculta grip.")}
            </tbody>
          </table>
        </div>
      </div>`;

    root.append(examples, api);
    host = root;
    Textarea.init(root);
    return root;
  },
};
