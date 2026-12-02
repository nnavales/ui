// Catalog order: impact first, difficulty only as a tiebreaker.
// Components that others consume (Button, Icons, Select, Modal...) come before
// the leaves that depend on them.
export const GROUPS = [
  {
    id: "intro",
    label: "0 · Introducción",
    components: ["Introduction"],
  },
  {
    id: "base",
    label: "1 · Base transversal",
    components: [
      "Button", "Icons", "Label", "Stack", "Center", "Grid", "Container",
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
      "Input", "InputGroup", "Checkbox", "Radio", "Switch", "Slider", "Textarea",
      "Progress", "ButtonGroup", "NativeSelect", "Badge", "Avatar", "Alert",
      "MetricCard", "Skeleton", "Spinner", "Attachment", "Toast", "Table", "CodeBlock",
    ],
  },
  {
    id: "structure",
    label: "4 · Estructura y overlays",
    components: [
      "Accordion", "Collapsible", "Tabs", "Pagination", "Dialog", "Sheet",
      "Tooltip", "HoverCard", "Carousel", "Resizable", "Sidebar", "Combobox",
      "Command", "DropdownMenu", "ContextMenu", "Menubar", "NavigationMenu",
    ],
  },
  {
    id: "composed",
    label: "5 · Compuestos",
    components: ["Chart", "ChartCatalog", "DatePicker", "AmbientBackground"],
  },
];

const INDEX = new Map();
GROUPS.forEach((group, level) => {
  group.components.forEach((name, order) => {
    INDEX.set(name, { group, level, order });
  });
});

/** Resolve the group entry for a story title such as "Forms/Button". */
export const groupOf = (title) => {
  const name = String(title ?? "").split("/").pop();
  return INDEX.get(name) ?? { group: { id: "other", label: "6 · Otros" }, level: GROUPS.length, order: 0 };
};

export const slug = (value) => String(value).toLowerCase().replace(/[^a-z0-9]+/g, "-");

/** Resolve a ?only= filter to a group id or a component slug. */
export const matchesOnly = (title, only) => {
  if (!only) return true;
  const { group } = groupOf(title);
  if (only === group.id) return true;
  return slug(title.split("/").pop()) === only;
};
