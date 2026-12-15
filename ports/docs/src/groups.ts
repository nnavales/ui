export interface DocsGroup {
  id: string;
  label: string;
  components: string[];
}

export const GROUPS: DocsGroup[] = [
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
      "Callout", "Chip", "CodeInline",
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
      "Command", "DropdownMenu", "ContextMenu", "NavigationMenu", "Toc", "Preview", "PageLayout",
    ],
  },
  {
    id: "composed",
    label: "5 · Compuestos",
    components: ["Chart", "DatePicker", "AmbientBackground", "Mermaid"],
  },
];

export const GUIDES = [
  { slug: "getting-started", label: "Getting started" },
  { slug: "tokens", label: "Tokens y escala u" },
  { slug: "theming", label: "Theming" },
  { slug: "accessibility", label: "Accesibilidad" },
  { slug: "changelog", label: "Changelog" },
  { slug: "playground", label: "Playground" },
] as const;

export const slugify = (value: string): string =>
  value.toLowerCase().replace(/[^a-z0-9]+/g, "-");

export const groupOf = (component: string): DocsGroup =>
  GROUPS.find((group) => group.components.includes(component)) ?? GROUPS[0]!;
