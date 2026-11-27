import { Icons } from "ui-library";
// Foundations/Dialog — CSS-only centered modal surface. The transform on
// .frame contains the fixed dialog so variants can be shown side by side.

const view = (html, style = "") => {
 const root = document.createElement("div");
 if (style) root.setAttribute("style", style);
 root.innerHTML = html.trim();
 return root;
};

const icon = (name) => Icons.create(name).outerHTML;
let uid = 0;

const frame = (markup, height = 300) =>
 `<div style="position:relative;transform:translateZ(0);width:100%;height:${height}px;overflow:hidden;border:1px solid var(--border);border-radius:var(--radius);background:var(--bg)">${markup}</div>`;

const cell = (label, markup) =>
 `<div style="display:flex;flex-direction:column;gap:calc(var(--u) * 2);width:calc(var(--u) * 115);max-width:100%"><span style="font-size:calc(var(--u) * 2.75);color:var(--muted-foreground)">${label}</span>${frame(markup)}</div>`;

const dialog = ({ centered = false, destructive = false, withIcon = false }) => {
 const id = `dialog-title-${++uid}`;
 return `<div class="dialog${centered ?" dialog-centered" : ""}${destructive ? " dialog-destructive" : ""}" role="dialog" aria-modal="true" aria-labelledby="${id}">` +
 `<div class="dialog-header">${withIcon ? `<span class="dialog-icon">${icon(destructive ? "alertTriangle" : "infoCircle")}</span>` : ""}` +
 `<h2 class="dialog-title" id="${id}">Dialog title</h2><p class="dialog-description">A short description of the action and its consequences.</p></div>` +
 `<div class="dialog-content">Dialog body content goes here.</div>` +
 `<div class="dialog-footer"><button class="btn btn-ghost">Cancel</button><button class="btn${destructive ?" btn-destructive" : " btn-action"}">Confirm</button></div>` +
 `</div>`;
};

export default {
 title: "Foundations/Dialog",
 parameters: { layout: "fullscreen" },
};

export const Default = { render: () => view(frame(dialog({})), "width:100%") };
export const Centered = { render: () => view(frame(dialog({ centered: true })), "width:100%") };
export const Destructive = {
 render: () => view(frame(dialog({ destructive: true, withIcon: true })), "width:100%"),
};
export const WithIcon = { render: () => view(frame(dialog({ withIcon: true })), "width:100%") };

export const Gallery = {
 render: () =>
 view(
 [
 cell("Default", dialog({})),
 cell("Centered", dialog({ centered: true })),
 cell("With icon", dialog({ withIcon: true })),
 cell("Centered + icon", dialog({ centered: true, withIcon: true })),
 cell("Destructive + icon", dialog({ destructive: true, withIcon: true })),
 ].join(""),
 "display:flex;flex-wrap:wrap;gap:calc(var(--u) * 4);padding:calc(var(--u) * 4)",
 ),
};
