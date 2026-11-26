import { Resizable } from "ui-library";
const panel = (label, size, style = "") =>
  `<div class="resizable-panel" data-size="${size}" style="padding:16px;display:flex;align-items:center;justify-content:center;${style}">${label}</div>`;

const handle = () => '<div class="resizable-handle resizable-handle-visible"></div>';

const resizable = ({ vertical = false } = {}) => {
  const root = document.createElement("div");
  root.className = `resizable-group${vertical ? " resizable-vertical" : ""}`;
  root.style.height = vertical ? "260px" : "180px";
  root.innerHTML = `${panel("Left", 35)}${handle()}${panel("Right", 65)}`;
  return root;
};

const renderResizable = (options) => () => {
  const root = resizable(options);
  Resizable.init(root);
  return root;
};

export default {
  title: "Forms/Resizable",
};

export const Horizontal = {
  render: renderResizable({}),
};

export const Vertical = {
  render: renderResizable({ vertical: true }),
};

export const Gallery = {
  render: () => {
    const root = document.createElement("div");
    root.className = "field-group";
    const variants = [
      ["Horizontal", {}],
      ["Vertical", { vertical: true }],
    ];
    root.innerHTML = variants
      .map(([title]) => `<div><p class="field-title">${title}</p><div data-specimen></div></div>`)
      .join("");
    root.querySelectorAll("[data-specimen]").forEach((host, index) => {
      host.append(resizable(variants[index][1]));
    });
    Resizable.init(root);
    return root;
  },
};
