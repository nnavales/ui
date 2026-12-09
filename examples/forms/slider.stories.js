import { Slider } from "ui-library";

const apiRow = (type, value, description) =>
  `<tr>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border);white-space:nowrap"><code>${type}</code></td>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border)"><code>${value}</code></td>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border);color:var(--muted-foreground)">${description}</td>
  </tr>`;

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

const slider = ({ id, label, value = 35, min, max, orientation, disabled = false } = {}) => {
  const field = document.createElement("div");
  field.className = "field";
  field.style.maxWidth = "calc(var(--u) * 75)";

  const labelEl = document.createElement("label");
  labelEl.className = "label";
  labelEl.htmlFor = id;
  labelEl.textContent = label;

  const control = document.createElement("div");
  control.className = "slider";
  control.id = id;
  control.setAttribute("aria-label", label);
  control.dataset.value = String(value);
  if (min !== undefined) control.dataset.min = String(min);
  if (max !== undefined) control.dataset.max = String(max);
  if (orientation === "vertical") control.setAttribute("aria-orientation", "vertical");
  if (disabled) control.setAttribute("aria-disabled", "true");

  field.append(labelEl, control);
  return { field, control };
};

export default {
  title: "Forms/Slider",
};

export const Overview = {
  render: () => {
    const root = document.createElement("div");
    root.style.display = "flex";
    root.style.flexDirection = "column";
    root.style.gap = "calc(var(--u) * 4)";
    root.style.padding = "calc(var(--u) * 4)";
    root.style.maxWidth = "calc(var(--u) * 120)";

    const examples = document.createElement("div");
    examples.style.display = "grid";
    examples.style.gridTemplateColumns = "repeat(auto-fit, minmax(min(calc(var(--u) * 60), 100%), 1fr))";
    examples.style.gap = "calc(var(--u) * 4)";
    examples.style.alignItems = "start";

    const single = slider({ id: "slider-single", label: "Volume", value: 35 });
    const range = slider({ id: "slider-range", label: "Range", value: "20,80" });
    const multi = slider({ id: "slider-multi", label: "Multi", value: "10,40,70,90" });
    const disabled = slider({ id: "slider-disabled", label: "Disabled", value: 40, disabled: true });
    const stepped = slider({ id: "slider-stepped", label: "Rating", value: 4, min: 0, max: 10 });
    const steppedDesc = document.createElement("p");
    steppedDesc.className = "field-description";
    steppedDesc.textContent = "Arrow keys: 1% del rango. Page Up/Down: 10%.";
    stepped.field.append(steppedDesc);

    const verticalWrap = document.createElement("div");
    verticalWrap.style.display = "flex";
    verticalWrap.style.alignItems = "flex-end";
    verticalWrap.style.gap = "calc(var(--u) * 4)";
    verticalWrap.style.height = "calc(var(--u) * 45)";
    const vertical = slider({ id: "slider-vertical", label: "Vertical", value: 60, orientation: "vertical" });
    vertical.control.style.height = "calc(var(--u) * 40)";
    verticalWrap.append(vertical.field);

    examples.append(
      cell("Single", single.field),
      cell("Range", range.field),
      cell("Multi (4 thumbs)", multi.field),
      cell("Disabled", disabled.field),
      cell("Stepped range", stepped.field),
      cell("Vertical", verticalWrap),
    );

    const api = document.createElement("div");
    api.innerHTML = `
      <div class="stack" style="gap:var(--spacing-3)">
        <p class="detail">API</p>
        <p class="caption">Slider crea track/fill/thumbs en <code>init()</code>. Medir layout antes de init si se inserta dinámicamente (ej. <code>requestAnimationFrame</code>).</p>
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
              ${apiRow("Base", ".slider", "Contenedor del slider.")}
              ${apiRow("Data", "data-value / data-min / data-max", "Valor inicial, mínimo y máximo.")}
              ${apiRow("Atributo", 'aria-orientation="vertical"', "Orientación vertical.")}
              ${apiRow("Atributo", 'aria-disabled="true"', "Deshabilita interacción.")}
              ${apiRow("JS", "Slider.init/of/destroy", "Ciclo de vida.")}
              ${apiRow("Controller", "getValue() / setValue(next)", "Lee/escribe valores. <code>getValues/setValues</code> quedan como alias.")}
              ${apiRow("Evento", "sliderchange", "Detail: <code>{ values: number[] }</code>.")}
            </tbody>
          </table>
        </div>
      </div>`;

    root.append(examples, api);

    requestAnimationFrame(() => {
      Slider.init(root);
    });

    return root;
  },
};
