import { icon } from "../icons.js";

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

const attachment = ({ state = "", title = "report.pdf", description = "PDF · 1.2 MB" } = {}) => {
  const root = document.createElement("div");
  root.className = ["attachment", state && `attachment-${state}`].filter(Boolean).join(" ");
  const media = document.createElement("span");
  media.className = "attachment-media";
  media.append(icon());
  const content = document.createElement("div");
  content.className = "attachment-content";
  const t = document.createElement("span");
  t.className = "attachment-title";
  t.textContent = title;
  const d = document.createElement("span");
  d.className = "attachment-description";
  d.textContent = description;
  content.append(t, d);
  const actions = document.createElement("div");
  actions.className = "attachment-actions";
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "btn btn-icon";
  btn.setAttribute("aria-label", "Dismiss");
  btn.append(icon());
  actions.append(btn);
  root.append(media, content, actions);
  return root;
};

export default {
  title: "Foundations/Attachment",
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
    examples.style.gridTemplateColumns = "repeat(auto-fit, minmax(min(calc(var(--u) * 70), 100%), 1fr))";
    examples.style.gap = "calc(var(--u) * 4)";
    examples.style.alignItems = "start";

    examples.append(
      cell("Default", attachment()),
      cell("Done", attachment({ state: "done", description: "PDF · 1.2 MB · Complete" })),
      cell("Uploading", attachment({ state: "uploading", description: "Uploading… 45%" })),
      cell("Error", attachment({ state: "error", description: "Upload failed · Retry" })),
    );

    const api = document.createElement("div");
    api.innerHTML = `
      <div class="stack" style="gap:var(--spacing-3)">
        <p class="detail">API</p>
        <p class="caption">Fila de adjunto CSS-only.</p>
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
              ${apiRow("Base", "attachment", "Contenedor.")}
              ${apiRow("Hijos", "attachment-media/content/title/description/actions", "Estructura interna.")}
              ${apiRow("Estado", "attachment-done / attachment-uploading / attachment-error", "Estado visual.")}
              ${apiRow("Trigger", "attachment-trigger", "Overlay clickeable opcional; hover en card salvo error.")}
            </tbody>
          </table>
        </div>
      </div>`;

    root.append(examples, api);
    return root;
  },
};
