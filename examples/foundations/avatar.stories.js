// Foundations/Avatar — CSS-only. Sizes and status colors are authored through
// the custom properties --width for size and semantic color for status.

const view = (html, style = "") => {
 const root = document.createElement("div");
 if (style) root.setAttribute("style", style);
 root.innerHTML = html.trim();
 return root;
};

const cell = (label, markup) =>
 `<div style="display:flex;flex-direction:column;gap:calc(var(--u) * 2);padding:calc(var(--u) * 2.5);border:1px solid var(--border);border-radius:var(--radius);align-items:flex-start">` +
 `<span style="font-size:calc(var(--u) * 2.75);color:var(--muted-foreground)">${label}</span>${markup}</div>`;

const image =
 "data:image/svg+xml;utf8," +
 encodeURIComponent(
 '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" fill="#4f6a8a"/><circle cx="16" cy="12" r="6" fill="#e9eef5"/><path d="M4 32c0-7 5-12 12-12s12 5 12 12" fill="#e9eef5"/></svg>',
 );

const avatar = ({ label = "JD", style = "", status = "", img = false }) => {
 const inner = img ? `<img src="${image}" alt="Avatar of Jamie Doe">` : label;
 const dot = status ? `<span class="avatar-status" style="color:${status}"></span>` : "";
 return `<span class="avatar"${style ? ` style="${style}"` : ""}>${inner}${dot}</span>`;
};

export default {
 title: "Foundations/Avatar",
 parameters: { layout: "centered" },
};

export const Default = { render: () => view(avatar({})) };

export const Image = { render: () => view(avatar({ img: true, style: "--width:calc(var(--u) * 12)" })) };

export const Status = {
 render: () =>
 view(
 [
 avatar({ style: "--width:calc(var(--u) * 10)", status: "var(--success)" }),
 avatar({ style: "--width:calc(var(--u) * 10)", status: "var(--warning)" }),
 avatar({ style: "--width:calc(var(--u) * 10)", status: "var(--destructive)" }),
 ].join(""),
 "display:flex;align-items:center;gap:calc(var(--u) * 3)",
 ),
};

export const Group = {
 render: () =>
 view(
 `<span class="avatar-group">${avatar({ label: "AL" })}${avatar({ label: "JD" })}${avatar({ label: "MK" })}` +
 `<span class="avatar-more" style="--width:calc(var(--u) * 8)">+5</span></span>`,
 ),
};

export const Gallery = {
 render: () => {
 const sizes = [
 { label: "calc(var(--u) * 6)", style: "--width:calc(var(--u) * 6)" },
 { label: "calc(var(--u) * 8) (default)", style: "" },
 { label: "calc(var(--u) * 12)", style: "--width:calc(var(--u) * 12)" },
 { label: "calc(var(--u) * 16)", style: "--width:calc(var(--u) * 16)" },
 ];
 const statuses = [
 { label: "Success", color: "var(--success)" },
 { label: "Warning", color: "var(--warning)" },
 { label: "Destructive", color: "var(--destructive)" },
 ];
 const matrix = sizes
 .map((size) => {
 const cells = statuses
 .map((status) => {
 const merged = { ...size, label: "JD", status: status.color };
 return cell(status.label, avatar(merged));
 })
 .join("");
 return `<div style="display:flex;flex-wrap:wrap;gap:calc(var(--u) * 2);align-items:center"><strong style="width:calc(var(--u) * 25);font-size:calc(var(--u) * 3)">${size.label}</strong>${cells}</div>`;
 })
 .join("");
 return view(
 `<div style="display:flex;flex-direction:column;gap:calc(var(--u) * 3)">${matrix}` +
 `<div style="display:flex;flex-wrap:wrap;gap:calc(var(--u) * 2)">${cell("Image", avatar({ img: true, style: "--width:calc(var(--u) * 12)" }))}` +
 `${cell("Group", `<span class="avatar-group">${avatar({ label: "AL" })}${avatar({ label: "JD" })}${avatar({ label: "MK" })}<span class="avatar-more">+5</span></span>`)}</div></div>`,
 "padding:calc(var(--u) * 4)",
 );
 },
 parameters: { layout: "fullscreen" },
};
