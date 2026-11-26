import { Icons, Modal } from "ui-library";
let uid = 0;
let activeHost = null;

const modal = ({ centered = false, destructive = false, autofocus = false } = {}) => {
  const root = document.createElement("div");
  const id = `modal-story-${++uid}`;
  const classes = ["dialog", centered ? "dialog-centered" : "", destructive ? "dialog-destructive" : ""]
    .filter(Boolean)
    .join(" ");

  root.innerHTML = `
    <button class="btn" type="button" data-modal-open="${id}">Open dialog</button>
    <div class="${classes}" data-modal id="${id}" role="dialog" aria-modal="true" aria-labelledby="${id}-title">
      <div class="dialog-header">
        ${destructive ? '<span class="dialog-icon" data-icon="alertTriangle"></span>' : ""}
        <h2 class="dialog-title" id="${id}-title">${destructive ? "Delete project" : "Confirm changes"}</h2>
        <p class="dialog-description">${
          destructive
            ? "This action cannot be undone. The project and its data will be permanently removed."
            : "Review the details before applying these changes to your workspace."
        }</p>
      </div>
      <div class="dialog-content">
        <div class="field">
          <label class="label" for="${id}-input">Confirmation</label>
          <input class="input input-secondary" id="${id}-input" type="text" placeholder="Type a note"${
            autofocus ? " autofocus" : ""
          }>
        </div>
      </div>
      <div class="dialog-footer">
        <button class="btn btn-ghost" type="button" data-modal-close>Cancel</button>
        <button class="btn ${destructive ? "btn-destructive" : "btn-action"}" type="button" data-modal-close>
          ${destructive ? "Delete project" : "Save changes"}
        </button>
      </div>
    </div>`;
  return root;
};

const renderModal = (options) => () => {
  const root = modal(options);
  activeHost = root.querySelector("[data-modal]");
  Icons.hydrate(root);
  Modal.init(root);
  return root;
};

export default {
  title: "Forms/Modal",
  parameters: { layout: "fullscreen" },
  beforeEach: ({ canvasElement }) => () => {
    const host = canvasElement.__storyModalHost || activeHost;
    if (host) {
      Modal.destroy(host);
      delete canvasElement.__storyModalHost;
      activeHost = null;
    }
  },
  play: ({ canvasElement }) => {
    const host = canvasElement.querySelector("[data-modal]");
    const trigger = canvasElement.querySelector("[data-modal-open]");
    canvasElement.__storyModalHost = host;
    Modal.open(host, trigger);
  },
};

export const Basic = {
  render: renderModal({}),
};

export const Centered = {
  render: renderModal({ centered: true }),
};

export const Destructive = {
  render: renderModal({ destructive: true }),
};

export const Autofocus = {
  render: renderModal({ autofocus: true }),
};
