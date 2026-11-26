// Foundations/Kbd — CSS-only inline keyboard key.

const view = (html, style = "") => {
  const root = document.createElement("div");
  if (style) root.setAttribute("style", style);
  root.innerHTML = html.trim();
  return root;
};

export default {
  title: "Foundations/Kbd",
  parameters: { layout: "centered" },
};

export const Default = { render: () => view(`<kbd class="kbd">K</kbd>`) };

export const Shortcut = {
  render: () => view(`<span class="group"><kbd class="kbd">⌘</kbd><kbd class="kbd">K</kbd></span>`),
};

export const InSentence = {
  render: () => view(`<span style="font-size:var(--text-sm)">Press <kbd class="kbd">Enter</kbd> to continue.</span>`),
};

export const Gallery = {
  render: () =>
    view(
      [
        `<kbd class="kbd">A</kbd>`,
        `<kbd class="kbd">Esc</kbd>`,
        `<span class="group"><kbd class="kbd">Ctrl</kbd><kbd class="kbd">Shift</kbd><kbd class="kbd">P</kbd></span>`,
        `<span style="font-size:var(--text-sm)">Toggle with <kbd class="kbd">Space</kbd></span>`,
      ].join(""),
      "display:flex;flex-wrap:wrap;gap:16px;align-items:center;padding:16px",
    ),
  parameters: { layout: "fullscreen" },
};
