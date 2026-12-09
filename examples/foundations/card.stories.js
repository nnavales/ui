import { Card } from "ui-library";

const apiRow = (type, value, description) =>
  `<tr>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border);white-space:nowrap"><code>${type}</code></td>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border)"><code>${value}</code></td>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border);color:var(--muted-foreground)">${description}</td>
  </tr>`;

export default {
  title: "Foundations/Card",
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
    examples.style.display = "grid";
    examples.style.gridTemplateColumns = "repeat(auto-fit, minmax(min(calc(var(--u) * 70), 100%), 1fr))";
    examples.style.gap = "calc(var(--u) * 4)";
    examples.style.alignItems = "start";

    examples.innerHTML = `
      <div class="stack" style="gap:var(--spacing-2)">
        <span class="caption">Default</span>
        <div class="card">
          <div class="card-header">
            <p class="body" style="font-weight:var(--font-semibold);margin:0;color:var(--foreground)">Card title</p>
            <p class="caption" style="margin:0">A short description.</p>
          </div>
          <div class="card-content">Card body content.</div>
          <div class="card-footer"><button class="btn" type="button">Action</button></div>
        </div>
      </div>
      <div class="stack" style="gap:var(--spacing-2)">
        <span class="caption">With image</span>
        <div class="card">
          <img class="card-image" alt="Abstract cover" src="data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180"><rect width="320" height="180" fill="#4f6a8a"/><circle cx="240" cy="50" r="40" fill="#e9eef5" opacity="0.6"/></svg>')}">
          <div class="card-header">
            <p class="body" style="font-weight:var(--font-semibold);margin:0;color:var(--foreground)">Image card</p>
            <p class="caption" style="margin:0">Cover image uses <code>.card-image</code>.</p>
          </div>
          <div class="card-content">Body content.</div>
        </div>
      </div>
      <div class="stack" style="gap:var(--spacing-2)">
        <span class="caption">Cover</span>
        <div class="card card-cover">
          <img class="card-image" alt="Abstract cover" src="data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180"><rect width="320" height="180" fill="#2f4a66"/><circle cx="240" cy="50" r="50" fill="#e9eef5" opacity="0.25"/><circle cx="80" cy="140" r="70" fill="#e9eef5" opacity="0.12"/></svg>')}">
          <div class="card-content" style="display:flex;flex-direction:column;justify-content:flex-end;gap:var(--spacing-2);color:var(--foreground)">
            <p class="body" style="font-weight:var(--font-semibold);margin:0;color:var(--foreground)">Cover card</p>
            <p class="caption" style="margin:0;color:var(--foreground);opacity:0.8">Contenido encima de la imagen.</p>
            <div><button class="btn" type="button">Action</button></div>
          </div>
        </div>
      </div>
    `;

    const api = document.createElement("div");
    api.innerHTML = `
      <div class="stack" style="gap:var(--spacing-3)">
        <p class="detail">API</p>
        <p class="caption">Card es un componente CSS (superficie). No requiere JS para renderizar.</p>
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
              ${apiRow("Base", "card", "Contenedor superficie.")}
              ${apiRow("Estructura", "card-header", "Slot superior opcional (el usuario define su contenido).")}
              ${apiRow("Contenido", "card-content", "Cuerpo principal.")}
              ${apiRow("Footer", "card-footer", "Acciones/pie.")}
              ${apiRow("Media", "card-image", "Imagen de portada opcional.")}
              ${apiRow("Variante", "card-cover", "Imagen llena toda la card; el contenido se superpone encima.")}
            </tbody>
          </table>
        </div>
      </div>`;

    root.append(examples, api);
    Card.init(root);
    return root;
  },
};
