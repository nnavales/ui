import { Toast } from "ui-library";
const show = (canvasElement, options) => {
  const id = Toast.add({ duration: 0, ...options });
  if (canvasElement.__storyToastIds) canvasElement.__storyToastIds.push(id);
};

const renderToast = (title, description) => () => {
  const root = document.createElement("div");
  root.className = "field";
  root.style.maxWidth = "360px";
  root.innerHTML = `
    <p class="field-title">${title}</p>
    <p class="field-description">${description} The toast is added by the story's play function and closed on cleanup.</p>`;
  return root;
};

export default {
  title: "Forms/Toast",
  beforeEach: ({ canvasElement }) => {
    canvasElement.__storyToastIds = [];
    return () => {
      (canvasElement.__storyToastIds || []).forEach((id) => Toast.close(id));
      delete canvasElement.__storyToastIds;
    };
  },
};

export const Success = {
  render: renderToast("Success", "A confirmation toast."),
  play: ({ canvasElement }) =>
    show(canvasElement, {
      type: "success",
      title: "Changes saved",
      description: "Your profile has been updated.",
    }),
};

export const Info = {
  render: renderToast("Info", "An informational toast."),
  play: ({ canvasElement }) =>
    show(canvasElement, {
      type: "info",
      title: "New version available",
      description: "Reload to pick up the latest changes.",
    }),
};

export const Warning = {
  render: renderToast("Warning", "A warning toast."),
  play: ({ canvasElement }) =>
    show(canvasElement, {
      type: "warning",
      title: "Storage almost full",
      description: "Remove a few files to free up space.",
    }),
};

export const Error = {
  render: renderToast("Error", "An error toast with alert semantics."),
  play: ({ canvasElement }) =>
    show(canvasElement, {
      type: "error",
      title: "Upload failed",
      description: "Check your connection and try again.",
    }),
};

export const WithAction = {
  render: renderToast("With action", "A toast with an action button."),
  play: ({ canvasElement }) =>
    show(canvasElement, {
      type: "info",
      title: "Message archived",
      description: "It can still be restored.",
      actionProps: { children: "Undo", onClick: () => {} },
    }),
};

export const Gallery = {
  render: renderToast("Gallery", "All toast types at once."),
  play: ({ canvasElement }) => {
    show(canvasElement, { type: "success", title: "Saved", description: "Everything is up to date." });
    show(canvasElement, { type: "info", title: "Tip", description: "Press ⌘K to search commands." });
    show(canvasElement, { type: "warning", title: "Warning", description: "Session expires soon." });
    show(canvasElement, { type: "error", title: "Error", description: "Could not sync changes." });
    show(canvasElement, {
      type: "info",
      title: "Archived",
      actionProps: { children: "Undo", onClick: () => {} },
    });
  },
};
