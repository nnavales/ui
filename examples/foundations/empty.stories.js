import { Icons } from "ui-library";
// Foundations/Empty — CSS-only empty state.

const view = (html, style = "") => {
 const root = document.createElement("div");
 if (style) root.setAttribute("style", style);
 root.innerHTML = html.trim();
 return root;
};

const icon = (name) => Icons.create(name).outerHTML;

const empty = ({ glyph = "search", title = "No results", description = "Try adjusting your search or filters to find what you need.", action = false }) =>
 `<div class="empty">` +
 `<div class="empty-header">${glyph ? `<span class="empty-media">${icon(glyph)}</span>` : ""}` +
 `<h3 class="empty-title">${title}</h3><p class="empty-description">${description}</p></div>` +
 (action ? `<div class="empty-content"><button class="btn">Clear filters</button><button class="btn btn-ghost">Learn more</button></div>` : "") +
 `</div>`;

export default {
 title: "Foundations/Empty",
 parameters: { layout: "centered" },
};

export const Default = { render: () => view(empty({}), "width:calc(var(--u) * 105);max-width:100%") };
export const WithAction = { render: () => view(empty({ action: true }), "width:calc(var(--u) * 105);max-width:100%") };
export const NoMedia = {
 render: () =>
 view(
 `<div class="empty"><div class="empty-header"><h3 class="empty-title">Nothing here yet</h3><p class="empty-description">New items will appear here.</p></div></div>`,
 "width:calc(var(--u) * 105);max-width:100%",
 ),
};

export const Gallery = {
 render: () =>
 view(
 [
 `<div style="display:flex;flex-direction:column;gap:calc(var(--u) * 2);width:calc(var(--u) * 85)"><span style="font-size:calc(var(--u) * 2.75);color:var(--muted-foreground)">Default</span>${empty({})}</div>`,
 `<div style="display:flex;flex-direction:column;gap:calc(var(--u) * 2);width:calc(var(--u) * 85)"><span style="font-size:calc(var(--u) * 2.75);color:var(--muted-foreground)">With action</span>${empty({ glyph: "alertTriangle", title: "No matches", action: true })}</div>`,
 `<div style="display:flex;flex-direction:column;gap:calc(var(--u) * 2);width:calc(var(--u) * 85)"><span style="font-size:calc(var(--u) * 2.75);color:var(--muted-foreground)">No media</span>${empty({ glyph: "" })}</div>`,
 ].join(""),
 "display:flex;flex-wrap:wrap;gap:calc(var(--u) * 6);align-items:flex-start;padding:calc(var(--u) * 4)",
 ),
 parameters: { layout: "fullscreen" },
};
