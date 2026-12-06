import { icon } from "../icons.js";
import { Sidebar } from "ui-library";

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

const navLink = (label, active = false) => {
  const a = document.createElement("a");
  a.className = "sidebar-link";
  a.href = "#";
  if (active) a.setAttribute("aria-current", "page");
  a.append(icon(), Object.assign(document.createElement("span"), { textContent: label }));
  a.addEventListener("click", (e) => e.preventDefault());
  return a;
};

const sidebar = () => {
  const aside = document.createElement("aside");
  aside.className = "sidebar";
  aside.style.height = "100%";
  aside.innerHTML = `
    <div class="sidebar-header"><span class="sidebar-title">Documentation</span></div>
    <nav class="sidebar-nav" aria-label="Sidebar">
      <div class="sidebar-group">
        <button class="sidebar-group-label" type="button" aria-expanded="true">Getting started</button>
        <div class="sidebar-group-content"></div>
      </div>
      <div class="sidebar-group">
        <span class="sidebar-group-label">Components</span>
        <div class="sidebar-group-content"></div>
      </div>
    </nav>
    <div class="sidebar-footer"><span class="caption">Maintained by the UI team</span></div>`;
  const contents = aside.querySelectorAll(".sidebar-group-content");
  contents[0].append(navLink("Introduction", true), navLink("Installation"));
  contents[1].append(navLink("Buttons"), navLink("Forms"));
  return aside;
};

export default {
  title: "Foundations/Sidebar",
};

export const Overview = {
  render: () => {
    const root = document.createElement("div");
    root.style.display = "flex";
    root.style.flexDirection = "column";
    root.style.gap = "calc(var(--u) * 4)";
    root.style.padding = "calc(var(--u) * 4)";

    const frame = document.createElement("div");
    frame.style.cssText = "position:relative;transform:translateZ(0);width:min(100%, calc(var(--u) * 120));height:calc(var(--u) * 80);overflow:hidden;border:1px solid var(--border);border-radius:var(--radius);background:var(--bg)";
    frame.append(sidebar(), Object.assign(document.createElement("div"), { className: "sidebar-backdrop" }));

    const toggle = document.createElement("button");
    toggle.className = "btn";
    toggle.type = "button";
    toggle.textContent = "Toggle body[data-sidebar-open]";
    toggle.addEventListener("click", () => {
      document.body.toggleAttribute("data-sidebar-open");
    });

    const observer = new MutationObserver(() => {
      if (!root.isConnected) {
        document.body.removeAttribute("data-sidebar-open");
        observer.disconnect();
      }
    });
    queueMicrotask(() => observer.observe(root.parentElement || document.body, { childList: true, subtree: true }));

    const api = document.createElement("div");
    api.innerHTML = `
      <div class="stack" style="gap:var(--spacing-3)">
        <p class="detail">API</p>
        <p class="caption">Sidebar CSS-only. En mobile el estado abierto se controla con <code>body[data-sidebar-open]</code>.</p>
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
              ${apiRow("Base", "sidebar", "Contenedor.")}
              ${apiRow("Hijos", "sidebar-header/title/nav/group/label/content/link/footer/backdrop", "Estructura interna.")}
              ${apiRow("Grupo", "sidebar-group-label + sidebar-group-content", "Estructura única. Label puede ser <code>span</code> (fijo) o <code>button</code> (colapsable).")}
              ${apiRow("Colapsable", "aria-expanded", "Estado inicial cuando el label es botón; JS lo controla.")}
              ${apiRow("Activo", "aria-current=\"page\"", "Link activo.")}
              ${apiRow("Estado mobile", "body[data-sidebar-open]", "Abre/cierra el off-canvas.")}
              ${apiRow("JS", "Sidebar.init/of/destroy", "Maneja grupos colapsables.")}
            </tbody>
          </table>
        </div>
      </div>`;

    root.append(cell("Preview", frame), toggle, api);
    Sidebar.init(root);
    return root;
  },
};
