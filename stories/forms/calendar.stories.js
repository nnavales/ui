const calendar = ({ value = "2026-11-15", locale = "en", weekStart, min, max } = {}) => {
  const root = document.createElement("div");
  root.className = "calendar-basic";
  root.dataset.calendar = "";
  if (value) root.dataset.value = value;
  if (locale !== "en") root.dataset.locale = locale;
  if (weekStart !== undefined) root.dataset.weekStart = String(weekStart);
  if (min) root.dataset.min = min;
  if (max) root.dataset.max = max;
  return root;
};

// Calendar.init() only mounts single-select hosts. Range selection is a
// Calendar.mount() setting, so the range story uses that public API.
const rangeCalendar = () => {
  const root = document.createElement("div");
  root.className = "calendar-basic";
  const controller = window.Calendar.mount(root, { mode: "range", label: "Select dates" });
  controller.render({
    view: new Date(2026, 10, 1),
    selected: { start: new Date(2026, 10, 5), end: new Date(2026, 10, 12) },
  });
  return root;
};

const renderCalendar = (options) => () => {
  const root = calendar(options);
  window.Calendar.init(root);
  return root;
};

export default {
  title: "Forms/Calendar",
};

export const Basic = {
  render: renderCalendar({}),
};

export const Range = {
  render: () => {
    const root = rangeCalendar();
    window.Calendar.init(root);
    return root;
  },
};

export const Locale = {
  render: renderCalendar({ locale: "es", weekStart: 1 }),
};

export const MinMax = {
  render: renderCalendar({ min: "2026-11-05", max: "2026-11-20" }),
};

export const Gallery = {
  render: () => {
    const root = document.createElement("div");
    root.className = "field-group";
    root.style.cssText = "display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:24px";
    root.innerHTML = `
      <div><p class="field-title">Basic</p><div data-specimen></div></div>
      <div><p class="field-title">Range</p><div data-specimen></div></div>
      <div><p class="field-title">Spanish, Monday start</p><div data-specimen></div></div>
      <div><p class="field-title">Min / max</p><div data-specimen></div></div>`;
    const hosts = root.querySelectorAll("[data-specimen]");
    hosts[0].append(calendar({}));
    hosts[1].append(rangeCalendar());
    hosts[2].append(calendar({ locale: "es", weekStart: 1 }));
    hosts[3].append(calendar({ min: "2026-11-05", max: "2026-11-20" }));
    window.Calendar.init(root);
    return root;
  },
};
