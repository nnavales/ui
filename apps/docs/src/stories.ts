// Story-backed live examples for generic component pages. File stories are
// loaded lazily from examples/ at runtime; inline entries cover the newer
// core components that have no story file yet.
export interface StoryRef {
  component: string;
  path: string;
}

export const STORY_FILES: Record<string, StoryRef> = {
  "introduction": { component: "Introduction", path: "../../../examples/introduction/introduction.stories.js" },
  "button": { component: "Button", path: "../../../examples/foundations/button.stories.js" },
  "label": { component: "Label", path: "../../../examples/foundations/label.stories.js" },
  "stack": { component: "Stack", path: "../../../examples/foundations/stack.stories.js" },
  "center": { component: "Center", path: "../../../examples/foundations/center.stories.js" },
  "grid": { component: "Grid", path: "../../../examples/foundations/grid.stories.js" },
  "sizes": { component: "Sizes", path: "../../../examples/foundations/sizes.stories.js" },
  "sizing": { component: "Sizing", path: "../../../examples/foundations/sizing.stories.js" },
  "responsive": { component: "Responsive", path: "../../../examples/foundations/responsive.stories.js" },
  "container": { component: "Container", path: "../../../examples/foundations/container.stories.js" },
  "cluster": { component: "Cluster", path: "../../../examples/foundations/cluster.stories.js" },
  "item": { component: "Item", path: "../../../examples/foundations/item.stories.js" },
  "spacer": { component: "Spacer", path: "../../../examples/foundations/spacer.stories.js" },
  "separator": { component: "Separator", path: "../../../examples/foundations/separator.stories.js" },
  "field": { component: "Field", path: "../../../examples/foundations/field.stories.js" },
  "kbd": { component: "Kbd", path: "../../../examples/foundations/kbd.stories.js" },
  "empty": { component: "Empty", path: "../../../examples/foundations/empty.stories.js" },
  "breadcrumb": { component: "Breadcrumb", path: "../../../examples/foundations/breadcrumb.stories.js" },
  "select": { component: "Select", path: "../../../examples/forms/select.stories.js" },
  "modal": { component: "Modal", path: "../../../examples/forms/modal.stories.js" },
  "popover": { component: "Popover", path: "../../../examples/forms/popover.stories.js" },
  "calendar": { component: "Calendar", path: "../../../examples/forms/calendar.stories.js" },
  "card": { component: "Card", path: "../../../examples/foundations/card.stories.js" },
  "scroll-area": { component: "ScrollArea", path: "../../../examples/forms/scroll-area.stories.js" },
  "input": { component: "Input", path: "../../../examples/foundations/input.stories.js" },
  "checkbox": { component: "Checkbox", path: "../../../examples/foundations/checkbox.stories.js" },
  "radio": { component: "Radio", path: "../../../examples/foundations/radio.stories.js" },
  "switch": { component: "Switch", path: "../../../examples/foundations/switch.stories.js" },
  "slider": { component: "Slider", path: "../../../examples/forms/slider.stories.js" },
  "textarea": { component: "Textarea", path: "../../../examples/foundations/textarea.stories.js" },
  "progress": { component: "Progress", path: "../../../examples/foundations/progress.stories.js" },
  "toggle-group": { component: "ToggleGroup", path: "../../../examples/forms/toggle-group.stories.js" },
  "native-select": { component: "NativeSelect", path: "../../../examples/foundations/native-select.stories.js" },
  "badge": { component: "Badge", path: "../../../examples/foundations/badge.stories.js" },
  "avatar": { component: "Avatar", path: "../../../examples/foundations/avatar.stories.js" },
  "metric-card": { component: "MetricCard", path: "../../../examples/foundations/metric-card.stories.js" },
  "skeleton": { component: "Skeleton", path: "../../../examples/foundations/skeleton.stories.js" },
  "spinner": { component: "Spinner", path: "../../../examples/foundations/spinner.stories.js" },
  "attachment": { component: "Attachment", path: "../../../examples/foundations/attachment.stories.js" },
  "toast": { component: "Toast", path: "../../../examples/forms/toast.stories.js" },
  "table": { component: "Table", path: "../../../examples/foundations/table.stories.js" },
  "data-table": { component: "DataTable", path: "../../../examples/data/data-table.stories.js" },
  "code-block": { component: "CodeBlock", path: "../../../examples/data/code-block.stories.js" },
  "accordion": { component: "Accordion", path: "../../../examples/forms/accordion.stories.js" },
  "tabs": { component: "Tabs", path: "../../../examples/forms/tabs.stories.js" },
  "pagination": { component: "Pagination", path: "../../../examples/foundations/pagination.stories.js" },
  "dialog": { component: "Dialog", path: "../../../examples/foundations/dialog.stories.js" },
  "sheet": { component: "Sheet", path: "../../../examples/foundations/sheet.stories.js" },
  "tooltip": { component: "Tooltip", path: "../../../examples/foundations/tooltip.stories.js" },
  "hover-card": { component: "HoverCard", path: "../../../examples/foundations/hover-card.stories.js" },
  "carousel": { component: "Carousel", path: "../../../examples/data/carousel.stories.js" },
  "resizable": { component: "Resizable", path: "../../../examples/forms/resizable.stories.js" },
  "sidebar": { component: "Sidebar", path: "../../../examples/foundations/sidebar.stories.js" },
  "combobox": { component: "Combobox", path: "../../../examples/forms/combobox.stories.js" },
  "command": { component: "Command", path: "../../../examples/forms/command.stories.js" },
  "dropdown-menu": { component: "DropdownMenu", path: "../../../examples/menus/dropdown-menu.stories.js" },
  "context-menu": { component: "ContextMenu", path: "../../../examples/menus/context-menu.stories.js" },
  "navigation-menu": { component: "NavigationMenu", path: "../../../examples/menus/navigation-menu.stories.js" },
  "header": { component: "Header", path: "../../../examples/components/header.stories.js" },
  "chart": { component: "Chart", path: "../../../examples/data/chart.stories.js" },
  "date-picker": { component: "DatePicker", path: "../../../examples/forms/date-picker.stories.js" },
  "ambient-background": { component: "AmbientBackground", path: "../../../examples/data/ambient-background.stories.js" },
  "mermaid": { component: "Mermaid", path: "../../../examples/data/mermaid.stories.js" },
};

export const INLINE_EXAMPLES: Record<string, string> = {
  callout: `<div class="callout" role="note"><div class="callout-body"><p class="callout-title">Heads up</p><p>This is a callout. It carries notes that stay visible next to the content they describe.</p></div></div>`,
  "code-inline": `<p class="body">Run <code class="code-inline">npm install @nnavales/ui</code> to add the library to a project.</p>`,
  toc: `<nav class="toc" aria-label="On this page"><p class="toc-title">On this page</p><ul class="toc-list"><li><a class="toc-link" href="#api" aria-current="true">API</a></li><li><a class="toc-link" href="#examples">Examples</a></li></ul></nav>`,
};

export const storyLabel = (slug: string): string =>
  STORY_FILES[slug]?.path.replace(/^\.\.\/\.\.\/\.\.\//, "") ?? "";
