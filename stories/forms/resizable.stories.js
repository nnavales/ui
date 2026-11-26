const panel = (label, size, style = "") =>
  `<div class="resizable-panel" data-size="${size}" style="padding:16px;display:flex;align-items:center;justify-content:center;${style}">${label}</div>`;

const handle = () => '<div class="resizable-handle resizable-handle-visible"></div>';

const resizable = ({ vertical = false, nested = false } = {}) => {
  const root = document.createElement("div");
  root.className = `resizable-group${vertical ? " resizable-vertical" : ""}`;
  root.style.height = vertical ? "260px" : "180px";

  if (nested) {
    root.innerHTML = `${panel("Left", 35)}${handle()}
      <div class="resizable-panel" data-size="65" style="padding:8px">
        <div class="resizable-group resizable-vertical" style="height:100%">
          ${panel("Top", 40)}${handle()}${panel("Bottom", 60)}
        </div>
      </div>`;
  } else {
    root.innerHTML = `${panel("Left", 35)}${handle()}${panel("Right", 65)}`;
  }
  return root;
};

const renderResizable = (options) => () => {
  const root = resizable(options);
  window.Resizable.init(root);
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

export const Nested = {
  render: renderResizable({ nested: true }),
};

export const Gallery = {
  render: () => {
    const root = document.createElement("div");
    root.className = "field-group";
    const variants = [
      ["Horizontal", {}],
      ["Vertical", { vertical: true }],
      ["Nested", { nested: true }],
    ];
    root.innerHTML = variants
      .map(([title]) => `<div><p class="field-title">${title}</p><div data-specimen></div></div>`)
      .join("");
    root.querySelectorAll("[data-specimen]").forEach((host, index) => {
      host.append(resizable(variants[index][1]));
    });
    window.Resizable.init(root);
    return root;
  },
};
