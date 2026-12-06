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

const navBtn = (cls, label, disabled = false) => {
  const li = document.createElement("li");
  li.className = "pagination-item";
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = cls;
  btn.setAttribute("aria-label", label);
  if (disabled) btn.disabled = true;
  li.append(btn);
  return li;
};

const pageLink = (n, current = false, disabled = false) => {
  const li = document.createElement("li");
  li.className = "pagination-item";
  const a = document.createElement("a");
  a.className = "pagination-link";
  a.href = "#";
  a.textContent = String(n);
  if (current) a.setAttribute("aria-current", "page");
  if (disabled) a.setAttribute("aria-disabled", "true");
  a.addEventListener("click", (e) => e.preventDefault());
  li.append(a);
  return li;
};

const pager = () => {
  const nav = document.createElement("nav");
  nav.className = "pagination";
  nav.setAttribute("aria-label", "Pagination");
  const ul = document.createElement("ul");
  ul.className = "pagination-content";
  const ellipsis = document.createElement("li");
  ellipsis.className = "pagination-item";
  ellipsis.innerHTML = `<span class="pagination-ellipsis" aria-hidden="true">…</span>`;
  ul.append(
    navBtn("pagination-previous", "Previous", true),
    pageLink(1), pageLink(2, true), pageLink(3),
    ellipsis,
    pageLink(12),
    navBtn("pagination-next", "Next"),
  );
  nav.append(ul);
  return nav;
};

export default {
  title: "Foundations/Pagination",
};

export const Overview = {
  render: () => {
    const root = document.createElement("div");
    root.style.display = "flex";
    root.style.flexDirection = "column";
    root.style.gap = "calc(var(--u) * 4)";
    root.style.padding = "calc(var(--u) * 4)";
    root.style.maxWidth = "calc(var(--u) * 140)";

    const examples = document.createElement("div");
    examples.style.display = "flex";
    examples.style.flexDirection = "column";
    examples.style.gap = "calc(var(--u) * 4)";

    const rows = document.createElement("div");
    rows.className = "pagination-rows";
    rows.innerHTML = `<span class="pagination-rows-per-page"><span class="caption">Rows per page</span><select class="native-select" style="width:calc(var(--u) * 20)"><option>10</option><option>25</option></select></span><span class="caption">1–10 of 120</span>`;

    const simple = document.createElement("nav");
    simple.className = "pagination";
    simple.setAttribute("aria-label", "Pagination");
    const sul = document.createElement("ul");
    sul.className = "pagination-content";
    sul.append(navBtn("pagination-previous", "Previous", true), navBtn("pagination-next", "Next"));
    simple.append(sul);

    examples.append(
      cell("Default", pager()),
      cell("Simple", simple),
      cell("Rows per page", rows),
    );

    const api = document.createElement("div");
    api.innerHTML = `
      <div class="stack" style="gap:var(--spacing-3)">
        <p class="detail">API</p>
        <p class="caption">Paginación CSS-only. Estado activo por <code>aria-current</code>, disabled por <code>disabled</code>/<code>aria-disabled</code>.</p>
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
              ${apiRow("Base", "pagination / pagination-content / pagination-item", "Estructura.")}
              ${apiRow("Controles", "pagination-link / pagination-previous / pagination-next / pagination-ellipsis", "Items interactivos; prev/next tienen chevron fijo.")}
              ${apiRow("Layout", "pagination-rows / pagination-rows-per-page", "Composición opcional para filas por página.")}
            </tbody>
          </table>
        </div>
      </div>`;

    root.append(examples, api);
    return root;
  },
};
