import { Tabs } from "ui-library";
const labels = ["Overview", "Activity", "Settings"];

const tabs = ({ variant = "", active = 0, disabled = -1 } = {}) => {
  const root = document.createElement("div");
  root.className = `tabs ${variant}`.trim();
  root.innerHTML = `
    <div class="tabs-list" aria-label="Account sections">
      ${labels
        .map(
          (label, index) => `
            <button class="tabs-trigger" type="button" data-value="tab-${index}"${
              index === active ? " data-active" : ""
            }${index === disabled ? " disabled" : ""}>${label}</button>`
        )
        .join("")}
    </div>
    ${labels
      .map(
        (label, index) => `
          <div class="tabs-content" data-value="tab-${index}"${
            index === active ? " data-active" : ""
          }><p>${label} panel content.</p></div>`
      )
      .join("")}`;
  return root;
};

const renderTabs = (options) => () => {
  const root = tabs(options);
  Tabs.init(root);
  return root;
};

export default {
  title: "Forms/Tabs",
};

export const Default = {
  render: renderTabs({}),
};

export const Line = {
  render: renderTabs({ variant: "tabs-line" }),
};

export const LineFull = {
  render: renderTabs({ variant: "tabs-line tabs-line-full" }),
};

export const Plain = {
  render: renderTabs({ variant: "tabs-plain" }),
};

export const Vertical = {
  render: renderTabs({ variant: "tabs-vertical" }),
};

export const Disabled = {
  render: renderTabs({ disabled: 2 }),
};

export const ActiveTab = {
  render: renderTabs({ active: 2 }),
};

export const Gallery = {
  render: () => {
    const root = document.createElement("div");
    root.className = "field-group";
    const variants = [
      ["Default", {}],
      ["Line", { variant: "tabs-line" }],
      ["Line, full width", { variant: "tabs-line tabs-line-full" }],
      ["Plain", { variant: "tabs-plain" }],
      ["Vertical", { variant: "tabs-vertical" }],
      ["Disabled tab", { disabled: 2 }],
      ["Third tab active", { active: 2 }],
    ];
    root.innerHTML = variants
      .map(([title]) => `<div><p class="field-title">${title}</p><div data-specimen></div></div>`)
      .join("");
    root.querySelectorAll("[data-specimen]").forEach((host, index) => {
      host.append(tabs(variants[index][1]));
    });
    Tabs.init(root);
    return root;
  },
};
