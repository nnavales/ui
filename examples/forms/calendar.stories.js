import { Calendar } from "ui-library";

const calendar = ({ value = "2026-11-15", min, max } = {}) => {
  const root = document.createElement("div");
  root.className = "calendar-basic";
  root.dataset.calendar = "";
  if (value) root.dataset.value = value;
  if (min) root.dataset.min = min;
  if (max) root.dataset.max = max;
  return root;
};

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
  title: "Forms/Calendar",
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
    examples.append(
      cell("Basic", calendar({})),
      cell("Min / max", calendar({ min: "2026-11-05", max: "2026-11-20" })),
    );

    const api = document.createElement("div");
    api.innerHTML = `
      <div class="stack" style="gap:var(--spacing-3)">
        <p class="detail">API</p>
        <p class="caption">Calendar JS. El host recibe el calendario renderizado; locale desde <code>lang</code> (default <code>en-US</code>). Semana empieza en lunes.</p>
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
              ${apiRow("Host", "data-calendar / calendar-basic", "Contenedor que Calendar inicializa.")}
              ${apiRow("Input", "data-value", "Fecha seleccionada inicial (YYYY-MM-DD).")}
              ${apiRow("Input", "data-min / data-max", "Rango permitido.")}
              ${apiRow("Evento", "calendarchange", "Selección. Detalle: <code>{ value: string }</code> (YYYY-MM-DD).")}
              ${apiRow("Evento", "calendarnavigate", "Cambio de mes/año. Detalle: <code>{ view: Date }</code>.")}
              ${apiRow("Evento", "calendarhover", "Hover sobre un día. Detalle: <code>{ value: Date | null }</code>.")}
              ${apiRow("Evento", "calendarfocusmove", "Navegación por teclado. Detalle: <code>{ value: Date }</code>.")}
              ${apiRow("JS API", "Calendar.init/of/destroy", "Ciclo de vida. La inicialización es explícita.")}
              ${apiRow("Controller", "getValue / setValue / destroy", "Lee/escribe la fecha seleccionada o destruye la instancia.")}
            </tbody>
          </table>
        </div>
      </div>`;

    root.append(examples, api);
    Calendar.init(root);
    return root;
  },
};
