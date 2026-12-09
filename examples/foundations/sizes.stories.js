import { view } from "../view.js";

const SIZES = [
  ["sm", "Small"],
  ["", "Default"],
  ["lg", "Large"],
];

const cls = (base, size) => `${base}${size ? ` ${base}-${size}` : ""}`;
const variants = (render) => SIZES.map(([size, label]) => render(size, label)).join("");
const cell = (label, markup) =>
  `<div class="stack" style="gap:var(--spacing-2);min-width:0"><span class="caption">${label}</span>${markup}</div>`;

const buttonSizes = variants((size, label) => cell(label, `<button class="${cls("btn", size)}" type="button">Button</button>`));
const inputSizes = variants((size, label) =>
  cell(label, `<input class="${cls("input", size)}" value="${label}" aria-label="${label}">`),
);
const nativeSelectSizes = variants((size, label) =>
  cell(
    label,
    `<div class="native-select-wrapper"><select class="${cls("native-select", size)}" aria-label="${label}"><option>${label}</option></select></div>`,
  ),
);
const selectSizes = variants((size, label) =>
  cell(
    label,
    `<div class="${cls("select", size)}"><button class="select-trigger" type="button"><span class="select-value">${label}</span></button></div>`,
  ),
);
const comboboxSizes = variants((size, label) =>
  cell(
    label,
    `<div class="${cls("combobox", size)}"><input class="input combobox-input" value="${label}" aria-label="${label}"><div class="combobox-content"><div class="combobox-list"></div></div></div>`,
  ),
);
const datePickerSizes = variants((size, label) =>
  cell(
    label,
    `<div class="${cls("date-picker", size)}"><button class="btn date-picker-trigger" type="button" aria-expanded="false"><span class="date-picker-value">${label}</span></button></div>`,
  ),
);
const toggleGroupSizes = variants((size, label) =>
  cell(
    label,
    `<div class="${cls("toggle-group", size)}"><button class="toggle-group-item" type="button" aria-pressed="true">${label}</button><button class="toggle-group-item" type="button" aria-pressed="false">Other</button></div>`,
  ),
);
const textareaSizes = variants((size, label) =>
  cell(label, `<textarea class="${cls("textarea", size)}" aria-label="${label}">${label}</textarea>`),
);
const tabsSizes = variants((size, label) =>
  cell(
    label,
    `<div class="${cls("tabs", size)}"><div class="tabs-list"><button class="tabs-trigger" type="button" aria-selected="true">One</button><button class="tabs-trigger" type="button" aria-selected="false">Two</button></div></div>`,
  ),
);
const avatarSizes = variants((size, label) => cell(label, `<span class="${cls("avatar", size)}" aria-label="${label}">${label[0]}</span>`));
const spinnerSizes = variants((size, label) => cell(label, `<span class="${cls("spinner", size)}" aria-hidden="true"></span>`));

const section = (title, markup) =>
  `<section class="stack" style="gap:var(--spacing-3);width:100%"><h3 class="heading-2">${title}</h3><div class="grid" style="--grid-min:180px">${markup}</div></section>`;

const alignedRows = SIZES.map(([size, label]) => {
  const suffix = size ? `-${size}` : "";
  return `
    <div class="cluster" style="align-items:center">
      <span class="caption">${label}</span>
      <button class="btn${suffix ? ` btn${suffix}` : ""}" type="button">Button</button>
      <input class="input${suffix ? ` input${suffix}` : ""}" value="Input" aria-label="Input" style="width:140px">
      <div class="select${suffix ? ` select${suffix}` : ""}" style="width:140px"><button class="select-trigger" type="button"><span class="select-value">Select</span></button></div>
    </div>`;
}).join("");

export default { title: "Foundations/Sizes" };

export const Overview = {
  render: () =>
    view(
      [
        section("Button", buttonSizes),
        section("Input", inputSizes),
        section("NativeSelect", nativeSelectSizes),
        section("Select", selectSizes),
        section("Combobox", comboboxSizes),
        section("DatePicker", datePickerSizes),
        section("ToggleGroup", toggleGroupSizes),
        section("Textarea", textareaSizes),
        section("Tabs", tabsSizes),
        section("Avatar", avatarSizes),
        section("Spinner", spinnerSizes),
        section("Button + Input + Select, aligned", `<div class="stack" style="gap:var(--spacing-3);width:100%">${alignedRows}</div>`),
      ].join(""),
      "display:flex;flex-direction:column;gap:calc(var(--u) * 8);width:100%",
    ),
};
