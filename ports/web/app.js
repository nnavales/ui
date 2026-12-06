// The whole "viewer": import the real sources, then print every example.
import "../../src/styles/index.css";
import { resolveToken, AmbientBackground, Sidebar } from "ui-library";
import { groupOf, matchesOnly, slug } from "./groups.js";
import { glyph } from "../../examples/icons.js";

const storedLang = localStorage.getItem("ui-lang");
const storedTz = localStorage.getItem("ui-tz");
if (storedLang) document.documentElement.lang = storedLang;
if (storedTz) document.documentElement.dataset.timezone = storedTz;
else delete document.documentElement.dataset.timezone;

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
const navGroups = document.getElementById("nav-groups");
const groups = new Map();

const sidebarToggle = document.getElementById("sidebar-toggle");
const sidebarBackdrop = document.getElementById("sidebar-backdrop");
const sidebarHeader = document.querySelector(".sidebar-header");
const sidebarCollapse = document.createElement("button");
sidebarCollapse.className = "btn btn-icon btn-ghost";
sidebarCollapse.id = "sidebar-collapse";
sidebarCollapse.type = "button";
sidebarCollapse.setAttribute("aria-label", "Collapse sidebar");
sidebarCollapse.setAttribute("aria-controls", "nav");
sidebarCollapse.innerHTML = glyph("sidebarCollapse");
sidebarHeader?.append(sidebarCollapse);
const mobile = () => window.matchMedia("(max-width: 900px)").matches;
const closeSidebar = () => {
  document.body.removeAttribute("data-sidebar-open");
};
sidebarToggle?.addEventListener("click", () => {
  if (mobile()) {
    document.body.toggleAttribute("data-sidebar-open");
    return;
  }
  document.body.toggleAttribute("data-sidebar-collapsed");
});
sidebarCollapse?.addEventListener("click", () => {
  document.body.toggleAttribute("data-sidebar-collapsed");
});
sidebarBackdrop?.addEventListener("click", closeSidebar);

const closeOpenStates = (rootNode) => {
  rootNode.querySelectorAll(".modal, .dialog, .sheet[role='dialog']").forEach((el) => { el.hidden = true; });
  rootNode.querySelectorAll("[data-open]").forEach((el) => {
    el.removeAttribute("data-open");
  });
  rootNode.querySelectorAll("[aria-expanded=\"true\"]").forEach((el) => {
    if (el.classList.contains("select-trigger") || el.classList.contains("popover-trigger") ||
        el.classList.contains("dropdown-menu-trigger") ||
        el.classList.contains("navigation-menu-trigger") || el.classList.contains("combobox-trigger") ||
        el.classList.contains("accordion-trigger")) {
      el.setAttribute("aria-expanded", "false");
    }
  });
  rootNode.querySelectorAll("[data-highlighted]").forEach((el) => el.removeAttribute("data-highlighted"));
};

for (const entry of entries) {
  const { group, level, order } = entry;
  if (!groups.has(group.id)) {
    const section = document.createElement("section");
    section.className = "catalog-group";
    section.id = `group-${group.id}`;
    section.innerHTML = `<h2 class="heading-2">${group.label}</h2>`;
    catalog.append(section);

    const navGroup = document.createElement("div");
    navGroup.className = "sidebar-group";
    const trigger = document.createElement("button");
    trigger.className = "sidebar-group-label";
    trigger.type = "button";
    trigger.setAttribute("aria-expanded", "true");
    const triggerText = document.createElement("span");
    triggerText.className = "sidebar-group-label-text";
    triggerText.textContent = group.label;
    trigger.append(triggerText);
    const content = document.createElement("div");
    content.className = "sidebar-group-content";
    navGroup.append(trigger, content);
    navGroups.append(navGroup);

    groups.set(group.id, { group, level, order, components: new Map(), section, navGroup, navContent: content });
  }

  const stored = groups.get(group.id);
  const componentName = entry.title.split("/").pop();
  if (!stored.components.has(componentName)) {
    const box = document.createElement("div");
    box.className = "catalog-component";
    box.id = slug(componentName);
    box.innerHTML = `<h3 class="detail">${componentName}</h3>`;
    stored.section.append(box);

    const link = document.createElement("a");
    link.href = `#${box.id}`;
    link.className = "sidebar-link";
    link.textContent = componentName;
    link.addEventListener("click", () => {
      navGroups.querySelectorAll(".sidebar-link[aria-current='page']").forEach((el) => el.removeAttribute("aria-current"));
      link.setAttribute("aria-current", "page");
      closeSidebar();
    });
    stored.navContent.append(link);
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

const langSelect = document.getElementById("lang-select");
const tzSelect = document.getElementById("tz-select");
if (langSelect) {
  langSelect.value = document.documentElement.lang || "en-US";
  langSelect.addEventListener("change", () => {
    localStorage.setItem("ui-lang", langSelect.value);
    location.reload();
  });
}
if (tzSelect) {
  const currentTz = document.documentElement.dataset.timezone || "";
  if (currentTz && ![...tzSelect.options].some((o) => o.value === currentTz)) {
    const opt = document.createElement("option");
    opt.value = currentTz;
    opt.textContent = currentTz;
    tzSelect.appendChild(opt);
  }
  tzSelect.value = currentTz;
  tzSelect.addEventListener("change", () => {
    const value = tzSelect.value.trim();
    if (value) localStorage.setItem("ui-tz", value);
    else localStorage.removeItem("ui-tz");
    location.reload();
  });
}

update();


Sidebar.init(document);
const syncCurrent = () => {
  const id = location.hash.slice(1);
  const links = navGroups.querySelectorAll('.sidebar-link[href^="#"]');
  let matched = false;
  links.forEach((link) => {
    const on = link.getAttribute('href') === `#${id}`;
    link.toggleAttribute('aria-current', on);
    if (on) matched = true;
  });
  if (!matched && links[0]) links[0].setAttribute('aria-current', 'page');
};
window.addEventListener('hashchange', syncCurrent);
syncCurrent();
