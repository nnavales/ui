import { DatePicker, Icons } from "ui-library";
const datePicker = ({ mode = "single", presets = false, secondary = false, locale = "en" } = {}) => {
  const root = document.createElement("div");
  root.className = "field";
  root.style.maxWidth = "320px";

  const attributes = [
    'data-date-picker=""',
    `data-mode="${mode}"`,
    `data-locale="${locale}"`,
    'data-label="Choose a date"',
    mode === "single" ? 'data-value="2026-11-15"' : 'data-start="2026-11-10" data-end="2026-11-16"',
    presets ? "data-presets" : "",
  ]
    .filter(Boolean)
    .join(" ");

  root.innerHTML = `
    <p class="field-title">${mode === "range" ? "Date range" : "Date"}</p>
    <div class="date-picker popover${secondary ? " date-picker-secondary" : ""}" ${attributes}>
      <button class="btn date-picker-trigger" type="button" data-picker-trigger aria-expanded="false">
        <span class="date-picker-value" data-picker-value></span>
      </button>
      <div class="popover-content date-picker-content" data-picker-content>
        <div class="date-picker-layout">
          ${presets ? '<div class="date-picker-presets" data-picker-presets></div>' : ""}
          <div class="date-picker-main"><div class="calendar-basic" data-picker-calendar></div></div>
        </div>
      </div>
    </div>`;
  return root;
};

const openOnPlay = ({ canvasElement }) => {
  const host = canvasElement.querySelector("[data-date-picker]");
  if (host) DatePicker.open(host);
};

const renderDatePicker = (options) => () => {
  const root = datePicker(options);
  Icons.hydrate(root);
  DatePicker.init(root);
  return root;
};

export default {
  title: "Forms/DatePicker",
};

export const Default = {
  render: renderDatePicker({}),
  play: openOnPlay,
};

export const Range = {
  render: renderDatePicker({ mode: "range" }),
  play: openOnPlay,
};

export const Presets = {
  render: renderDatePicker({ mode: "range", presets: true }),
  play: openOnPlay,
};

export const Spanish = {
  render: renderDatePicker({ locale: "es" }),
  play: openOnPlay,
};

// Same layout with inverted tones: the panel and calendar use `bg`, and the
// month/year selectors switch to `surface` to keep the same contrast.
export const Secondary = {
  render: renderDatePicker({ secondary: true }),
  play: openOnPlay,
};

export const Gallery = {
  render: () => {
    const root = document.createElement("div");
    root.className = "field-group";
    const variants = [
      ["Default", {}],
      ["Range", { mode: "range" }],
      ["Presets", { mode: "range", presets: true }],
      ["Spanish", { locale: "es" }],
      ["Secondary", { secondary: true }],
    ];
    root.innerHTML = variants
      .map(([title]) => `<div><p class="field-title">${title}</p><div data-specimen></div></div>`)
      .join("");
    root.querySelectorAll("[data-specimen]").forEach((host, index) => {
      host.append(datePicker(variants[index][1]));
    });
    Icons.hydrate(root);
    DatePicker.init(root);
    return root;
  },
};
