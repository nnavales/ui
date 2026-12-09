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

const lines = (widths) => {
  const stack = document.createElement("div");
  stack.className = "stack";
  widths.forEach((w) => {
    const s = document.createElement("span");
    s.className = "skeleton";
    s.style.width = w;
    stack.append(s);
  });
  return stack;
};

export default {
  title: "Foundations/Skeleton",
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

    const inCard = document.createElement("div");
    inCard.className = "card";
    inCard.style.padding = "calc(var(--u) * 4)";
    inCard.append(lines(["60%", "100%", "90%"]));

    const single = document.createElement("span");
    single.className = "skeleton";

    examples.append(
      cell("Single", single),
      cell("Text lines", lines(["60%", "100%", "100%", "80%"])),
      cell("Inside card", inCard),
    );

    const api = document.createElement("div");
    api.innerHTML = `
      <div class="stack" style="gap:var(--spacing-3)">
        <p class="detail">API</p>
        <p class="caption">Placeholder de carga CSS-only. Cambia tono dentro de superficies elevadas.</p>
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
              ${apiRow("Base", "skeleton", "Bloque animado de placeholder.")}
            </tbody>
          </table>
        </div>
      </div>`;

    root.append(examples, api);
    return root;
  },
};
