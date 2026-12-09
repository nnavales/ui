import { Toast } from "ui-library";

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

export default {
  title: "Forms/Toast",
};

export const Overview = {
  render: () => {
    const root = document.createElement("div");
    root.style.display = "flex";
    root.style.flexDirection = "column";
    root.style.gap = "calc(var(--u) * 4)";
    root.style.padding = "calc(var(--u) * 4)";
    root.style.maxWidth = "calc(var(--u) * 120)";

    const ids = [];
    const track = (id) => { ids.push(id); return id; };
    const closeAll = () => { ids.splice(0).forEach((id) => Toast.dismiss(id)); };

    const observer = new MutationObserver(() => {
      if (!root.isConnected) {
        closeAll();
        observer.disconnect();
      }
    });
    queueMicrotask(() => observer.observe(root.parentElement || document.body, { childList: true, subtree: true }));

    const mkBtn = (label, fn) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "btn";
      b.textContent = label;
      b.addEventListener("click", fn);
      return b;
    };

    const examples = document.createElement("div");
    examples.style.display = "grid";
    examples.style.gridTemplateColumns = "repeat(auto-fit, minmax(min(calc(var(--u) * 60), 100%), 1fr))";
    examples.style.gap = "calc(var(--u) * 4)";
    examples.style.alignItems = "start";

    const types = document.createElement("div");
    types.className = "cluster";
    types.style.gap = "var(--spacing-2)";
    types.append(
      mkBtn("Success", () => track(Toast.show({ type: "success", title: "Changes saved", description: "Your profile has been updated." }))),
      mkBtn("Info", () => track(Toast.show({ type: "info", title: "New version available", description: "Reload to pick up the latest changes." }))),
      mkBtn("Warning", () => track(Toast.show({ type: "warning", title: "Storage almost full", description: "Remove a few files to free up space." }))),
      mkBtn("Error", () => track(Toast.show({ type: "error", title: "Upload failed", description: "Check your connection and try again." }))),
    );

    const actions = document.createElement("div");
    actions.className = "cluster";
    actions.style.gap = "var(--spacing-2)";
    actions.append(
      mkBtn("With action", () => track(Toast.show({ type: "info", title: "Message archived", description: "It can still be restored.", actionProps: { children: "Undo", onClick: () => {} } }))),
      mkBtn("Title only", () => track(Toast.show({ type: "success", title: "Saved" }))),
      mkBtn("Close all", closeAll),
    );

    examples.append(cell("Types", types), cell("Actions", actions));

    const api = document.createElement("div");
    api.innerHTML = `
      <div class="stack" style="gap:var(--spacing-3)">
        <p class="detail">API</p>
        <p class="caption">Toasts imperativos en viewport global. <code>duration: 0</code> los deja persistentes.</p>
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
              ${apiRow("JS", "Toast.init/of/destroy", "Ciclo de vida de instancias .toast.")}
              ${apiRow("Crear", "Toast.show(options)", "Crea toast; retorna id. <code>add</code> queda como alias.")}
              ${apiRow("Cerrar", "Toast.dismiss(id|el)", "Cierra con animación. <code>close</code> queda como alias.")}
              ${apiRow("Actualizar", "Toast.update(id|el, options)", "Actualiza tipo/contenido/duración.")}
              ${apiRow("Promise", "Toast.promise(promise, options)", "Loading -> success/error.")}
              ${apiRow("Opciones", "type, title, description, duration, actionProps", "Config del toast.")}
            </tbody>
          </table>
        </div>
      </div>`;

    root.append(examples, api);
    return root;
  },
};
