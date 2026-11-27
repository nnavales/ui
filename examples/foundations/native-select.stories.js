import { Icons } from "ui-library";
// Foundations/NativeSelect — CSS-only author markup. NativeSelect is an
// internal auto-init API; stories author the wrapper and chevron themselves
// and never call window.NativeSelect.

const view = (html, style = "") => {
 const root = document.createElement("div");
 if (style) root.setAttribute("style", style);
 root.innerHTML = html.trim();
 return root;
};

const cell = (label, markup) =>
 `<div style="display:flex;flex-direction:column;gap:calc(var(--u) * 2);padding:calc(var(--u) * 3);border:1px solid var(--border);border-radius:var(--radius);width:calc(var(--u) * 65)">` +
 `<span style="font-size:calc(var(--u) * 2.75);color:var(--muted-foreground)">${label}</span>${markup}</div>`;

const options = ["Choose a framework", "Vanilla JS", "TypeScript", "Web Components"]
 .map((label, index) => `<option${index === 0 ? " selected disabled" : ""}>${label}</option>`)
 .join("");

const select = ({ cls = "", attrs = "" }) =>
 `<div class="native-select-wrapper"><select class="native-select${cls ?" " + cls : ""}" ${attrs}>${options}</select>` +
 `${Icons.create("chevronDown", "native-select-icon").outerHTML}</div>`;

export default {
 title: "Foundations/NativeSelect",
 parameters: { layout: "centered" },
};

export const Default = { render: () => view(select({}), "width:calc(var(--u) * 80)") };
export const Gallery = {
 render: () => {
 const variants = [
 { label: "Default",  },
 { label: "Large",  },
 { label: "Secondary", cls: "native-select-secondary" },
 { label: "Invalid", attrs: 'data-invalid' },
 { label: "Disabled", attrs: "disabled" },
 ];
 return view(
 `<div style="display:flex;flex-wrap:wrap;gap:calc(var(--u) * 4)">${variants
 .map((variant) => cell(variant.label, select(variant)))
 .join("")}${cell("Secondary + invalid", select({ cls: "native-select-secondary", attrs: 'aria-invalid="true"' }))}</div>`,
 "padding:calc(var(--u) * 4)",
 );
 },
 parameters: { layout: "fullscreen" },
};
