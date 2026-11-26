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
  `<div style="display:flex;flex-direction:column;gap:8px;padding:10px;border:1px solid var(--border);border-radius:var(--radius);min-width:300px">` +
  `<span style="font-size:11px;color:var(--muted-foreground)">${label}</span>${markup}</div>`;

const alert = ({ variant = "", glyph = "", withAction = false }) => {
  const iconMarkup = glyph ? icon(glyph) : "";
  const action = withAction
    ? `<div class="alert-action"><button class="btn btn-sm">Retry</button></div>`
    : "";
  return `<div class="alert${variant ? " " + variant : ""}">${iconMarkup}` +
    `<div class="alert-content"><p class="alert-title">Heads up</p>` +
    `<p class="alert-description">Something needs your attention. Check the details and try again.</p></div>${action}</div>`;
};

export default {
  title: "Foundations/Alert",
  parameters: { layout: "centered" },
};

export const Default = {
  render: () => view(alert({}), "width:420px;max-width:100%"),
};

export const Destructive = {
  render: () => view(alert({ variant: "alert-destructive", glyph: "alertTriangle" }), "width:420px;max-width:100%"),
};

export const WithIcon = {
  render: () => view(alert({ glyph: "infoCircle" }), "width:420px;max-width:100%"),
};

export const WithAction = {
  render: () => view(alert({ glyph: "alertTriangle", withAction: true }), "width:420px;max-width:100%"),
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
        return `<div style="display:flex;flex-direction:column;gap:8px"><strong style="font-size:12px">${variant.label}</strong>${cells}</div>`;
      })
      .join("");
    return view(`<div style="display:flex;gap:16px;flex-wrap:wrap">${matrix}</div>`, "padding:16px");
  },
  parameters: { layout: "fullscreen" },
};
