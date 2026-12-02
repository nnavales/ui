import { view } from "../view.js";

const cell = (label, markup) =>
  `<div class="stack" style="gap:var(--spacing-2)">` +
  `<span class="caption">${label}</span>${markup}</div>`;

const apiRow = (name, value, description) =>
  `<tr>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border);white-space:nowrap"><code>${name}</code></td>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border)"><code>${value}</code></td>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border);color:var(--muted-foreground)">${description}</td>
  </tr>`;

export default {
  title: "Foundations/Kbd",
};

export const Overview = {
  render: () => {
    const examples = [
      cell("Key", `<kbd class="kbd">K</kbd>`),
      cell("Shortcut", `<span class="cluster"><kbd class="kbd">⌘</kbd><kbd class="kbd">K</kbd></span>`),
      cell("In text", `<span class="detail">Press <kbd class="kbd">Enter</kbd> to continue.</span>`),
    ].join("");

    const api = `
      <div class="stack" style="gap:var(--spacing-3)">
        <p class="detail">API</p>
        <p class="caption">Kbd es CSS-only para representar teclas o shortcuts.</p>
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
              ${apiRow("Base", "kbd", "Estilo de tecla. Usar con <code>&lt;kbd&gt;</code>.")}
              ${apiRow("Composición", "kbd + kbd / cluster", "Para shortcuts, combinar varias teclas; el CSS también agrega un pequeño gap entre <code>.kbd</code> adyacentes.")}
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
