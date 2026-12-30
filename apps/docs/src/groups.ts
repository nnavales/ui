export interface DocsGroup {
  id: string;
  label: string;
  components: string[];
}

export const GROUPS: DocsGroup[] = [
  {
    id: "layout",
    label: "1 · Layout and text",
    components: [
      "Stack", "Center", "Grid", "Container", "Cluster", "Spacer", "Separator",
      "ScrollArea", "Kbd", "CodeInline", "Callout", "Empty",
    ],
  },
  {
    id: "controls",
    label: "2 · Controls",
    components: [
      "Button", "Label", "Field", "Input", "Textarea", "Checkbox", "Radio",
      "Switch", "Slider", "Select", "NativeSelect", "Calendar", "Combobox", "ToggleGroup",
    ],
  },
  {
    id: "feedback",
    label: "3 · Feedback",
    components: ["Badge", "Avatar", "Progress", "Skeleton", "Spinner", "Toast", "MetricCard"],
  },
  {
    id: "structure",
    label: "4 · Structure and navigation",
    components: [
      "Card", "Item", "Table", "DataTable", "Attachment", "Accordion", "Tabs",
      "Breadcrumb", "Pagination", "Sidebar", "NavigationMenu", "Header",
    ],
  },
  {
    id: "overlays",
    label: "5 · Overlays",
    components: [
      "Modal", "Dialog", "Sheet", "Popover", "Tooltip", "HoverCard",
      "DropdownMenu", "ContextMenu", "Command",
    ],
  },
  {
    id: "composed",
    label: "6 · Composed",
    components: [
      "DatePicker", "Chart", "Carousel", "Resizable", "AmbientBackground",
      "Mermaid", "CodeBlock", "Toc",
    ],
  },
];

export const GUIDES = [
  { slug: "introduction", label: "Introduction" },
  { slug: "getting-started", label: "Getting started" },
  { slug: "tokens", label: "Tokens and the u scale" },
  { slug: "sizes", label: "Sizes" },
  { slug: "sizing", label: "Sizing" },
  { slug: "responsive", label: "Responsive" },
  { slug: "theming", label: "Theming" },
  { slug: "accessibility", label: "Accessibility" },
  { slug: "changelog", label: "Changelog" },
] as const;

export const slugify = (value: string): string =>
  value
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1-$2")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-");

export const groupOf = (component: string): DocsGroup =>
  GROUPS.find((group) => group.components.includes(component)) ?? GROUPS[0]!;
