import { Icons } from "ui-library";
// Foundations/Item — CSS-only list row with media, title, actions and meta.

const view = (html, style = "") => {
 const root = document.createElement("div");
 if (style) root.setAttribute("style", style);
 root.innerHTML = html.trim();
 return root;
};

const icon = (name, cls = "item-media-icon") => Icons.create(name, cls).outerHTML;

const cell = (label, markup) =>
 `<div style="display:flex;flex-direction:column;gap:calc(var(--u) * 2);padding:calc(var(--u) * 3);border:1px solid var(--border);border-radius:var(--radius);width:calc(var(--u) * 90)">` +
 `<span style="font-size:calc(var(--u) * 2.75);color:var(--muted-foreground)">${label}</span>${markup}</div>`;

const image =
 "data:image/svg+xml;utf8," +
 encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" fill="#4f6a8a"/></svg>');

const item = ({ link = false, media = "icon", actions = true, header = "", footer = "", title = "Row title", description = "Supporting description" }) => {
 const mediaMarkup =
 media === "icon"
 ? `<span class="item-media">${icon("checkCircle")}</span>`
 : media === "image"
 ? `<span class="item-media item-media-image"><img src="${image}" alt=""></span>`
 : "";
 return `<${link ? "a class=\"item item-link\" href=\"#\"" : "div class=\"item\""}>` +
 mediaMarkup +
 `<div class="item-content"><p class="item-title">${title}</p><p class="item-description">${description}</p></div>` +
 (actions ? `<div class="item-actions"><button class="btn btn-icon" aria-label="More">${Icons.create("chevronRight").outerHTML}</button></div>` : "") +
 (header ? `<div class="item-header">${header}</div>` : "") +
 (footer ? `<div class="item-footer">${footer}</div>` : "") +
 `</${link ? "a" : "div"}>`;
};

export default {
 title: "Foundations/Item",
 parameters: { layout: "centered" },
};

export const Default = { render: () => view(item({}), "width:calc(var(--u) * 105);max-width:100%") };
export const Link = { render: () => view(item({ link: true }), "width:calc(var(--u) * 105);max-width:100%") };
export const WithImage = { render: () => view(item({ media: "image" }), "width:calc(var(--u) * 105);max-width:100%") };
export const NoMedia = { render: () => view(item({ media: "none", actions: false }), "width:calc(var(--u) * 105);max-width:100%") };
export const HeaderAndFooter = {
 render: () => view(item({ header: "Today", footer: "Last updated 5 minutes ago" }), "width:calc(var(--u) * 105);max-width:100%"),
};

export const Group = {
 render: () =>
 view(
 `<div class="item-group">${item({ title: "First", description: "One" })}<div class="item-separator"></div>${item({ title: "Second", description: "Two" })}</div>`,
 "width:calc(var(--u) * 105);max-width:100%",
 ),
};

export const Gallery = {
 render: () =>
 view(
 [
 cell("Default", item({})),
 cell("Link", item({ link: true })),
 cell("Icon media", item({ media: "icon" })),
 cell("Image media", item({ media: "image" })),
 cell("No media / no actions", item({ media: "none", actions: false })),
 cell("Header + footer", item({ header: "Today", footer: "Updated just now" })),
 ].join(""),
 "display:flex;flex-wrap:wrap;gap:calc(var(--u) * 4);padding:calc(var(--u) * 4)",
 ),
 parameters: { layout: "fullscreen" },
};
