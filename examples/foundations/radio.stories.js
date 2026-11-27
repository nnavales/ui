// Foundations/Radio — CSS-only native radio input styled with an appearance reset.

const view = (html, style = "") => {
 const root = document.createElement("div");
 if (style) root.setAttribute("style", style);
 root.innerHTML = html.trim();
 return root;
};

const cell = (label, markup) =>
 `<div style="display:flex;flex-direction:column;gap:calc(var(--u) * 2);padding:calc(var(--u) * 3);border:1px solid var(--border);border-radius:var(--radius);min-width:calc(var(--u) * 37.5)">` +
 `<span style="font-size:calc(var(--u) * 2.75);color:var(--muted-foreground)">${label}</span>${markup}</div>`;

const radio = ({ cls = "", attrs = "", label = "Option", name = "radio-story" }) =>
 `<label class="label"><input class="radio${cls ?" " + cls : ""}" type="radio" name="${name}" ${attrs}>${label}</label>`;

export default {
 title: "Foundations/Radio",
 parameters: { layout: "centered" },
};

export const Default = { render: () => view(radio({})) };
export const Gallery = {
 render: () => {
 const tones = [
 { label: "Default",  },
 { label: "Secondary", cls: "radio-secondary" },
 ];
 const states = [
 { label: "Unchecked", attrs: "" },
 { label: "Checked", attrs: "checked" },
 { label: "Disabled", attrs: "disabled" },
 { label: "Disabled checked", attrs: "disabled checked" },
 { label: "Invalid", attrs: 'aria-invalid="true"' },
 { label: "Invalid checked", attrs: "data-invalid checked" },
 ];
 const matrix = tones
 .map((tone) => {
 const cells = states
 .map((state) => {
 const spec = { ...tone, ...state, label: state.label, name: `gallery-${tone.label}` };
 return cell(state.label, radio(spec));
 })
 .join("");
 return `<div style="display:flex;flex-wrap:wrap;gap:calc(var(--u) * 2);align-items:center"><strong style="width:calc(var(--u) * 20);font-size:calc(var(--u) * 3)">${tone.label}</strong>${cells}</div>`;
 })
 .join("");
 return view(
 `<div style="display:flex;flex-direction:column;gap:calc(var(--u) * 3)">${matrix}` +
 `<div style="display:flex;gap:calc(var(--u) * 2)">${cell("Default size", radio({ label: "calc(var(--u) * 4)", name: "size" }))}${cell("Large size", radio({ label: "calc(var(--u) * 5)", name: "size" }))}</div></div>`,
 "padding:calc(var(--u) * 4)",
 );
 },
 parameters: { layout: "fullscreen" },
};
