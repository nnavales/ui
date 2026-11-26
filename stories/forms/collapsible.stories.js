import { Collapsible, Icons } from "ui-library";
const collapsible = ({ open = false } = {}) => {
  const root = document.createElement("div");
  root.className = "collapsible";
  if (open) root.setAttribute("data-open", "");
  root.innerHTML = `
    <button class="collapsible-trigger" type="button">Release notes</button>
    <div class="collapsible-content">
      <p>Keyboard navigation for all list controls.</p>
      <p>Consistent light and dark surface tones.</p>
    </div>`;
  return root;
};

// A realistic host: the component is a full-width block, so an unconstrained
// canvas makes it span the whole iframe and hides its resting appearance.
const frame = (...children) => {
  const card = document.createElement("div");
  card.className = "card";
  card.style.maxWidth = "360px";
  card.style.padding = "var(--spacing-4)";
  children.forEach((child) => card.appendChild(child));
  return card;
};

const renderCollapsible = (options) => () => {
  const root = collapsible(options);
  const card = frame(root);
  Icons.hydrate(card);
  Collapsible.init(card);
  return card;
};

export default {
  title: "Forms/Collapsible",
};

export const Default = {
  render: renderCollapsible({}),
};

export const Open = {
  render: renderCollapsible({ open: true }),
};

export const Gallery = {
  render: () => {
    const root = document.createElement("div");
    root.className = "field-group";
    root.style.maxWidth = "640px";
    root.innerHTML = `
      <div><p class="field-title">Collapsed</p><div data-specimen></div></div>
      <div><p class="field-title">Expanded</p><div data-specimen></div></div>`;
    const hosts = root.querySelectorAll("[data-specimen]");
    hosts[0].append(frame(collapsible()));
    hosts[1].append(frame(collapsible({ open: true })));
    Icons.hydrate(root);
    Collapsible.init(root);
    return root;
  },
};
