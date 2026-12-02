import { view } from "../view.js";
import { Icons } from "../../src/components/icon/icons.js";

const icon = (name) => Icons.create(name).outerHTML;

const empty = ({ glyph = "search", title = "No results", description = "Try adjusting your search or filters to find what you need.", action = false } = {}) =>
  `<div class="empty">` +
  `${glyph ? `<span class="empty-media">${icon(glyph)}</span>` : ""}` +
  `<h3 class="empty-title">${title}</h3><p class="empty-description">${description}</p>` +
  (action ? `<div class="empty-content"><button class="btn">Clear filters</button><button class="btn">Learn more</button></div>` : "") +
  `</div>`;

const cell = (label, markup) =>
  `<div class="stack" style="gap:var(--spacing-2);width:min(100%, calc(var(--u) * 90))">` +
  `<span class="caption">${label}</span>${markup}</div>`;

const apiRow = (name, value, description) =>
  `<tr>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border);white-space:nowrap"><code>${name}</code></td>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border)"><code>${value}</code></td>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border);color:var(--muted-foreground)">${description}</td>
  </tr>`;

export default {
  title: "Foundations/Empty",
};

export const Overview = {
  render: () => {
    const examples = [
      cell("Default", empty({})),
      cell("With action", empty({ glyph: "alertTriangle", title: "No matches", action: true })),
      cell("No media", empty({ glyph: "", title: "Nothing here yet", description: "New items will appear here." })),
    ].join("");

    const api = `
      <div class="stack" style="gap:var(--spacing-3)">
        <p class="detail">API</p>
        <p class="caption">Empty es CSS-only. Define la estructura de un estado vacío.</p>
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
              ${apiRow("Base", "empty", "Contenedor principal del estado vacío.")}
              ${apiRow("Media", "empty-media", "Contenedor circular para ícono/ilustración.")}
              ${apiRow("Texto", "empty-title / empty-description", "Título y texto de apoyo.")}
              ${apiRow("Acciones", "empty-content", "Contenedor para acciones/botones.")}
            </tbody>
          </table>
        </div>
      </div>`;

    return view(
      [
        `<div class="stack" style="gap:var(--spacing-4)">${examples}</div>`,
        api,
      ].join(""),
      "display:flex;flex-direction:column;gap:calc(var(--u) * 4);padding:calc(var(--u) * 4);max-width:calc(var(--u) * 120)",
    );
  },
};
