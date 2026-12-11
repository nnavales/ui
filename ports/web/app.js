// The whole "viewer": import the real sources, then print every example.
import "../../system/dist/ui-library.css";
import { resolveToken, AmbientBackground, NativeSelect, Sidebar, Command, Modal } from "ui-library";
import { groupOf, matchesOnly, slug } from "./groups.js";
import { glyph } from "../../examples/icons.js";

const storedLang = localStorage.getItem("ui-lang");
if (storedLang) document.documentElement.lang = storedLang;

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

const pageLayouts = ["page-xs", "page-sm", "page-md", "page-lg", "page-xl", "page-2xl", "page-full"];
const pageLayoutSelect = document.getElementById("page-layout");
const setPageLayout = (layout) => {
  const selected = pageLayouts.includes(layout) ? layout : "page-lg";
  catalog?.classList.remove(...pageLayouts);
  catalog?.classList.add(selected);
  if (pageLayoutSelect) pageLayoutSelect.value = selected;
};
pageLayoutSelect?.addEventListener("change", () => {
  setPageLayout(pageLayoutSelect.value);
});
setPageLayout(pageLayoutSelect?.value || "page-lg");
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
  if (mobile()) {
    closeSidebar();
    return;
  }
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
  rootNode.querySelectorAll("[data-highlighted]:not(tr[data-id])").forEach((el) => el.removeAttribute("data-highlighted"));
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
    box.innerHTML = `<h2 class="heading-2" style="margin-block-end: var(--spacing-4);">${componentName}</h2>`;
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

  const header = document.createElement("header");
  header.className = "story-header";
  header.innerHTML = `<h4 class="caption story-title">${entry.name}</h4>`;

  const body = document.createElement("div");
  body.className = "story-body";

  host.append(header, body);
  stored.components.get(componentName).append(host);

  entry.story.beforeEach?.({ canvasElement: host, id: entry.name });
  const node = entry.story.render?.({ args: {}, globals: {} }, { id: entry.name, canvasElement: host });
  if (typeof node === "string") body.insertAdjacentHTML("beforeend", node);
  else if (node) body.append(node);
  if (node instanceof Element && node.classList.contains("story-wide")) host.classList.add("story-wide");
  closeOpenStates(host);

  // Move each API block into a collapsible panel and expose a clear toggle in
  // the story header. The marker paragraph is redundant in the new layout.
  const marker = [...host.querySelectorAll("p.detail, p.field-title")]
    .find((p) => /^\s*api\s*$/i.test(p.textContent || ""));
  const container = marker?.parentElement;
  if (container && container !== host) {
    marker.classList.add("story-api-heading");

    const panel = document.createElement("div");
    panel.className = "story-api-panel";
    panel.id = `story-api-${Math.random().toString(36).slice(2, 9)}`;
    panel.hidden = true;

    container.replaceWith(panel);
    panel.append(container);

    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "story-api-toggle";
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-controls", panel.id);
    toggle.innerHTML = `
      <svg class="story-api-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="m9 18-6-6 6-6"></path><path d="m15 6 6 6-6 6"></path>
      </svg>
      <span>API</span>
      <svg class="story-api-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="m6 9 6 6 6-6"></path>
      </svg>`;

    toggle.addEventListener("click", () => {
      const open = panel.hidden;
      panel.hidden = !open;
      toggle.setAttribute("aria-expanded", String(open));
    });

    header.append(toggle);
    host.insertBefore(panel, body);
  }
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
document.getElementById("density-toggle").onclick = () => {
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
if (langSelect) {
  langSelect.value = document.documentElement.lang || "en-US";
  langSelect.addEventListener("change", () => {
    localStorage.setItem("ui-lang", langSelect.value);
    location.reload();
  });
}

update();


Sidebar.init(document);
NativeSelect.init(document);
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

// Component search command
(function setupComponentSearch() {
  const searchBtn = document.getElementById('search-cmd');
  if (!searchBtn) return;

  const seen = new Set();
  const components = [];
  for (const entry of entries) {
    const name = entry.title.split('/').pop();
    if (seen.has(name)) continue;
    seen.add(name);
    components.push({ name, slug: slug(name), group: entry.group?.label || '' });
  }

  let dialogEl = null;
  let commandEl = null;

  function ensureDialog() {
    if (dialogEl) return;
    dialogEl = document.createElement('div');
    dialogEl.className = 'dialog command-dialog';
    dialogEl.id = 'component-search-dialog';
    dialogEl.setAttribute('role', 'dialog');
    dialogEl.setAttribute('aria-modal', 'true');
    dialogEl.setAttribute('aria-label', 'Search components');
    dialogEl.innerHTML = `
      <div class="command">
        <input class="command-input" type="text" placeholder="Search components..." aria-label="Search components">
        <div class="command-list"></div>
        <div class="command-empty">No components found.</div>
      </div>`;
    document.body.append(dialogEl);
    commandEl = dialogEl.querySelector('.command');
    const list = commandEl.querySelector('.command-list');
    for (const c of components) {
      const item = document.createElement('div');
      item.className = 'command-item';
      item.dataset.value = c.slug;
      item.innerHTML = `<span>${c.name}</span><span class="command-shortcut" style="opacity:0.6;font-size:var(--text-xs)">${c.group.replace(/^\d+\s*·\s*/, '')}</span>`;
      list.append(item);
    }
    Modal.init(document);
    Command.init(commandEl);
    commandEl.addEventListener('commandaction', (e) => {
      const val = e.detail?.value;
      if (!val) return;
      const target = document.getElementById(val);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        history.replaceState(null, '', '#' + val);
        const links = navGroups.querySelectorAll('.sidebar-link[href^="#"]');
        links.forEach((l) => l.removeAttribute('aria-current'));
        const active = navGroups.querySelector('.sidebar-link[href="#' + val + '"]');
        if (active) active.setAttribute('aria-current', 'page');
      }
      Modal.of(dialogEl)?.close();
      closeSidebar();
    });
  }

  searchBtn.addEventListener('click', () => {
    ensureDialog();
    Modal.of(dialogEl)?.open();
    setTimeout(() => {
      const input = commandEl?.querySelector('.command-input');
      input?.focus();
    }, 80);
  });
})();
