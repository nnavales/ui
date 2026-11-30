import { view } from "../view.js";
// Foundations/Container — CSS-only width constraint, centered with auto margins.


const body = (label) =>
 `<div style="padding:calc(var(--u) * 4);background:var(--surface);border-radius:var(--radius);text-align:center">${label}</div>`;

export default {
 title: "Foundations/Container",
};

export const Default = { render: () => view(`<div class="container">${body("Default container")}</div>`, "width:calc(var(--u) * 160)") };

export const CustomWidth = {
 render: () =>
 view(`<div class="container" style="--width:calc(var(--u) * 80)">${body("calc(var(--u) * 80) max width")}</div>`, "width:calc(var(--u) * 160)"),
};

export const Gallery = {
 render: () =>
 view(
 [
 `<div class="stack"><span class="caption">Default (--width)</span><div class="container">${body("Centered content")}</div></div>`,
 `<div class="stack"><span class="caption">calc(var(--u) * 80)</span><div class="container" style="--width:calc(var(--u) * 80)">${body("calc(var(--u) * 80) content")}</div></div>`,
 ].join(""),
 "display:flex;flex-direction:column;gap:calc(var(--u) * 6);padding:calc(var(--u) * 4);width:100%",
 ),
};
