import { NavigationMenu } from "ui-library";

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

const nav = (label, list, indicator = true) => {
  const root = document.createElement("nav");
  root.className = "navigation-menu";
  root.setAttribute("aria-label", label);
  root.innerHTML = `
    <ul class="navigation-menu-list">${list}</ul>
    ${indicator ? '<span class="navigation-menu-indicator" aria-hidden="true"></span>' : ""}`;
  return root;
};

export default {
  title: "Menus/NavigationMenu",
};

export const Overview = {
  render: () => {
    const root = document.createElement("div");
    root.style.display = "flex";
    root.style.flexDirection = "column";
    root.style.gap = "calc(var(--u) * 4)";
    root.style.padding = "calc(var(--u) * 4)";

    const examples = document.createElement("div");
    examples.style.display = "flex";
    examples.style.flexDirection = "column";
    examples.style.gap = "calc(var(--u) * 8)";
    examples.style.alignItems = "flex-start";

    examples.append(
      cell("Links + triggers", nav("Main", `
        <li class="navigation-menu-item"><a class="navigation-menu-link" href="#home">Home</a></li>
        <li class="navigation-menu-item">
          <button class="navigation-menu-trigger" type="button">Products</button>
          <div class="navigation-menu-content">
            <a class="navigation-menu-link" href="#analytics">Analytics</a>
            <a class="navigation-menu-link" href="#automation">Automation</a>
            <a class="navigation-menu-link" href="#reports">Reports</a>
          </div>
        </li>
        <li class="navigation-menu-item">
          <button class="navigation-menu-trigger" type="button">Company</button>
          <div class="navigation-menu-content">
            <a class="navigation-menu-link" href="#about">About</a>
            <a class="navigation-menu-link" href="#careers">Careers</a>
            <a class="navigation-menu-link" href="#contact">Contact</a>
          </div>
        </li>
        <li class="navigation-menu-item">
          <button class="navigation-menu-trigger" type="button">Resources</button>
          <div class="navigation-menu-content">
            <a class="navigation-menu-link" href="#docs">Docs</a>
            <a class="navigation-menu-link" href="#blog">Blog</a>
          </div>
        </li>
        <li class="navigation-menu-item"><a class="navigation-menu-link" href="#pricing">Pricing</a></li>
      `)),
      cell("Grid groups", nav("Product", `
        <li class="navigation-menu-item"><a class="navigation-menu-link" href="#home">Home</a></li>
        <li class="navigation-menu-item">
          <button class="navigation-menu-trigger" type="button">Platform</button>
          <div class="navigation-menu-content navigation-menu-content-grid">
            <div class="navigation-menu-group">
              <div class="caption" style="margin:0">Build</div>
              <a class="navigation-menu-link" href="#studio">
                <span class="navigation-menu-link-title">Studio</span>
                <span class="navigation-menu-link-description">Compose and preview experiences</span>
              </a>
              <a class="navigation-menu-link" href="#api">
                <span class="navigation-menu-link-title">API</span>
                <span class="navigation-menu-link-description">Integrate with your own services</span>
              </a>
            </div>
            <div class="navigation-menu-group">
              <div class="caption" style="margin:0">Learn</div>
              <a class="navigation-menu-link" href="#docs">
                <span class="navigation-menu-link-title">Documentation</span>
                <span class="navigation-menu-link-description">Guides and reference material</span>
              </a>
            </div>
          </div>
        </li>
      `)),
      cell("Active link", nav("Workspace", `
        <li class="navigation-menu-item"><a class="navigation-menu-link" href="#overview">Overview</a></li>
        <li class="navigation-menu-item"><a class="navigation-menu-link" href="#projects" aria-current="page">Projects</a></li>
        <li class="navigation-menu-item">
          <button class="navigation-menu-trigger" type="button">Reports</button>
          <div class="navigation-menu-content">
            <a class="navigation-menu-link" href="#weekly">Weekly</a>
            <a class="navigation-menu-link" href="#monthly">Monthly</a>
          </div>
        </li>
      `)),
    );

    const api = document.createElement("div");
    api.innerHTML = `
      <div class="stack" style="gap:var(--spacing-3)">
        <p class="detail">API</p>
        <p class="caption">Navegación con links directos y menús desplegables. El estado abierto lo controla JS.</p>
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
              ${apiRow("Base", "navigation-menu + list + item", "Estructura.")}
              ${apiRow("Link", "navigation-menu-link", "Link directo; aria-current='page' marca activo.")}
              ${apiRow("Trigger", "navigation-menu-trigger + content", "Menú desplegable.")}
              ${apiRow("Grid", "navigation-menu-content-grid + group", "Contenido en columnas.")}
              ${apiRow("Indicator", "navigation-menu-indicator", "Indicador visual opcional.")}
              ${apiRow("Runtime", "data-open / aria-expanded", "Estado controlado por JS.")}
              ${apiRow("Evento", "navigationmenuchange { open }", "Apertura/cierre de menú.")}
              ${apiRow("JS", "NavigationMenu.init/of/destroy", "Ciclo de vida.")}
            </tbody>
          </table>
        </div>
      </div>`;

    root.append(examples, api);
    NavigationMenu.init(root);
    root.querySelectorAll('a.navigation-menu-link[href^="#"]').forEach((a) => {
      a.addEventListener("click", (e) => e.preventDefault());
    });
    return root;
  },
};
