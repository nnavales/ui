import { Progress } from "ui-library";
// Foundations/Progress — Progress.init(root) reads the value/max attributes and
// renders .progress-value; the wrapper exposes setValue/getValue.

const view = (html, style = "") => {
 const root = document.createElement("div");
 if (style) root.setAttribute("style", style);
 root.innerHTML = html.trim();
 Progress.init(root);
 return root;
};

const cell = (label, markup) =>
 `<div style="display:flex;flex-direction:column;gap:calc(var(--u) * 2);padding:calc(var(--u) * 3);border:1px solid var(--border);border-radius:var(--radius);width:calc(var(--u) * 75)">` +
 `<span style="font-size:calc(var(--u) * 2.75);color:var(--muted-foreground)">${label}</span>${markup}</div>`;

const progress = ({ value = 45, max = 100, secondary = false, label = "Upload progress" }) =>
 `<div class="progress-wrapper"><div class="progress-header"><span class="progress-label">${label}</span><span class="progress-value"></span></div>` +
 `<progress class="progress${secondary ?" progress-secondary" : ""}" value="${value}" max="${max}"></progress></div>`;

export default {
 title: "Foundations/Progress",
 parameters: { layout: "centered" },
};

export const Default = { render: () => view(progress({}), "width:calc(var(--u) * 80)") };
export const Secondary = { render: () => view(progress({ secondary: true, value: 70 }), "width:calc(var(--u) * 80)") };
export const Empty = { render: () => view(progress({ value: 0, label: "Not started" }), "width:calc(var(--u) * 80)") };
export const Complete = { render: () => view(progress({ value: 100, label: "Complete" }), "width:calc(var(--u) * 80)") };
export const Interactive = {
 render: () => {
 const root = view(progress({ value: 25 }), "display:flex;flex-direction:column;gap:calc(var(--u) * 3);width:calc(var(--u) * 80)");
 const wrapper = root.querySelector(".progress-wrapper");
 const buttons = document.createElement("div");
 buttons.className = "group";
 [0, 50, 100].forEach((value) => {
 const button = document.createElement("button");
 button.className = "btn ";
 button.textContent = `Set ${value}`;
 button.addEventListener("click", () => wrapper.setValue(value));
 buttons.appendChild(button);
 });
 root.appendChild(buttons);
 return root;
 },
};

export const Gallery = {
 render: () =>
 view(
 [
 cell("Default (45)", progress({})),
 cell("Secondary (70)", progress({ secondary: true, value: 70 })),
 cell("Empty (0)", progress({ value: 0 })),
 cell("Complete (100)", progress({ value: 100 })),
 cell("Custom max (3 of 4)", progress({ value: 3, max: 4, label: "Steps" })),
 ].join(""),
 "display:flex;flex-wrap:wrap;gap:calc(var(--u) * 4);padding:calc(var(--u) * 4)",
 ),
 parameters: { layout: "fullscreen" },
};
