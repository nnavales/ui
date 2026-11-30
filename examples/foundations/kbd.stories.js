import { view } from "../view.js";
// Foundations/Kbd — CSS-only inline keyboard key.


export default {
 title: "Foundations/Kbd",
};

export const Default = { render: () => view(`<kbd class="kbd">K</kbd>`) };

export const Shortcut = {
 render: () => view(`<span class="group"><kbd class="kbd">⌘</kbd><kbd class="kbd">K</kbd></span>`),
};

export const InSentence = {
 render: () => view(`<span class="detail">Press <kbd class="kbd">Enter</kbd> to continue.</span>`),
};

export const Gallery = {
 render: () =>
 view(
 [
 `<kbd class="kbd">A</kbd>`,
 `<kbd class="kbd">Esc</kbd>`,
 `<span class="group"><kbd class="kbd">Ctrl</kbd><kbd class="kbd">Shift</kbd><kbd class="kbd">P</kbd></span>`,
 `<span class="detail">Toggle with <kbd class="kbd">Space</kbd></span>`,
 ].join(""),
 "display:flex;flex-wrap:wrap;gap:calc(var(--u) * 4);align-items:center;padding:calc(var(--u) * 4)",
 ),
};
