import { Icons } from "ui-library";
// Foundations/Attachment — CSS-only list item; states are data-state values.

const view = (html, style = "") => {
 const root = document.createElement("div");
 if (style) root.setAttribute("style", style);
 root.innerHTML = html.trim();
 return root;
};

const icon = (name) => Icons.create(name).outerHTML;

const cell = (label, markup) =>
 `<div style="display:flex;flex-direction:column;gap:calc(var(--u) * 2);padding:calc(var(--u) * 3);border:1px solid var(--border);border-radius:var(--radius);width:calc(var(--u) * 85)">` +
 `<span style="font-size:calc(var(--u) * 2.75);color:var(--muted-foreground)">${label}</span>${markup}</div>`;

const attachment = ({ state = "", secondary = false, vertical = false, title = "report.pdf", description = "PDF · 1.2 MB · Uploaded" }) => {
 const cls = ["attachment", secondary && "attachment-secondary", vertical && "attachment-vertical"].filter(Boolean).join(" ");
 const glyph = state === "error" ? "xCircle" : state === "done" ? "checkCircle" : "infoCircle";
 return `<div class="${cls}"${state ? ` data-state="${state}"` : ""}>` +
 `<span class="attachment-media">${icon(glyph)}</span>` +
 `<div class="attachment-content"><span class="attachment-title">${title}</span><span class="attachment-description">${description}</span></div>` +
 `<div class="attachment-actions"><button class="btn btn-icon" aria-label="Dismiss">${icon("x")}</button></div>` +
 `</div>`;
};

export default {
 title: "Foundations/Attachment",
 parameters: { layout: "centered" },
};

export const Default = { render: () => view(attachment({})) };
export const Error = { render: () => view(attachment({ state: "error", description: "Upload failed · Retry" })) };
export const Done = { render: () => view(attachment({ state: "done", description: "PDF · 1.2 MB · Complete" })) };
export const Uploading = { render: () => view(attachment({ state: "uploading", description: "Uploading… 45%" })) };
export const Vertical = { render: () => view(attachment({ vertical: true })) };
export const ExtraSmall = { render: () => view(attachment({ xs: true, title: "notes.txt", description: "12 KB" })) };
export const Secondary = { render: () => view(attachment({ secondary: true })) };
export const Group = {
 render: () =>
 view(
 `<div class="attachment-group">${attachment({ state: "done", title: "report.pdf" })}${attachment({ state: "uploading", title: "image.png" })}${attachment({ state: "error", title: "draft.docx" })}</div>`,
 "width:calc(var(--u) * 105);max-width:100%",
 ),
};

export const Gallery = {
 render: () => {
 const states = [
 { label: "Default", state: "" },
 { label: "Done", state: "done" },
 { label: "Uploading", state: "uploading" },
 { label: "Error", state: "error" },
 ];
 const matrix = states
 .map((variant) => {
 const cells = [
 { label: "Horizontal", opts: {} },
 { label: "Secondary", opts: { secondary: true } },
 { label: "Vertical", opts: { vertical: true } },
 { label: "XS", opts: { xs: true } },
 ]
 .map((shape) => {
 const merged = { ...variant, ...shape };
 return cell(shape.label, attachment(merged));
 })
 .join("");
 return `<div style="display:flex;flex-wrap:wrap;gap:calc(var(--u) * 2);align-items:center"><strong style="width:calc(var(--u) * 20);font-size:calc(var(--u) * 3)">${variant.label}</strong>${cells}</div>`;
 })
 .join("");
 return view(
 `<div style="display:flex;flex-direction:column;gap:calc(var(--u) * 3)">${matrix}${cell("Group", `<div class="attachment-group">${attachment({ state: "done" })}${attachment({ state: "uploading" })}</div>`)}</div>`,
 "padding:calc(var(--u) * 4)",
 );
 },
 parameters: { layout: "fullscreen" },
};
