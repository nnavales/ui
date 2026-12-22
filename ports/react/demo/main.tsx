import { StrictMode, useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { resolveToken } from "@nnavales/ui";
import "../../../system/dist/ui-library.css";
import {
  Badge,
  Button,
  Command,
  Input,
  Label,
  Modal,
  NativeSelect,
  Sidebar,
  SidebarGroup,
} from "@nnavales/ui/react";
import { Glyph } from "../src/icon.js";
import { buildSections } from "./sections.tsx";

// Catalog order mirrors ports/web/groups.js: impact first, difficulty
// only as a tiebreaker.
const CATALOG_GROUPS = [
  {
    id: "intro",
    label: "0 · Introducción",
    components: ["Introduction"],
  },
  {
    id: "base",
    label: "1 · Base transversal",
    components: [
      "Button", "Label", "Stack", "Center", "Grid", "Sizes", "Sizing", "Responsive", "Container",
      "Cluster", "Item", "Spacer", "Separator", "Field", "Kbd", "Empty", "Breadcrumb",
    ],
  },
  {
    id: "shared",
    label: "2 · Primitivas compartidas",
    components: ["Select", "Modal", "Popover", "Calendar", "Card", "ScrollArea"],
  },
  {
    id: "controls",
    label: "3 · Controles hoja",
    components: [
      "Input", "Checkbox", "Radio", "Switch", "Slider", "Textarea",
      "Progress", "ToggleGroup", "NativeSelect", "Badge", "Avatar",
      "MetricCard", "Skeleton", "Spinner", "Attachment", "Toast", "Table", "DataTable", "CodeBlock",
    ],
  },
  {
    id: "structure",
    label: "4 · Estructura y overlays",
    components: [
      "Accordion", "Tabs", "Pagination", "Dialog", "Sheet",
      "Tooltip", "HoverCard", "Carousel", "Resizable", "Sidebar", "Combobox",
      "Command", "DropdownMenu", "ContextMenu", "NavigationMenu",
    ],
  },
  {
    id: "composed",
    label: "5 · Compuestos",
    components: ["Chart", "DatePicker", "AmbientBackground", "Mermaid"],
  },
] as const;

const slug = (value: string): string =>
  String(value).toLowerCase().replace(/[^a-z0-9]+/g, "-");

const PAGE_LAYOUTS = [
  ["page-xs", "XS · 480px"],
  ["page-sm", "SM · 640px"],
  ["page-md", "MD · 768px"],
  ["page-lg", "LG · 1024px"],
  ["page-xl", "XL · 1280px"],
  ["page-2xl", "2XL · 1536px"],
  ["page-full", "Full · no max"],
] as const;

const LANGUAGES = ["en-US", "en", "es", "es-AR", "es-ES"] as const;

const isMobileViewport = (): boolean =>
  window.matchMedia("(max-width: 900px)").matches;

function ThemeIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 3a7 7 0 1 0 0 14V3Z" />
      <path d="M12 3v14" />
      <circle cx="12" cy="12" r="9" />
    </svg>
  );
}

function CollapseIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M9 3v18" />
    </svg>
  );
}

function BurgerIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 6h16M4 12h16M4 18h16" />
    </svg>
  );
}

function Demo() {
  const [themeEpoch, setThemeEpoch] = useState(0);

  const [layout, setLayout] = useState<string>("page-lg");
  const [lang, setLang] = useState<string>(() => {
    const stored = localStorage.getItem("ui-lang");
    if (stored) document.documentElement.lang = stored;
    return stored ?? document.documentElement.lang ?? "en-US";
  });
  const [scaleText, setScaleText] = useState("4");
  const [readout, setReadout] = useState("u = 4px");
  const [currentSlug, setCurrentSlug] = useState(
    () => location.hash.slice(1) || "introduction",
  );
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const px = parseFloat(resolveToken("--u", "width"));
    if (!Number.isFinite(px)) return;
    const rounded = Math.round(px * 100) / 100;
    document.documentElement.dataset.u = String(rounded);
    setReadout(`u = ${rounded}px`);
    setScaleText((previous) =>
      document.activeElement?.id === "u-input" ? previous : String(rounded),
    );
  }, []);

  useEffect(() => {
    const syncCurrent = () => {
      setCurrentSlug(location.hash.slice(1) || "introduction");
    };
    syncCurrent();
    window.addEventListener("hashchange", syncCurrent);
    return () => window.removeEventListener("hashchange", syncCurrent);
  }, []);

  useEffect(() => {
    if (!searchOpen) return;
    const timer = setTimeout(() => {
      document.querySelector<HTMLInputElement>("#component-search-dialog .command-input")?.focus();
    }, 80);
    return () => clearTimeout(timer);
  }, [searchOpen]);

  const closeMobileSidebar = (): void => {
    document.body.removeAttribute("data-sidebar-open");
  };

  const toggleSidebar = (): void => {
    if (isMobileViewport()) {
      document.body.toggleAttribute("data-sidebar-open");
      return;
    }
    document.body.toggleAttribute("data-sidebar-collapsed");
  };

  const toggleTheme = (): void => {
    const root = document.documentElement;
    root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
    // The shader bakes theme colors at init, so rebuild ambient hosts.
    setThemeEpoch((epoch) => epoch + 1);
  };

  const onScaleChange = (value: string): void => {
    setScaleText(value);
    const px = parseFloat(value);
    if (!Number.isFinite(px) || px <= 0) return;
    document.documentElement.style.setProperty("--u", `${px}px`);
    document.documentElement.dataset.u = String(px);
    setReadout(`u = ${Math.round(px * 100) / 100}px`);
  };

  const onLangChange = (value: string): void => {
    localStorage.setItem("ui-lang", value);
    location.reload();
  };

  const onSearchAction = (value: string): void => {
    const target = document.getElementById(value);
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
    history.replaceState(null, "", `#${value}`);
    setCurrentSlug(value);
    setSearchOpen(false);
    closeMobileSidebar();
  };

  // Memoized so sidebar state changes (scale typing, layout, current
  // link) reuse the same element tree instead of rebuilding every
  // section. Interactive demo state lives inside the sections.
  const sections = useMemo(() => buildSections({ themeEpoch }), [themeEpoch]);

  const searchGroups = [
    {
      items: CATALOG_GROUPS.flatMap((group) =>
        group.components.map((component) => ({
          value: slug(component),
          label: (
            <>
              <span>{component}</span>
              <span
                className="command-shortcut"
                style={{ opacity: 0.6, fontSize: "var(--text-xs)" }}
              >
                {group.label.replace(/^\d+\s*·\s*/, "")}
              </span>
            </>
          ),
        })),
      ),
    },
  ];

  return (
    <div className="layout" data-react-ready="true">
      <Sidebar
        id="nav"
        navId="nav-groups"
        aria-label="Catalog"
        header={
          <>
            <span className="sidebar-title heading-2">UI Library</span>
            <Button
              id="sidebar-collapse"
              variant="ghost"
              icon
              aria-label="Collapse sidebar"
              aria-controls="nav"
              onClick={toggleSidebar}
            >
              <CollapseIcon />
            </Button>
          </>
        }
        nav={
          <>
            <div className="sidebar-group" id="sidebar-actions">
              <button className="sidebar-link" id="theme" type="button" onClick={toggleTheme}>
                <ThemeIcon />
                <span>Theme</span>
              </button>
              <button
                className="sidebar-link"
                id="search-cmd"
                type="button"
                onClick={() => setSearchOpen(true)}
              >
                <Glyph name="search" />
                <span>Search</span>
              </button>
            </div>
            <div className="sidebar-group" id="sidebar-controls">
              <span className="sidebar-group-label">Settings</span>
              <div className="sidebar-group-content">
                <div className="field-group">
                  <div className="field">
                    <Label htmlFor="page-layout">Layout</Label>
                    <NativeSelect
                      id="page-layout"
                      value={layout}
                      onChange={(event) => setLayout(event.target.value)}
                      options={PAGE_LAYOUTS.map(([value, label]) => ({ value, label }))}
                    />
                  </div>
                  <div className="field">
                    <Label htmlFor="lang-select">Language</Label>
                    <NativeSelect
                      id="lang-select"
                      value={lang}
                      onChange={(event) => onLangChange(event.target.value)}
                      options={LANGUAGES.map((value) => ({ value, label: value }))}
                    />
                  </div>
                  <div className="field">
                    <Label htmlFor="u-input">Scale (u)</Label>
                    <Input
                      id="u-input"
                      type="number"
                      min={1}
                      max={12}
                      step={0.25}
                      value={scaleText}
                      onChange={(event) => onScaleChange(event.target.value)}
                    />
                    <div className="cluster">
                      <Badge id="readout">{readout}</Badge>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            {CATALOG_GROUPS.map((group) => (
              <SidebarGroup key={group.id} label={group.label} defaultExpanded>
                {group.components.map((component) => {
                  const componentSlug = slug(component);
                  return (
                    <a
                      key={component}
                      href={`#${componentSlug}`}
                      className="sidebar-link"
                      aria-current={currentSlug === componentSlug ? "page" : undefined}
                      onClick={() => {
                        setCurrentSlug(componentSlug);
                        closeMobileSidebar();
                      }}
                    >
                      {component}
                    </a>
                  );
                })}
              </SidebarGroup>
            ))}
          </>
        }
        footer={<span className="caption">Local catalog</span>}
      />
      <div
        className="sidebar-backdrop no-print"
        id="sidebar-backdrop"
        onClick={closeMobileSidebar}
      />
      <div className="catalog-content">
        <div className="toolbar no-print">
          <Button
            id="sidebar-toggle"
            variant="ghost"
            icon
            aria-label="Open menu"
            aria-controls="nav"
            onClick={toggleSidebar}
          >
            <BurgerIcon />
          </Button>
        </div>
        <main id="catalog" className={`page ${layout}`}>
          {CATALOG_GROUPS.map((group) => (
            <section key={group.id} className="catalog-group" id={`group-${group.id}`}>
              <h2 className="heading-2">{group.label}</h2>
              {group.components.map((component) => (
                <div
                  key={component}
                  className="catalog-component"
                  id={slug(component)}
                >
                  <h2 className="heading-2" style={{ marginBlockEnd: "var(--spacing-4)" }}>
                    {component}
                  </h2>
                  {sections[component]}
                </div>
              ))}
            </section>
          ))}
        </main>
      </div>
      <Modal
        id="component-search-dialog"
        className="dialog command-dialog"
        label="Search components"
        open={searchOpen}
        onOpenChange={(detail) => setSearchOpen(detail.open)}
      >
        <Command
          placeholder="Search components..."
          emptyText="No components found."
          groups={searchGroups}
          inputProps={{ "aria-label": "Search components" }}
          onAction={(detail) => onSearchAction(detail.value)}
        />
      </Modal>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Demo />
  </StrictMode>,
);
