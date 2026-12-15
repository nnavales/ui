import {
  CodeBlock,
  Command,
  Modal,
  NativeSelect,
  Preview,
  Sidebar,
  Toc,
  resolveToken,
} from "ui-library";
import * as uiLibrary from "ui-library";
import { INLINE_EXAMPLES, STORY_FILES } from "./stories.ts";
import { API, apiSection } from "./api-section.ts";
import { GROUPS, GUIDES, slugify } from "./groups.ts";
import { buttonPage } from "./pages/button.ts";
import { genericPage } from "./pages/generic.ts";
import {
  accessibilityPage,
  changelogPage,
  gettingStartedPage,
  introductionPage,
  playgroundPage,
  responsivePage,
  sizesPage,
  sizingPage,
  spacerPage,
  themingPage,
  tokensPage,
} from "./pages/extra.ts";
import type { PageResult } from "./pages/types.ts";
import { codeBlockMarkup, escapeHtml } from "./preview.ts";

const themeSvg = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a7 7 0 1 0 0 14V3Z" /><path d="M12 3v14" /><circle cx="12" cy="12" r="9" /></svg>`;
const searchSvg = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"></circle><path d="m21 21-4.3-4.3"></path></svg>`;
const collapseSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"></rect><path d="M9 3v18"></path></svg>`;
const burgerSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" /></svg>`;

const componentForSlug = (slug: string): string | undefined =>
  GROUPS.flatMap((group) => group.components).find((name) => slugify(name) === slug);

const BUILDERS: Record<string, () => PageResult> = {
  button: buttonPage,
  introduction: introductionPage,
  sizes: sizesPage,
  sizing: sizingPage,
  responsive: responsivePage,
  spacer: spacerPage,
  "getting-started": gettingStartedPage,
  tokens: tokensPage,
  theming: themingPage,
  accessibility: accessibilityPage,
  changelog: changelogPage,
  playground: playgroundPage,
};

const pageFor = (slug: string): PageResult => {
  const builder = BUILDERS[slug];
  if (builder) return builder();
  const component = componentForSlug(slug);
  return genericPage(component ?? "Button");
};

const titleFor = (slug: string): string =>
  GUIDES.find((guide) => guide.slug === slug)?.label ??
  componentForSlug(slug) ??
  "Button";

const sidebarGroupsHtml = (): string =>
  GROUPS.map(
    (group) => `
<div class="sidebar-group">
  <button type="button" class="sidebar-group-label" aria-expanded="true">
    <span class="sidebar-group-label-text">${escapeHtml(group.label)}</span>
  </button>
  <div class="sidebar-group-content">
    ${group.components.map((name) => `<a class="sidebar-link" href="?page=${slugify(name)}" data-page="${slugify(name)}">${escapeHtml(name)}</a>`).join("")}
  </div>
</div>`,
  ).join("");

const shellHtml = (): string => `
<div class="page-layout" id="docs-layout">
  <aside class="sidebar" id="nav" aria-label="Documentation">
    <div class="sidebar-header">
      <span class="sidebar-title heading-2">UI Library</span>
      <button type="button" class="btn btn-icon btn-ghost" id="docs-collapse" aria-label="Collapse sidebar" aria-controls="nav">${collapseSvg}</button>
    </div>
    <nav class="sidebar-nav" id="nav-groups" aria-label="Components">
      <div class="sidebar-group" id="sidebar-actions">
        <button class="sidebar-link" id="docs-theme-toggle" type="button">${themeSvg}<span>Theme</span></button>
        <button class="sidebar-link" id="docs-search" type="button">${searchSvg}<span>Search</span></button>
      </div>
      <div class="sidebar-group" id="sidebar-controls">
        <span class="sidebar-group-label">Settings</span>
        <div class="sidebar-group-content">
          <div class="field-group">
            <div class="field">
              <label class="label" for="docs-theme">Theme</label>
              <div class="native-select-wrapper">
                <select id="docs-theme" class="native-select">
                  <option value="dark">Dark</option>
                  <option value="light">Light</option>
                </select>
              </div>
            </div>
            <div class="field">
              <label class="label" for="docs-lang">Language</label>
              <div class="native-select-wrapper">
                <select id="docs-lang" class="native-select">
                  <option value="en">en</option>
                  <option value="es">es</option>
                </select>
              </div>
            </div>
            <div class="field">
              <label class="label" for="docs-scale">Scale (u)</label>
              <input id="docs-scale" class="input" type="number" min="1" max="12" step="0.25" />
              <div class="cluster"><span class="badge" id="docs-readout"></span></div>
            </div>
          </div>
        </div>
      </div>
      <div class="sidebar-group">
        <button type="button" class="sidebar-group-label" aria-expanded="true">
          <span class="sidebar-group-label-text">Guides</span>
        </button>
        <div class="sidebar-group-content">
          ${GUIDES.map((guide) => `<a class="sidebar-link" href="?page=${guide.slug}" data-page="${guide.slug}">${escapeHtml(guide.label)}</a>`).join("")}
        </div>
      </div>
      ${sidebarGroupsHtml()}
    </nav>
    <div class="sidebar-footer"><span class="caption">Local documentation</span></div>
  </aside>
  <div class="sidebar-backdrop" id="docs-backdrop"></div>
  <div class="page-layout-content">
    <div class="page-layout-bar">
      <button type="button" class="btn btn-icon btn-ghost" id="docs-menu-toggle" aria-label="Open menu" aria-controls="nav">${burgerSvg}</button>
    </div>
    <main class="page-layout-main" id="docs-main"></main>
  </div>
  <div class="page-layout-toc" id="docs-toc"></div>
</div>`;

const tocHtml = (items: PageResult["toc"]): string =>
  items.length
    ? `<nav class="toc" aria-label="On this page"><p class="toc-title">On this page</p><ul class="toc-list">${items.map((item) => `<li><a class="toc-link" href="#${item.id}">${escapeHtml(item.label)}</a></li>`).join("")}</ul></nav>`
    : "";

const storyModules = import.meta.glob("../../../examples/**/*.stories.js");

const loadGenericExample = async (slug: string, main: HTMLElement): Promise<void> => {
  const host = main.querySelector<HTMLElement>("#generic-example");
  const codeHost = main.querySelector<HTMLElement>("#generic-example-code");
  if (!host || !codeHost) return;
  try {
    const inline = INLINE_EXAMPLES[slug];
    if (inline) {
      host.innerHTML = inline;
      codeHost.innerHTML = codeBlockMarkup(inline, "html");
    } else {
      const ref = STORY_FILES[slug];
      const loader = ref ? storyModules[ref.path] : undefined;
      if (!ref || !loader) return;
      const mod = (await loader()) as Record<string, unknown>;
      if (new URLSearchParams(location.search).get("page") !== slug) return;
      const story = (mod.Overview ??
        Object.values(mod).find((v) => v !== null && typeof v === "object" && "render" in v)) as
        | { render?: unknown }
        | undefined;
      if (typeof story?.render !== "function") return;
      const rendered = (story.render as () => unknown)();
      const wrapper = document.createElement("div");
      if (typeof rendered === "string") wrapper.innerHTML = rendered;
      else if (rendered instanceof Node) wrapper.append(rendered);
      else return;
      wrapper.querySelectorAll("[style]").forEach((el) => el.removeAttribute("style"));
      host.replaceChildren();
      while (wrapper.firstChild) host.append(wrapper.firstChild);
      codeHost.innerHTML = codeBlockMarkup(host.innerHTML, "html");
    }
    const component = componentForSlug(slug);
    const api = component
      ? (uiLibrary as Record<string, unknown>)[component]
      : undefined;
    try {
      (api as { init?: (root: ParentNode) => unknown } | undefined)?.init?.(host);
    } catch {
      // Stories self-init some components; engines guard double mounts.
    }
    CodeBlock.init(host);
    NativeSelect.init(host);
  } catch {
    const caption = host.querySelector(".caption");
    if (caption) caption.textContent = "Example unavailable.";
  }
};

export function mountDocs(): void {
  const root = document.getElementById("root");
  if (!root) return;
  root.innerHTML = shellHtml();

  const main = root.querySelector<HTMLElement>("#docs-main")!;
  const tocContainer = root.querySelector<HTMLElement>("#docs-toc")!;
  let currentTocNav: HTMLElement | null = null;

  const routeFromUrl = (): string => new URLSearchParams(location.search).get("page") ?? "button";

  const renderPage = (slug: string): void => {
    const result = pageFor(slug);
    main.innerHTML = result.html;

    if (currentTocNav) Toc.destroy(currentTocNav);
    tocContainer.innerHTML = tocHtml(result.toc);
    currentTocNav = tocContainer.querySelector<HTMLElement>(".toc");
    if (currentTocNav) Toc.init(currentTocNav);

    Preview.init(main);
    CodeBlock.init(main);
    void loadGenericExample(slug, main);

    root.querySelectorAll<HTMLAnchorElement>("[data-page]").forEach((link) => {
      if (link.dataset.page === slug) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });

    if (slug === "playground") {
      const select = main.querySelector<HTMLSelectElement>("#playground-component");
      const resultBox = main.querySelector<HTMLElement>("#playground-result");
      const fill = (name: string): void => {
        if (!resultBox) return;
        resultBox.innerHTML = apiSection(name);
        CodeBlock.init(resultBox);
      };
      fill(select?.value ?? "Button");
      select?.addEventListener("change", () => fill(select.value));
    }

    document.title = `${titleFor(slug)} — UI Library`;
  };

  const navigate = (slug: string): void => {
    history.pushState(null, "", `?page=${slug}`);
    renderPage(slug);
    window.scrollTo(0, 0);
  };

  root.addEventListener("click", (event) => {
    const target = event.target as Element;
    const copyButton = target.closest<HTMLElement>("[data-copy]");
    if (copyButton) {
      void navigator.clipboard?.writeText(copyButton.dataset.copy ?? "").catch(() => undefined);
      return;
    }
    const link = target.closest<HTMLAnchorElement>("[data-page]");
    if (link) {
      event.preventDefault();
      document.body.removeAttribute("data-sidebar-open");
      navigate(link.dataset.page ?? "button");
    }
  });

  window.addEventListener("popstate", () => renderPage(routeFromUrl()));

  const isMobile = (): boolean => window.matchMedia("(max-width: 900px)").matches;
  const toggleSidebar = (): void => {
    if (isMobile()) document.body.toggleAttribute("data-sidebar-open");
    else document.body.toggleAttribute("data-sidebar-collapsed");
  };
  root.querySelector("#docs-collapse")?.addEventListener("click", toggleSidebar);
  root.querySelector("#docs-menu-toggle")?.addEventListener("click", toggleSidebar);
  root.querySelector("#docs-backdrop")?.addEventListener("click", () => {
    document.body.removeAttribute("data-sidebar-open");
  });

  const themeSelect = root.querySelector<HTMLSelectElement>("#docs-theme")!;
  const syncTheme = (theme: string): void => {
    document.documentElement.dataset.theme = theme;
    themeSelect.value = theme;
  };
  themeSelect.addEventListener("change", () => syncTheme(themeSelect.value));
  root.querySelector("#docs-theme-toggle")?.addEventListener("click", () => {
    syncTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
  });
  syncTheme(document.documentElement.dataset.theme || "dark");

  const langSelect = root.querySelector<HTMLSelectElement>("#docs-lang")!;
  const storedLang = localStorage.getItem("ui-lang");
  if (storedLang) document.documentElement.lang = storedLang;
  langSelect.value = document.documentElement.lang.startsWith("es") ? "es" : "en";
  langSelect.addEventListener("change", () => {
    localStorage.setItem("ui-lang", langSelect.value);
    location.reload();
  });

  const scaleInput = root.querySelector<HTMLInputElement>("#docs-scale")!;
  const readout = root.querySelector<HTMLElement>("#docs-readout")!;
  const syncScale = (): void => {
    const px = parseFloat(resolveToken("--u", "width"));
    if (!Number.isFinite(px)) return;
    const rounded = Math.round(px * 100) / 100;
    document.documentElement.dataset.u = String(rounded);
    readout.textContent = `u = ${rounded}px`;
    if (document.activeElement !== scaleInput) scaleInput.value = String(rounded);
  };
  scaleInput.addEventListener("input", () => {
    const px = parseFloat(scaleInput.value);
    if (!Number.isFinite(px) || px <= 0) return;
    document.documentElement.style.setProperty("--u", `${px}px`);
    syncScale();
  });

  let searchDialog: HTMLElement | null = null;
  let searchCommand: HTMLElement | null = null;
  const openSearch = (): void => {
    if (!searchDialog) {
      searchDialog = document.createElement("div");
      searchDialog.className = "dialog command-dialog";
      searchDialog.id = "component-search-dialog";
      searchDialog.setAttribute("role", "dialog");
      searchDialog.setAttribute("aria-modal", "true");
      searchDialog.setAttribute("aria-label", "Search components");
      const entries = [
        ...GUIDES.map((guide) => ({ name: guide.label, slug: guide.slug, group: "Guides" })),
        ...GROUPS.flatMap((group) =>
          group.components.map((name) => ({
            name,
            slug: slugify(name),
            group: group.label.replace(/^\d+\s*·\s*/, ""),
          })),
        ),
      ];
      searchDialog.innerHTML = `
        <div class="command">
          <input class="command-input" type="text" placeholder="Search components..." aria-label="Search components">
          <div class="command-list">
            ${entries.map((entry) => `<div class="command-item" data-value="${escapeHtml(entry.slug)}"><span>${escapeHtml(entry.name)}</span><span class="caption">${escapeHtml(entry.group)}</span></div>`).join("")}
          </div>
          <div class="command-empty">No components found.</div>
        </div>`;
      document.body.append(searchDialog);
      searchCommand = searchDialog.querySelector<HTMLElement>(".command");
      Modal.init(searchDialog);
      if (searchCommand) Command.init(searchCommand);
      searchCommand?.addEventListener("commandaction", (event) => {
        const detail = (event as CustomEvent<{ value: string }>).detail;
        if (!detail?.value) return;
        Modal.of(searchDialog)?.close();
        document.body.removeAttribute("data-sidebar-open");
        navigate(detail.value);
      });
    }
    Modal.of(searchDialog)?.open();
    setTimeout(() => {
      searchCommand?.querySelector<HTMLInputElement>(".command-input")?.focus();
    }, 80);
  };
  root.querySelector("#docs-search")?.addEventListener("click", openSearch);

  Sidebar.init(root);
  NativeSelect.init(root);
  syncScale();
  renderPage(routeFromUrl());
}

export { API };
