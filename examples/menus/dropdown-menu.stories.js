import { DropdownMenu } from "ui-library";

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


const menu = ({ label, content, align = "start" }) => {
  const root = document.createElement("div");
  root.className = "dropdown-menu";
  root.dataset.align = align;
  root.innerHTML = `
    <button class="btn dropdown-menu-trigger" type="button">${label}</button>
    <div class="dropdown-menu-content">${content}</div>`;
  return root;
};

export default {
  title: "Menus/DropdownMenu",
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
        label: "Open menu",
        content: `
          <div class="dropdown-menu-label">Account</div>
          <button class="dropdown-menu-item" type="button" data-value="profile">Profile</button>
          <button class="dropdown-menu-item" type="button" data-value="settings">Settings</button>
          <div class="dropdown-menu-separator" role="separator"></div>
          <button class="dropdown-menu-item" type="button" data-value="help">Help center</button>`,
      })),
      cell("Checkbox / radio", menu({
        label: "Preferences",
        content: `
          <button class="dropdown-menu-checkbox-item" type="button" aria-checked="true" data-value="compact">Compact density</button>
          <button class="dropdown-menu-checkbox-item" type="button" data-value="motion">Reduce motion</button>
          <div class="dropdown-menu-separator" role="separator"></div>
          <div class="dropdown-menu-radio-group" role="group" aria-label="Theme">
            <button class="dropdown-menu-radio-item" type="button" aria-checked="true" data-value="dark">Dark</button>
            <button class="dropdown-menu-radio-item" type="button" data-value="light">Light</button>
          </div>`,
      })),
      cell("Destructive / shortcuts", menu({
        label: "Project actions",
        content: `
          <button class="dropdown-menu-item" type="button" data-value="rename">Rename</button>
          <button class="dropdown-menu-item" type="button" data-value="archive">Archive</button>
          <div class="dropdown-menu-separator" role="separator"></div>
          <button class="dropdown-menu-item dropdown-menu-item-destructive" type="button" data-value="delete">Delete project</button>
          <button class="dropdown-menu-item" type="button" data-value="undo">Undo <span class="dropdown-menu-shortcut">⌘Z</span></button>`,
      })),
      cell("Submenu", menu({
        label: "Share",
        content: `
          <div class="dropdown-menu-sub">
            <button class="dropdown-menu-sub-trigger" type="button">Invite people</button>
            <div class="dropdown-menu-sub-content">
              <button class="dropdown-menu-item" type="button" data-value="email">By email</button>
              <button class="dropdown-menu-item" type="button" data-value="link">Create link</button>
            </div>
          </div>
          <button class="dropdown-menu-item" type="button" data-value="copy">Copy link <span class="dropdown-menu-shortcut">⌘L</span></button>`,
      })),
    );

    const api = document.createElement("div");
    api.innerHTML = `
      <div class="stack" style="gap:var(--spacing-3)">
        <p class="detail">API</p>
        <p class="caption">Menú contextual anclado a un trigger. El estado abierto lo controla JS.</p>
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
              ${apiRow("Base", "dropdown-menu + trigger + content", "Estructura.")}
              ${apiRow("Items", "dropdown-menu-item", "Acción normal.")}
              ${apiRow("Checkbox", "dropdown-menu-checkbox-item[aria-checked]", "Toggle independiente; indicador auto.")}
              ${apiRow("Radio", "dropdown-menu-radio-group + radio-item", "Selección única; indicador auto.")}
              ${apiRow("Submenú", "dropdown-menu-sub / sub-trigger / sub-content", "Anidado.")}
              ${apiRow("Alineación", "data-align=start|center|end", "Posición respecto al trigger.")}
              ${apiRow("Runtime", "data-open / data-highlighted", "Estado controlado por JS.")}
              ${apiRow("Evento", "dropdownmenuaction { value, checked? }", "Acción o cambio de selección.")}
              ${apiRow("JS", "DropdownMenu.init/of/destroy", "Ciclo de vida.")}
              ${apiRow("Controller", "open/close/toggle/isOpen", "Control imperativo del menú.")}
            </tbody>
          </table>
        </div>
      </div>`;

    root.append(examples, api);
    DropdownMenu.init(root);
    return root;
  },
};
