import { Slider } from "ui-library";
let uid = 0;

const slider = ({ attributes = "", label = "Volume", value = 35 } = {}) => {
  const root = document.createElement("div");
  root.className = "field";
  root.style.maxWidth = "300px";
  const id = `slider-story-${++uid}`;
  root.innerHTML = `
    <label class="label" for="${id}">${label}</label>
    <div class="slider" id="${id}" data-label="${label}" data-values="${value}" ${attributes}></div>`;
  return root;
};

// Init is deferred by one frame so the slider measures its real width/height
// after Storybook inserts the returned node into the canvas.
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
    root.style.cssText = "display:flex;align-items:flex-end;gap:24px;height:180px";
    const host = slider({ value: 60, label: "Volume" });
    const control = host.querySelector(".slider");
    control.setAttribute("data-orientation", "vertical");
    control.style.height = "160px";
    root.append(host);
    requestAnimationFrame(() => Slider.init(root));
    return root;
  },
};

export const Disabled = {
  render: renderSlider({ value: 40, attributes: "data-disabled" }),
};

export const Step = {
  render: () => {
    const root = document.createElement("div");
    root.className = "field";
    root.style.maxWidth = "300px";
    root.innerHTML = `
      <label class="label" for="rating-slider">Rating</label>
      <div class="slider" id="rating-slider" data-label="Rating" data-min="0" data-max="10" data-values="4"></div>
      <p class="field-description">Arrow keys move one step (1% of the range); Page Up/Down move ten.</p>`;
    requestAnimationFrame(() => Slider.init(root));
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
      { value: 40, label: "Disabled", attributes: "data-disabled" },
      { value: 4, label: "Small range (stepping)", attributes: 'data-min="0" data-max="10"' },
    ];
    root.innerHTML = variants
      .map(
        (options, index) =>
          `<div><p class="field-title">${options.label}</p><div data-specimen="${index}"></div></div>`
      )
      .join("");
    variants.forEach((options, index) => {
      root.querySelector(`[data-specimen="${index}"]`).append(slider({ ...options, label: "Value" }));
    });
    requestAnimationFrame(() => Slider.init(root));
    return root;
  },
};
