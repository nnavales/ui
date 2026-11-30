import { view } from "../view.js";
// Foundations/Spacer — CSS-only flexible empty space in flex layouts.


const cell = (label, markup) =>
 `<div class="stack" style="padding:calc(var(--u) * 2.5);border:1px solid var(--border);border-radius:var(--radius);width:calc(var(--u) * 65)">` +
 `<span class="caption">${label}</span>${markup}</div>`;

const pair = (cls = "") =>
 `<div class="group" style="width:100%"><button class="btn">Start</button><span class="spacer${cls ?" " + cls : ""}"></span><button class="btn">End</button></div>`;

export default {
 title: "Foundations/Spacer",
};

export const Default = { render: () => view(pair(), "width:calc(var(--u) * 90)") };

export const Gallery = {
  render: () => view(cell("Default", pair()), "display:flex;flex-wrap:wrap;gap:calc(var(--u) * 4);padding:calc(var(--u) * 4)"),
};
