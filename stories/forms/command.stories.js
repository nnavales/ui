import { Command, Icons } from "ui-library";
const command = ({ grouped = false, disabled = false, empty = false } = {}) => {
  const root = document.createElement("div");
  root.className = "command";
  root.style.width = "360px";

  const item = (value, label, shortcut, isDisabled = false) => `
    <div class="command-item" data-value="${value}"${
      isDisabled ? " data-disabled" : ""
    }>
      <span class="command-item-icon" data-icon="copy"></span>
      <span>${label}</span>
      ${shortcut ? `<span class="command-shortcut"><span class="kbd">${shortcut}</span></span>` : ""}
    </div>`;

  const body = empty
    ? '<div class="command-empty">No matching commands.</div>'
    : grouped
      ? `<div class="command-group">
          <div class="command-label">File</div>
          ${item("new-file", "New file", "⌘N")}
          ${item("open-file", "Open file", "⌘O", disabled)}
        </div>
        <div class="command-group">
          <div class="command-label">View</div>
          ${item("toggle-sidebar", "Toggle sidebar", "⌘B")}
        </div>`
      : `${item("new-file", "New file", "⌘N")}
         ${item("open-file", "Open file", "⌘O", disabled)}
         ${item("toggle-sidebar", "Toggle sidebar", "⌘B")}`;

  root.innerHTML = `
    <div class="command-search">
      <span class="command-search-icon" data-icon="search"></span>
      <input class="command-input input" type="text" placeholder="Type a command..." aria-label="Command">
    </div>
    <div class="command-list">${body}</div>
    <div class="command-footer">
      <span class="command-footer-hint"><span class="kbd">↑</span><span class="kbd">↓</span> to navigate</span>
      <span class="command-footer-hint"><span class="kbd">↵</span> to select</span>
    </div>`;
  return root;
};

const renderCommand = (options) => () => {
  const root = command(options);
  Icons.hydrate(root);
  Command.init(root);
  return root;
};

export default {
  title: "Forms/Command",
};

export const Default = {
  render: renderCommand({}),
};

export const Grouped = {
  render: renderCommand({ grouped: true }),
};

export const Disabled = {
  render: renderCommand({ disabled: true }),
};

export const Empty = {
  render: renderCommand({ empty: true }),
};

export const Gallery = {
  render: () => {
    const root = document.createElement("div");
    root.className = "field-group";
    const variants = [
      ["Default", {}],
      ["Grouped", { grouped: true }],
      ["Disabled item", { disabled: true }],
      ["Empty", { empty: true }],
    ];
    root.innerHTML = variants
      .map(([title]) => `<div><p class="field-title">${title}</p><div data-specimen></div></div>`)
      .join("");
    root.querySelectorAll("[data-specimen]").forEach((host, index) => {
      host.append(command(variants[index][1]));
    });
    Icons.hydrate(root);
    Command.init(root);
    return root;
  },
};
