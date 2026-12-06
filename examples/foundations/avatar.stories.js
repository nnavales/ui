const cell = (title, node) => {
  const wrap = document.createElement("div");
  wrap.className = "stack";
  wrap.style.gap = "var(--spacing-2)";
  wrap.style.alignItems = "flex-start";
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

const image =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" fill="#4f6a8a"/><circle cx="16" cy="12" r="6" fill="#e9eef5"/><path d="M4 32c0-7 5-12 12-12s12 5 12 12" fill="#e9eef5"/></svg>',
  );

const avatar = ({ label = "JD", size = "", status = "", img = false } = {}) => {
  const el = document.createElement("span");
  el.className = "avatar";
  if (size) el.style.setProperty("--size", size);
  if (img) {
    const im = document.createElement("img");
    im.src = image;
    im.alt = "Avatar";
    el.append(im);
  } else {
    el.textContent = label;
  }
  if (status) {
    const dot = document.createElement("span");
    dot.className = "avatar-status";
    dot.style.color = status;
    el.append(dot);
  }
  return el;
};

export default {
  title: "Foundations/Avatar",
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

    const group = document.createElement("span");
    group.className = "avatar-group";
    group.append(avatar({ label: "AL" }), avatar({ label: "JD" }), avatar({ label: "MK" }));
    const more = document.createElement("span");
    more.className = "avatar-more";
    more.textContent = "+5";
    group.append(more);

    examples.append(
      cell("Default", avatar({})),
      cell("Image", avatar({ img: true, size: "calc(var(--u) * 12)" })),
      cell("Status", avatar({ size: "calc(var(--u) * 10)", status: "var(--success)" })),
      cell("Sizes", (() => {
        const row = document.createElement("div");
        row.style.display = "flex";
        row.style.gap = "var(--spacing-2)";
        row.style.alignItems = "center";
        row.append(
          avatar({ label: "S", size: "calc(var(--u) * 6)" }),
          avatar({ label: "M", size: "calc(var(--u) * 8)" }),
          avatar({ label: "L", size: "calc(var(--u) * 12)" }),
        );
        return row;
      })()),
      cell("Group", group),
    );

    const api = document.createElement("div");
    api.innerHTML = `
      <div class="stack" style="gap:var(--spacing-3)">
        <p class="detail">API</p>
        <p class="caption">Avatar es CSS-only. Tamaño vía <code>--size</code>.</p>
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
              ${apiRow("Base", "avatar", "Contenedor circular con iniciales o imagen.")}
              ${apiRow("Var", "--size", "Tamaño (default <code>calc(var(--u)*8)</code>).")}
              ${apiRow("Hijo", "img / .avatar-status", "Imagen o indicador de estado.")}
              ${apiRow("Grupo", "avatar-group / avatar-more", "Agrupación con contador.")}
            </tbody>
          </table>
        </div>
      </div>`;

    root.append(examples, api);
    return root;
  },
};
