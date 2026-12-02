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
  title: "Foundations/Center",
};

export const Overview = {
  render: () => {
    const examples = [
      cell(
        "Default",
        `<div class="center" style="height:calc(var(--u) * 40);border:1px solid var(--border);border-radius:var(--radius)"><span class="badge">Centered</span></div>`,
      ),
      cell(
        "Screen",
        `<div class="center center-screen" style="min-height:calc(var(--u) * 50);border:1px solid var(--border);border-radius:var(--radius)"><span class="badge">Centered</span></div>`,
      ),
    ].join("");

    const api = `
      <div class="stack" style="gap:var(--spacing-3)">
        <p class="detail">API</p>
        <p class="caption">Center es una primitiva de layout CSS-only (utility) para centrar contenido en ambos ejes.</p>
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
              ${apiRow("Base", "center", "Centra contenido con <code>display:grid; place-items:center; min-width:0</code>.")}
              ${apiRow("Modificador", "center-screen", "Agrega <code>min-height: 100dvh</code> para centrar en viewport.")}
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
