import { Icons } from "ui-library";
// Foundations/Badge — CSS-only.

const view = (html, style = "") => {
 const root = document.createElement("div");
 if (style) root.setAttribute("style", style);
 root.innerHTML = html.trim();
 return root;
};

const icon = (name) => Icons.create(name).outerHTML;

const cell = (label, markup) =>
 `<div style="display:flex;flex-direction:column;gap:calc(var(--u) * 2);padding:calc(var(--u) * 2.5);border:1px solid var(--border);border-radius:var(--radius);align-items:flex-start">` +
 `<span style="font-size:calc(var(--u) * 2.75);color:var(--muted-foreground)">${label}</span>${markup}</div>`;

const badge = ({ label, cls = "", style = "", body }) =>
 `<span class="badge${cls ?" " + cls : ""}"${style ? ` style="${style}"` : ""}>${body ?? label}</span>`;

export default {
 title: "Foundations/Badge",
 parameters: { layout: "centered" },
};

export const Default = { render: () => view(badge({ label: "Badge" })) };

export const Variants = {
 render: () =>
 view(
 [
 badge({ label: "Default" }),
 badge({ label: "Large",  }),
 badge({ label: "Destructive", cls: "badge-destructive" }),
 badge({ label: "Secondary", cls: "badge-secondary" }),
 badge({ label: "Custom", style: "color:var(--success)" }),
 badge({ label: "Rounded", cls: "badge-rounded" }),
 ].join(""),
 "display:flex;flex-wrap:wrap;gap:calc(var(--u) * 2);align-items:center",
 ),
};

export const WithIcon = {
 render: () =>
 view(
 [
 badge({ label: "Verified", body: `${icon("checkCircle")}<span>Verified</span>` }),
 badge({ cls: "badge-icon badge-rounded", body: icon("check") }),
 badge({ cls: "badge-icon badge-icon-end", body: icon("chevronRight") }),
 ].join(""),
 "display:flex;flex-wrap:wrap;gap:calc(var(--u) * 2);align-items:center",
 ),
};

export const AnchorHover = {
 render: () =>
 view(
 `<a class="badge" href="#">Hoverable badge</a>` +
 `<span style="font-size:calc(var(--u) * 3);color:var(--muted-foreground)">a.badge (non-destructive, non-custom) gets a hover background.</span>`,
 "display:flex;flex-direction:column;gap:calc(var(--u) * 2);align-items:flex-start",
 ),
};

export const Gallery = {
 render: () => {
 const variants = [
 { label: "Default",  },
 { label: "Large",  },
 { label: "Destructive", cls: "badge-destructive" },
 { label: "Secondary", cls: "badge-secondary" },
 { label: "Custom", style: "color:var(--warning)" },
 { label: "Rounded", cls: "badge-rounded" },
 ];
 const specimens = [
 { label: "Text", body: undefined },
 { label: "With icon", body: `${icon("infoCircle")}<span>With icon</span>` },
 { label: "Icon only", body: icon("check") },
 ];
 const matrix = variants
 .map((variant) => {
 const cells = specimens
 .map((specimen) => {
 const merged = { ...variant, ...specimen };
 const cls = specimen.label === "Icon only" ? `${merged.cls} badge-icon`.trim() : merged.cls;
 return cell(specimen.label, badge({ ...merged, cls }));
 })
 .join("");
 return `<div style="display:flex;flex-wrap:wrap;gap:calc(var(--u) * 2);align-items:center"><strong style="width:calc(var(--u) * 22.5);font-size:calc(var(--u) * 3)">${variant.label}</strong>${cells}</div>`;
 })
 .join("");
 return view(
 `<div style="display:flex;flex-direction:column;gap:calc(var(--u) * 3)">${matrix}${cell("Icon at end", badge({ cls: "badge-icon badge-icon-end", body: icon("chevronRight") }))}${cell("Anchor hover", `<a class="badge" href="#">Badge link</a>`)}</div>`,
 "padding:calc(var(--u) * 4)",
 );
 },
 parameters: { layout: "fullscreen" },
};
