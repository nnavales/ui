import { Accordion } from "ui-library";
const items = [
  ["What is ui-library?", "A framework-free component library built on vanilla ES modules and CSS custom properties."],
  ["How do I install it?", "Import the public bundle and the stylesheet. No runtime framework is required."],
  ["Can I customize tokens?", "Yes. Every colour, radius and spacing value is a CSS custom property."],
];

const accordion = ({ multiple = false, openFirst = false, disabledLast = false } = {}) => {
  const root = document.createElement("div");
  root.className = "accordion";
  if (multiple) root.setAttribute("data-multiple", "");
  root.innerHTML = items
    .map(
      ([title, body], index) => `
        <div class="accordion-item"${
          openFirst && index === 0 ? " data-open" : ""
        }${
          disabledLast && index === items.length - 1 ? " data-disabled" : ""
        }>
          <button class="accordion-trigger" type="button"><span>${title}</span></button>
          <div class="accordion-content"><p>${body}</p></div>
        </div>`
    )
    .join("");
  return root;
};

const renderAccordion = (options) => () => {
  const root = accordion(options);
  Accordion.init(root);
  return root;
};

const specimen = (title, content) =>
  `<div><p class="field-title">${title}</p><div data-specimen></div></div>`;

export default {
  title: "Forms/Accordion",
};

export const Default = {
  render: renderAccordion({}),
};

export const Open = {
  render: renderAccordion({ openFirst: true }),
};

export const Disabled = {
  render: renderAccordion({ disabledLast: true }),
};

export const Multiple = {
  render: renderAccordion({ multiple: true, openFirst: true }),
};

export const Gallery = {
  render: () => {
    const root = document.createElement("div");
    root.className = "field-group";
    root.innerHTML = [
      specimen("Single — all closed", ""),
      specimen("First item open", ""),
      specimen("Last item disabled", ""),
      specimen("Multiple items open", ""),
    ].join("");
    const hosts = root.querySelectorAll("[data-specimen]");
    hosts[0].append(accordion({}));
    hosts[1].append(accordion({ openFirst: true }));
    hosts[2].append(accordion({ disabledLast: true }));
    hosts[3].append(accordion({ multiple: true, openFirst: true }));
    Accordion.init(root);
    return root;
  },
};
