import { ContextMenu } from "ui-library";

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

const triggerStyle =
  "display:inline-flex;align-items:center;justify-content:center;min-width:calc(var(--u) * 60);min-height:calc(var(--u) * 24);border:1px dashed var(--border);border-radius:var(--radius);color:var(--muted-foreground);cursor:context-menu;user-select:none;";

const menu = ({ label, content }) => {
  const root = document.createElement("div");
  root.className = "context-menu";
  root.innerHTML = `
    <div class="context-menu-trigger" style="${triggerStyle}">${label}</div>
    <div class="context-menu-content">${content}</div>`;
  return root;
};

export default {
  title: "Menus/ContextMenu",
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
    examples.style.flexWrap = "wrap";
    examples.style.gap = "calc(var(--u) * 6)";
    examples.style.alignItems = "flex-start";

    examples.append(
      cell("Default", menu({
        label: "Right-click this area",
        content: `
          <div class="context-menu-label">Document</div>
          <button class="context-menu-item" type="button" data-value="open">Open</button>
          <button class="context-menu-item" type="button" data-value="duplicate">Duplicate</button>
          <div class="context-menu-separator" role="separator"></div>
          <button class="context-menu-item" type="button" data-value="copy-link">Copy link</button>`,
      })),
      cell("Checkbox / radio", menu({
        label: "Right-click for view options",
        content: `
          <button class="context-menu-checkbox-item" type="button" aria-checked="true" data-value="grid">Grid</button>
          <button class="context-menu-checkbox-item" type="button" data-value="rulers">Rulers</button>
          <div class="context-menu-separator" role="separator"></div>
          <div class="context-menu-radio-group" role="group" aria-label="Zoom">
            <button class="context-menu-radio-item" type="button" aria-checked="true" data-value="fit">Fit to screen</button>
            <button class="context-menu-radio-item" type="button" data-value="100">100%</button>
          </div>`,
      })),
      cell("Destructive / shortcuts", menu({
        label: "Right-click a file",
        content: `
          <button class="context-menu-item" type="button" data-value="rename">Rename</button>
          <button class="context-menu-item" type="button" data-value="archive">Archive</button>
          <div class="context-menu-separator" role="separator"></div>
          <button class="context-menu-item context-menu-item-destructive" type="button" data-value="delete">Delete</button>
          <button class="context-menu-item" type="button" data-value="undo">Undo <span class="context-menu-shortcut">⌘Z</span></button>`,
      })),
      cell("Submenu", menu({
        label: "Right-click for share options",
        content: `
          <div class="context-menu-sub">
            <button class="context-menu-sub-trigger" type="button">Invite people</button>
            <div class="context-menu-sub-content">
              <button class="context-menu-item" type="button" data-value="email">By email</button>
              <button class="context-menu-item" type="button" data-value="link">Create link</button>
            </div>
          </div>
          <button class="context-menu-item" type="button" data-value="copy">Copy link <span class="context-menu-shortcut">⌘L</span></button>`,
      })),
    );

    const api = document.createElement("div");
    api.innerHTML = `
      <div class="stack" style="gap:var(--spacing-3)">
        <p class="detail">API</p>
        <p class="caption">Menú contextual (click derecho / Enter / Space sobre el trigger). El estado abierto lo controla JS.</p>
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
              ${apiRow("Base", "context-menu + trigger + content", "Estructura.")}
              ${apiRow("Items", "context-menu-item", "Acción normal.")}
              ${apiRow("Checkbox", "context-menu-checkbox-item[aria-checked]", "Toggle independiente; indicador auto.")}
              ${apiRow("Radio", "context-menu-radio-group + radio-item", "Selección única; indicador auto.")}
              ${apiRow("Submenú", "context-menu-sub / sub-trigger / sub-content", "Anidado.")}
              ${apiRow("Runtime", "data-open / data-highlighted", "Estado controlado por JS.")}
              ${apiRow("Evento", "contextmenuaction { value, checked? }", "Acción o cambio de selección.")}
              ${apiRow("JS", "ContextMenu.init/of/destroy", "Ciclo de vida.")}
              ${apiRow("Controller", "open(x?,y?)/close/toggle/isOpen", "Control imperativo del menú contextual.")}
            </tbody>
          </table>
        </div>
      </div>`;

    root.append(examples, api);
    ContextMenu.init(root);
    return root;
  },
};
