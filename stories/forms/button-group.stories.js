import { ButtonGroup } from "ui-library";
const buttonGroup = ({ vertical = false, separator = false, text = false, pressed = -1 } = {}) => {
  const root = document.createElement("div");
  root.className = `btn-group${vertical ? " btn-group-vertical" : ""}`;
  root.setAttribute("role", "group");
  root.setAttribute("aria-label", "Text alignment");

  const button = (label, index, value) =>
    `<button class="btn" type="button" data-value="${value}"${
      index === pressed ? ' aria-pressed="true"' : ""
    }>${label}</button>`;

  root.innerHTML = [
    button("Left", 0, "left"),
    button("Center", 1, "center"),
    separator ? '<span class="btn-group-separator" role="separator"></span>' : "",
    button("Right", 2, "right"),
    text ? '<span class="btn-group-text">Align</span>' : "",
  ].join("");
  return root;
};

const renderGroup = (options) => () => {
  const root = buttonGroup(options);
  ButtonGroup.init(root);
  return root;
};

export default {
  title: "Forms/ButtonGroup",
};

export const Horizontal = {
  render: renderGroup({}),
};

export const Vertical = {
  render: renderGroup({ vertical: true }),
};

export const Separator = {
  render: renderGroup({ separator: true }),
};

export const WithText = {
  render: renderGroup({ text: true }),
};

export const Pressed = {
  render: renderGroup({ pressed: 1 }),
};

export const Gallery = {
  render: () => {
    const root = document.createElement("div");
    root.className = "field-group";
    const variants = [
      ["Horizontal", {}],
      ["Vertical", { vertical: true }],
      ["With separator", { separator: true }],
      ["With static text", { text: true }],
      ["Pressed button", { pressed: 1 }],
    ];
    root.innerHTML = variants
      .map(([title]) => `<div><p class="field-title">${title}</p><div data-specimen></div></div>`)
      .join("");
    root.querySelectorAll("[data-specimen]").forEach((host, index) => {
      host.append(buttonGroup(variants[index][1]));
    });
    ButtonGroup.init(root);
    return root;
  },
};
