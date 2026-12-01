import { Slider } from "ui-library";
let uid = 0;

const slider = ({ attributes = "", label = "Volume", value = 35 } = {}) => {
 const root = document.createElement("div");
 root.className = "field";
 root.style.maxWidth = "calc(var(--u) * 75)";
 const id = `slider-story-${++uid}`;
 root.innerHTML = `
 <label class="label" for="${id}">${label}</label>
 <div class="slider" id="${id}" aria-label="${label}" data-value="${value}" ${attributes}></div>`;
 return root;
};

// Init is deferred by one frame so the slider measures its real width/height
// after the catalog inserts the returned node into the page.
const renderSlider = (options) => () => {
 const root = slider(options);
 requestAnimationFrame(() => Slider.init(root));
 return root;
};

export default {
 title: "Forms/Slider",
};

export const Single = {
 render: renderSlider({ value: 35 }),
};

export const Multi = {
 render: renderSlider({ value: "20,80", label: "Range" }),
};

export const Vertical = {
 render: () => {
 const root = document.createElement("div");
 root.style.cssText = "display:flex;align-items:flex-end;gap:calc(var(--u) * 6);height:calc(var(--u) * 45)";
 const host = slider({ value: 60, label: "Volume" });
 const control = host.querySelector(".slider");
 control.setAttribute("aria-orientation", "vertical");
 control.style.height = "calc(var(--u) * 40)";
 root.append(host);
 requestAnimationFrame(() => Slider.init(root));
 return root;
 },
};

export const Disabled = {
 render: renderSlider({ value: 40, attributes: 'aria-disabled="true"' }),
};

export const Step = {
 render: () => {
 const root = document.createElement("div");
 root.className = "field";
 root.style.maxWidth = "calc(var(--u) * 75)";
 root.innerHTML = `
 <label class="label" for="rating-slider">Rating</label>
 <div class="slider" id="rating-slider" aria-label="Rating" data-min="0" data-max="10" data-value="4"></div>
 <p class="field-description">Arrow keys move one step (1% of the range); Page Up/Down move ten.</p>`;
 requestAnimationFrame(() => Slider.init(root));
 return root;
 },
};

export const Controlled = {
 render: () => {
 const root = document.createElement("div");
 root.className = "field";
 root.style.maxWidth = "calc(var(--u) * 75)";
 root.innerHTML = `
 <label class="label" for="controlled-slider">Controlled volume</label>
 <div class="slider" id="controlled-slider" aria-label="Controlled volume" data-manual-value data-value="35"></div>
 <p class="field-description" id="controlled-slider-value">Value: 35</p>`;
 requestAnimationFrame(() => {
 Slider.init(root);
 const slider = root.querySelector(".slider");
 const output = root.querySelector("#controlled-slider-value");
 slider.addEventListener("sliderchange", (event) => {
 const [value] = event.detail.values;
 Slider.of(slider)?.setValues([Math.round(value)]);
 output.textContent = `Value: ${Math.round(value)}`;
 });
 });
 return root;
 },
};

export const Gallery = {
 render: () => {
 const root = document.createElement("div");
 root.className = "field-group";
 const variants = [
 { value: 35, label: "Single thumb" },
 { value: "20,80", label: "Two thumbs" },
 { value: 40, label: "Disabled", attributes: 'aria-disabled="true"' },
 { value: 4, label: "Small range (stepping)", attributes: 'data-min="0" data-max="10"' },
 ];
 root.innerHTML = variants
 .map(
 (options, index) =>
 `<div><p class="field-title">${options.label}</p><div class="specimen"></div></div>`
 )
 .join("");
 variants.forEach((options, index) => {
 root.querySelectorAll(".specimen")[index].append(slider({ ...options, label: "Value" }));
 });
 requestAnimationFrame(() => Slider.init(root));
 return root;
 },
};
