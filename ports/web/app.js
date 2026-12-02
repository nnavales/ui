// The whole "viewer": import the real sources, then print every example.
import "../../src/styles/index.css";
import { resolveToken, AmbientBackground } from "ui-library";
import { groupOf, matchesOnly, slug } from "./groups.js";

import.meta.glob("../../src/components/**/*.css", { eager: true });
const modules = import.meta.glob("../../examples/**/*.stories.js", { eager: true });

const only = new URLSearchParams(location.search).get("only");
const entries = Object.entries(modules)
  .flatMap(([path, module]) =>
    Object.entries(module)
      .filter(([name]) => name !== "default")
      .map(([name, story]) => ({ title: module.default?.title ?? path, name, story })),
  )
  .filter(({ title }) => matchesOnly(title, only))
  .map((entry) => ({ ...entry, ...groupOf(entry.title) }))
  .sort((a, b) =>
    a.level - b.level || a.order - b.order ||
    a.title.localeCompare(b.title) || a.name.localeCompare(b.name));

const catalog = document.getElementById("catalog");
const nav = document.getElementById("nav");
const groups = new Map();

const closeOpenStates = (rootNode) => {
  rootNode.querySelectorAll(".modal").forEach((modal) => { modal.hidden = true; });
  rootNode.querySelectorAll("[data-open]").forEach((el) => {
    el.removeAttribute("data-open");
  });
  rootNode.querySelectorAll("[aria-expanded=\"true\"]").forEach((el) => {
    if (el.classList.contains("select-trigger") || el.classList.contains("popover-trigger") ||
        el.classList.contains("dropdown-menu-trigger") || el.classList.contains("menubar-trigger") ||
        el.classList.contains("navigation-menu-trigger") || el.classList.contains("combobox-trigger") ||
        el.classList.contains("collapsible-trigger") || el.classList.contains("accordion-trigger")) {
      el.setAttribute("aria-expanded", "false");
    }
  });
  rootNode.querySelectorAll("[data-highlighted]").forEach((el) => el.removeAttribute("data-highlighted"));
};

for (const entry of entries) {
  const { group, level, order } = entry;
  if (!groups.has(group.id)) {
    groups.set(group.id, { group, level, order, components: new Map() });
    const section = document.createElement("section");
    section.className = "catalog-group";
    section.id = `group-${group.id}`;
    section.innerHTML = `<h2 class="heading-2">${group.label}</h2>`;
    catalog.append(section);

    const link = document.createElement("a");
    link.href = `#group-${group.id}`;
    link.className = "nav-group detail";
    link.textContent = group.label;
    nav.append(link);
  }

  const stored = groups.get(group.id);
  const componentName = entry.title.split("/").pop();
  if (!stored.components.has(componentName)) {
    const box = document.createElement("div");
    box.className = "catalog-component";
    box.id = slug(componentName);
    box.innerHTML = `<h3 class="detail">${componentName}</h3>`;
    catalog.lastElementChild.append(box);

    const link = document.createElement("a");
    link.href = `#${box.id}`;
    link.className = "nav-component caption";
    link.textContent = componentName;
    nav.append(link);
    stored.components.set(componentName, box);
  }

  const host = document.createElement("article");
  host.className = "story";
  host.innerHTML = `<h4 class="caption">${entry.name}</h4>`;
  stored.components.get(componentName).append(host);

  entry.story.beforeEach?.({ canvasElement: host, id: entry.name });
  const node = entry.story.render?.({ args: {}, globals: {} }, { id: entry.name, canvasElement: host });
  if (typeof node === "string") host.insertAdjacentHTML("beforeend", node);
  else if (node) host.append(node);
  closeOpenStates(host);
}

const root = document.documentElement;
const readout = document.getElementById("readout");
const uInput = document.getElementById("u-input");
const update = () => {
  const px = parseFloat(resolveToken("--u", "width"));
  root.dataset.u = String(px);
  readout.textContent = `u = ${Math.round(px * 100) / 100}px`;
  if (uInput && document.activeElement !== uInput) uInput.value = String(Math.round(px * 100) / 100);
};
uInput?.addEventListener("input", () => {
  const value = parseFloat(uInput.value);
  if (!Number.isFinite(value) || value <= 0) return;
  root.style.setProperty("--u", `${value}px`);
  update();
});
document.getElementById("theme").onclick = () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  // The shader bakes theme colors at init, so rebuild it for the new theme.
  document.querySelectorAll('.hero')
    .forEach((host) => AmbientBackground.destroy(host));
  AmbientBackground.init(document);
};
document.getElementById("density").onclick = () => {
  root.style.removeProperty("--u");
  if (root.dataset.density === "compact") delete root.dataset.density;
  else root.dataset.density = "compact";
  update();
};
document.getElementById("touch").onclick = () => {
  root.style.removeProperty("--u");
  if (root.dataset.input === "touch") delete root.dataset.input;
  else root.dataset.input = "touch";
  update();
};
update();
