import { Icons, Textarea } from "ui-library";
// Foundations/InputGroup — CSS-only composition of a control and addons.
// :has() on the group derives backgrounds and invalid/disabled tones.

const view = (html, style = "") => {
 const root = document.createElement("div");
 if (style) root.setAttribute("style", style);
 root.innerHTML = html.trim();
 Textarea.init(root);
 return root;
};

const cell = (label, markup) =>
 `<div style="display:flex;flex-direction:column;gap:calc(var(--u) * 2);padding:calc(var(--u) * 3);border:1px solid var(--border);border-radius:var(--radius);width:calc(var(--u) * 80)">` +
 `<span style="font-size:calc(var(--u) * 2.75);color:var(--muted-foreground)">${label}</span>${markup}</div>`;

const addon = (side, content) =>
 `<span class="input-group-addon input-group-addon-${side}">${content}</span>`;

const group = ({ inputCls = "", attrs = "", placeholder = "Enter value", start = "", end = "" }) =>
 `<div class="input-group">${start ? addon("inline-start", start) : ""}` +
 `<input class="input${inputCls ?" " + inputCls : ""}" placeholder="${placeholder}" ${attrs}>` +
 `${end ? addon("inline-end", end) : ""}</div>`;

const textareaGroup = () =>
 `<div class="input-group">` +
 `<div class="textarea-wrapper"><textarea class="textarea" placeholder="Write a message…"></textarea></div>` +
 addon("inline-end", `<button class="btn btn-action">Send</button>`) +
 `</div>`;

export default {
 title: "Foundations/InputGroup",
 parameters: { layout: "centered" },
};

export const AddonStart = {
 render: () => view(group({ start: Icons.create("search").outerHTML, placeholder: "Search" }), "width:calc(var(--u) * 90)"),
};

export const AddonEnd = {
 render: () => view(group({ end: `<button class="btn">Go</button>` }), "width:calc(var(--u) * 90)"),
};

export const TextAddon = {
 render: () => view(group({ start: `<span class="input-group-text">https://</span>`, placeholder: "example.com" }), "width:calc(var(--u) * 90)"),
};

export const Secondary = {
 render: () => view(group({ inputCls: "input-secondary", start: Icons.create("search").outerHTML }), "width:calc(var(--u) * 90)"),
};

export const Invalid = {
 render: () =>
 view(group({ attrs: 'aria-invalid="true" value="bad"', end: `<span class="input-group-text">!</span>` }), "width:calc(var(--u) * 90)"),
};

export const Disabled = {
 render: () => view(group({ attrs: "disabled value=\"Locked\"", start: Icons.create("search").outerHTML }), "width:calc(var(--u) * 90)"),
};

export const WithTextarea = { render: () => view(textareaGroup(), "width:calc(var(--u) * 90)") };

export const Gallery = {
 render: () => {
 const variants = [
 { label: "Default", opts: {} },
 { label: "Icon start", opts: { start: Icons.create("search").outerHTML, placeholder: "Search" } },
 { label: "Button end", opts: { end: `<button class="btn">Go</button>` } },
 { label: "Text addon", opts: { start: `<span class="input-group-text">https://</span>`, placeholder: "example.com" } },
 { label: "Secondary", opts: { inputCls: "input-secondary", start: Icons.create("search").outerHTML } },
 { label: "Invalid", opts: { attrs: 'data-invalid value="bad"' } },
 { label: "Disabled", opts: { attrs: "disabled", start: Icons.create("search").outerHTML } },
 ];
 return view(
 `<div style="display:flex;flex-wrap:wrap;gap:calc(var(--u) * 4)">${variants
 .map((variant) => cell(variant.label, group(variant.opts)))
 .join("")}${cell("Textarea + action", textareaGroup())}</div>`,
 "padding:calc(var(--u) * 4)",
 );
 },
 parameters: { layout: "fullscreen" },
};
