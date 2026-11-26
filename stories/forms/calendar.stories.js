import { Calendar } from "ui-library";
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

const renderCalendar = (options) => () => {
  const root = calendar(options);
  Calendar.init(root);
  return root;
};

export default {
  title: "Forms/Calendar",
};

export const Basic = {
  render: renderCalendar({}),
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
      <div><p class="field-title">Spanish, Monday start</p><div data-specimen></div></div>
      <div><p class="field-title">Min / max</p><div data-specimen></div></div>`;
    const hosts = root.querySelectorAll("[data-specimen]");
    hosts[0].append(calendar({}));
    hosts[1].append(calendar({ locale: "es", weekStart: 1 }));
    hosts[2].append(calendar({ min: "2026-11-05", max: "2026-11-20" }));
    Calendar.init(root);
    return root;
  },
};
