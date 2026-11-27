import { Icons } from "ui-library";
// Foundations/Alert — CSS-only. Semantic variant only recolors icon/title.

const view = (html, style = "") => {
 const root = document.createElement("div");
 if (style) root.setAttribute("style", style);
 root.innerHTML = html.trim();
 return root;
};

const icon = (name, cls = "alert-icon") => Icons.create(name, cls).outerHTML;

const cell = (label, markup) =>
 `<div style="display:flex;flex-direction:column;gap:calc(var(--u) * 2);padding:calc(var(--u) * 2.5);border:1px solid var(--border);border-radius:var(--radius);min-width:calc(var(--u) * 75)">` +
 `<span style="font-size:calc(var(--u) * 2.75);color:var(--muted-foreground)">${label}</span>${markup}</div>`;

const alert = ({ variant = "", glyph = "", withAction = false }) => {
 const iconMarkup = glyph ? icon(glyph) : "";
 const action = withAction
 ? `<div class="alert-action"><button class="btn">Retry</button></div>`
 : "";
 return `<div class="alert${variant ?" " + variant : ""}">${iconMarkup}` +
 `<div class="alert-content"><p class="alert-title">Heads up</p>` +
 `<p class="alert-description">Something needs your attention. Check the details and try again.</p></div>${action}</div>`;
};

export default {
 title: "Foundations/Alert",
 parameters: { layout: "centered" },
};

export const Default = {
 render: () => view(alert({}), "width:calc(var(--u) * 105);max-width:100%"),
};

export const Destructive = {
 render: () => view(alert({ variant: "alert-destructive", glyph: "alertTriangle" }), "width:calc(var(--u) * 105);max-width:100%"),
};

export const WithIcon = {
 render: () => view(alert({ glyph: "infoCircle" }), "width:calc(var(--u) * 105);max-width:100%"),
};

export const WithAction = {
 render: () => view(alert({ glyph: "alertTriangle", withAction: true }), "width:calc(var(--u) * 105);max-width:100%"),
};

export const Gallery = {
 render: () => {
 const variants = [
 { label: "Default", variant: "" },
 { label: "Destructive", variant: "alert-destructive" },
 ];
 const options = [
 { label: "Plain", glyph: "", withAction: false },
 { label: "With icon", glyph: "infoCircle", withAction: false },
 { label: "With action", glyph: "checkCircle", withAction: true },
 ];
 const matrix = variants
 .map((variant) => {
 const cells = options
 .map((option) => {
 const spec = { ...variant, ...option };
 return cell(option.label, alert(spec));
 })
 .join("");
 return `<div style="display:flex;flex-direction:column;gap:calc(var(--u) * 2)"><strong style="font-size:calc(var(--u) * 3)">${variant.label}</strong>${cells}</div>`;
 })
 .join("");
 return view(`<div style="display:flex;gap:calc(var(--u) * 4);flex-wrap:wrap">${matrix}</div>`, "padding:calc(var(--u) * 4)");
 },
 parameters: { layout: "fullscreen" },
};
