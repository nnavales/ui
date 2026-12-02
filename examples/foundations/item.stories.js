import { view } from "../view.js";
import { Icons } from "../../src/components/icon/icons.js";

const icon = (name, cls = "item-media-icon") => Icons.create(name, cls).outerHTML;
const image =
  "data:image/svg+xml;utf8," +
  encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" fill="#4f6a8a"/></svg>');

const item = ({ link = false, media = "icon", actions = false, title = "Row title", description = "Supporting description" }) => {
  const mediaMarkup =
    media === "icon"
      ? `<span class="item-media">${icon("checkCircle")}</span>`
      : media === "image"
      ? `<span class="item-media item-media-image"><img src="${image}" alt=""></span>`
      : "";
  return `<${link ? 'a class="item item-link" href="#"' : 'div class="item"'}>` +
    mediaMarkup +
    `<p class="item-title">${title}</p>` +
    `<p class="item-description">${description}</p>` +
    (actions ? `<div class="item-actions"><button class="btn btn-icon btn-ghost" aria-label="More actions">${Icons.create("chevronRight").outerHTML}</button></div>` : "") +
    `</${link ? "a" : "div"}>`;
};

const cell = (label, markup) =>
  `<div class="stack" style="gap:var(--spacing-2);width:min(100%, calc(var(--u) * 95))">` +
  `<span class="caption">${label}</span>${markup}</div>`;

const apiRow = (name, value, description) =>
  `<tr>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border);white-space:nowrap"><code>${name}</code></td>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border)"><code>${value}</code></td>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border);color:var(--muted-foreground)">${description}</td>
  </tr>`;

export default {
  title: "Foundations/Item",
};

export const Overview = {
  render: () => {
    const examples = [
      cell("Default", item({})),
      cell("Link", item({ link: true })),
      cell("With actions", item({ actions: true })),
      cell("Image media", item({ media: "image" })),
      cell("No media", item({ media: "none" })),
    ].join("");

    const api = `
      <div class="stack" style="gap:var(--spacing-3)">
        <p class="detail">API</p>
        <p class="caption">Item es CSS-only. La API pública son clases y estructura de markup.</p>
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
              ${apiRow("Base", "item", "Fila/contenedor principal.")}
              ${apiRow("Variante", "item-link", "Item interactivo como <code>&lt;a&gt;</code>; muestra chevron derecho por defecto cuando no hay <code>item-actions</code>.")}
              ${apiRow("Media", "item-media", "Contenedor de media; usar <code>item-media-icon</code> o <code>item-media-image</code>.")}
              ${apiRow("Texto", "item-title / item-description", "Título y texto secundario.")}
              ${apiRow("Acciones", "item-actions", "Acciones alineadas al final.")}
            </tbody>
          </table>
        </div>
      </div>`;

    return view(
      [
        `<div class="stack" style="gap:var(--spacing-4)">${examples}</div>`,
        api,
      ].join(""),
      "display:flex;flex-direction:column;gap:calc(var(--u) * 4);padding:calc(var(--u) * 4)",
    );
  },
};
