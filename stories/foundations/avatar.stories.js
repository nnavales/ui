// Foundations/Avatar — CSS-only. Sizes and status colors are authored through
// the custom properties --avatar-size and --avatar-status-color.

const view = (html, style = "") => {
  const root = document.createElement("div");
  if (style) root.setAttribute("style", style);
  root.innerHTML = html.trim();
  return root;
};

const cell = (label, markup) =>
  `<div style="display:flex;flex-direction:column;gap:8px;padding:10px;border:1px solid var(--border);border-radius:var(--radius);align-items:flex-start">` +
  `<span style="font-size:11px;color:var(--muted-foreground)">${label}</span>${markup}</div>`;

const image =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" fill="#4f6a8a"/><circle cx="16" cy="12" r="6" fill="#e9eef5"/><path d="M4 32c0-7 5-12 12-12s12 5 12 12" fill="#e9eef5"/></svg>',
  );

const avatar = ({ label = "JD", style = "", status = "", img = false }) => {
  const inner = img ? `<img src="${image}" alt="Avatar of Jamie Doe">` : label;
  const dot = status ? `<span class="avatar-status" style="--avatar-status-color:${status}"></span>` : "";
  return `<span class="avatar"${style ? ` style="${style}"` : ""}>${inner}${dot}</span>`;
};

export default {
  title: "Foundations/Avatar",
  parameters: { layout: "centered" },
};

export const Default = { render: () => view(avatar({})) };

export const Image = { render: () => view(avatar({ img: true, style: "--avatar-size:48px" })) };

export const Sizes = {
  render: () =>
    view(
      [
        avatar({ style: "--avatar-size:24px" }),
        avatar({ style: "--avatar-size:32px" }),
        avatar({ style: "--avatar-size:48px" }),
        avatar({ style: "--avatar-size:64px" }),
      ].join(""),
      "display:flex;align-items:center;gap:12px",
    ),
};

export const Status = {
  render: () =>
    view(
      [
        avatar({ style: "--avatar-size:40px", status: "var(--success)" }),
        avatar({ style: "--avatar-size:40px", status: "var(--warning)" }),
        avatar({ style: "--avatar-size:40px", status: "var(--destructive)" }),
      ].join(""),
      "display:flex;align-items:center;gap:12px",
    ),
};

export const Group = {
  render: () =>
    view(
      `<span class="avatar-group">${avatar({ label: "AL" })}${avatar({ label: "JD" })}${avatar({ label: "MK" })}` +
        `<span class="avatar-more" style="--avatar-size:32px">+5</span></span>`,
    ),
};

export const Gallery = {
  render: () => {
    const sizes = [
      { label: "24px", style: "--avatar-size:24px" },
      { label: "32px (default)", style: "" },
      { label: "48px", style: "--avatar-size:48px" },
      { label: "64px", style: "--avatar-size:64px" },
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
        return `<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center"><strong style="width:100px;font-size:12px">${size.label}</strong>${cells}</div>`;
      })
      .join("");
    return view(
      `<div style="display:flex;flex-direction:column;gap:12px">${matrix}` +
        `<div style="display:flex;flex-wrap:wrap;gap:8px">${cell("Image", avatar({ img: true, style: "--avatar-size:48px" }))}` +
        `${cell("Group", `<span class="avatar-group">${avatar({ label: "AL" })}${avatar({ label: "JD" })}${avatar({ label: "MK" })}<span class="avatar-more">+5</span></span>`)}</div></div>`,
      "padding:16px",
    );
  },
  parameters: { layout: "fullscreen" },
};
