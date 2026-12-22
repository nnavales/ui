// Canonical API contract for the documentation JSON files.
//
// Everything that decides ordering, filtering or naming of the published
// API lives here. build-api.mjs extracts raw data from the sources; this
// module turns it into the stable contract rendered by apps/docs and
// frozen by system/scripts/api-freeze.mjs.

export const PROP_TIERS = {
  required: 0,
  primary: 1,
  common: 2,
  secondary: 3,
  children: 4,
  advanced: 5,
  class: 6,
};

const CLASS_NAMES = new Set(["className", "class"]);

const PRIMARY_PROPS = new Set([
  "items", "value", "defaultValue", "title", "source", "code", "config", "data",
  "option", "preset", "trigger", "content", "image", "imageSrc", "change",
  "changeLabel", "openValue", "defaultOpenValue", "placeholder", "label",
]);

const SECONDARY_PROPS = new Set([
  "size", "variant", "tone", "orientation", "cover", "footerSeparated", "interactive",
  "inverse", "centered", "destructive", "floating", "modal", "side", "align", "block",
  "between", "start", "searchable", "disabled", "invalid", "multiple",
  "showValue", "max", "min", "step", "locale", "mode", "format", "presets",
  "listLabel", "triggerLabel", "triggerHref", "status", "statusColor", "custom",
  "spacing", "perView", "screen", "required", "horizontal", "htmlFor", "emptyText",
  "groups", "options", "accent", "trend", "state", "highlight", "controlsEnd",
  "showControls", "showDots", "previousLabel", "nextLabel", "aria-label",
]);

const ADVANCED_PROPS = new Set([
  "style", "canvasStyle", "actionProps", "controls", "sortComparators",
]);

// Event callbacks that are part of the common surface of a component rather
// than advanced configuration. Everything else matching on[A-Z] is advanced.
const COMMON_EVENT_PROPS = new Set([
  "onChange", "onValueChange", "onOpenChange", "onAction", "onSelect",
]);

const TIER_BY_NAME = new Map([
  ... [...PRIMARY_PROPS].map((name) => [name, PROP_TIERS.primary]),
  ... [...SECONDARY_PROPS].map((name) => [name, PROP_TIERS.secondary]),
  ... [...ADVANCED_PROPS].map((name) => [name, PROP_TIERS.advanced]),
]);

export function tierOfProp(component, framework, prop) {
  const name = typeof prop === "string" ? prop : prop?.name;
  if (!name) return PROP_TIERS.common;
  if (CLASS_NAMES.has(name)) return PROP_TIERS.class;
  if (prop && typeof prop === "object" && prop.tier !== undefined) return prop.tier;
  if (prop && typeof prop === "object" && prop.optional === false) return PROP_TIERS.required;
  if (prop && typeof prop === "object" && (prop.kind === "slot" || prop.kind === "subcomponent")) {
    return PROP_TIERS.children;
  }
  if (prop && typeof prop === "object" && prop.kind === "event") {
    return COMMON_EVENT_PROPS.has(name) ? PROP_TIERS.common : PROP_TIERS.advanced;
  }
  if (/^on[A-Z]/.test(name)) {
    return COMMON_EVENT_PROPS.has(name) ? PROP_TIERS.common : PROP_TIERS.advanced;
  }
  return TIER_BY_NAME.get(name) ?? PROP_TIERS.common;
}

export function compareFields(a, b) {
  const ta = a && typeof a === "object" && a.tier !== undefined
    ? a.tier
    : tierOfProp(a?.component, a?.framework, a);
  const tb = b && typeof b === "object" && b.tier !== undefined
    ? b.tier
    : tierOfProp(b?.component, b?.framework, b);
  if (ta !== tb) return ta - tb;
  // Array.prototype.sort is stable, so declaration order is preserved
  // inside each tier.
  return 0;
}

// --- descriptions -----------------------------------------------------------

const PROP_TYPE_OVERRIDES = {
  ScrollArea: { orientation: '"vertical" | "horizontal"' },
  Input: { size: '"sm" | "md" | "lg"' },
  Spinner: { size: '"sm" | "md" | "lg"' },
};

const PROP_VALUES_OVERRIDES = {
  ScrollArea: { orientation: ["vertical", "horizontal"] },
  Input: { size: ["sm", "md", "lg"] },
  Spinner: { size: ["sm", "md", "lg"] },
};

const PROP_DESCRIPTION_OVERRIDES = {
  Avatar: {
    imageSrc: "When set, renders a bare `<img>` instead of fallback content.",
  },
  Combobox: {
    onValueChange: "Fires when the selected value changes.",
  },
  Slider: {
    onValueChange: "Fires when the selected value changes.",
  },
  ToggleGroup: {
    onValueChange: "Fires when the selected value changes.",
  },
  Select: {
    onValueChange: "Fires when the selected value changes.",
  },
  Progress: {
    onValueChange: "Fires when the value changes.",
  },
};

const JS_API_DESCRIPTIONS = {
  init: "Initializes component instances inside a root.",
  of: "Returns the controller attached to an element.",
  destroy: "Destroys component instances inside a root.",
  create: "Creates a detached element from options.",
  mount: "Mounts a component into a container.",
  render: "Renders the component into an element.",
  show: "Shows a toast and returns its id.",
  dismiss: "Dismisses a toast by id.",
  promise: "Shows a toast that follows a promise.",
  update: "Updates an active toast.",
  setAccent: "Updates the accent color at runtime.",
  date: "Date helpers exposed by Calendar.",
  months: "Month names used by Calendar.",
  weekdays: "Weekday names used by Calendar.",
  format: "Formats a date with the given pattern and locale.",
  open: "Opens the component.",
  close: "Closes the component.",
  validate: "Validates a preset configuration and returns an error message, or null when valid.",
  refresh: "Re-renders the chart with the current theme tokens.",
  expand: "Opens the chart in the expanded modal.",
  collapse: "Closes the expanded chart modal.",
  presets: "Registry of available chart presets.",
  theme: "Current chart theme tokens.",
};

const DESCRIPTIONS = {
  code: "Source code to render.",
  items: "Items to render.",
  groups: "Groups of items.",
  options: "Option entries to render.",
  value: "Controlled value.",
  defaultValue: "Initial value when uncontrolled.",
  placeholder: "Placeholder text.",
  searchable: "Enables filtering by text.",
  size: "Visual size.",
  disabled: "Disables interaction.",
  invalid: "Marks the control as invalid.",
  multiple: "Allows multiple values or open items.",
  min: "Minimum allowed value.",
  max: "Maximum allowed value.",
  step: "Step increment between allowed values.",
  locale: "Locale used for labels and dates.",
  orientation: "Layout orientation.",
  showValue: "Shows the numeric value.",
  statusColor: "Color of the status indicator.",
  status: "Status indicator variant.",
  language: "Language for syntax highlighting.",
  filename: "File name shown in the header.",
  lineNumbers: "Shows line numbers.",
  highlight: "Line range to highlight, for example \"2-3\".",
  collapsedHeight: "Collapsed content height in pixels.",
  header: "Shows the header bar.",
  copy: "Shows the copy button.",
  copyLabel: "Accessible label for the copy button.",
  style: "Additional inline styles.",
  variant: "Visual variant.",
  tone: "Semantic color tone.",
  label: "Accessible label or visible label text.",
  format: "Display format for the selected value.",
  mode: "Selection mode.",
  presets: "Preset choices shown in the picker.",
  listLabel: "Accessible label for the tab list.",
  triggerLabel: "Makes the whole row clickable; used as the accessible name.",
  triggerHref: "When set with triggerLabel, renders the trigger as a link.",
  emptyText: "Text shown when there are no results.",
  htmlFor: "ID of the control labelled by this element.",
  horizontal: "Lays out the field horizontally.",
  required: "Marks the field as required.",
  custom: "Uses custom content or styling.",
  screen: "Centers content in the viewport.",
  spacing: "Gap between slides.",
  perView: "Number of slides visible at once.",
  maxWidth: "Maximum inline size.",
  maxHeight: "Maximum block size.",
  minColumnWidth: "Minimum column width.",
  maxColumns: "Maximum number of columns.",
  gap: "Gap between items.",
  imageAlt: "Alt text for the image.",
  className: "Additional CSS classes.",
  class: "Additional CSS classes.",
  controller: "Bindable engine controller.",
  "aria-label": "Accessible label for the element.",
  onChange: "Fires when the value changes.",
  onValueChange: "Fires when the value changes.",
  onOpenChange: "Fires when visibility changes.",
  onAction: "Fires when an action is selected.",
};

function humanize(name) {
  return name
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/^./, (char) => char.toUpperCase())
    .toLowerCase();
}

function defaultDescription(name) {
  if (DESCRIPTIONS[name]) return DESCRIPTIONS[name];
  if (/^on[A-Z]/.test(name)) return "Event handler.";
  return `The ${name} value.`;
}

function cleanDescription(description) {
  if (!description) return "";
  return String(description)
    .replace(/\s*Synced through the engine controller when changed\./g, "")
    .replace(/Called when the value changes through the controller\./g, "Called when the value changes.")
    .replace(/\s*Bindable engine controller\./g, "")
    .replace(/\s*Bindable controller\./g, "")
    .replace(/\s*Props:\s*`[^`]*`(?:,\s*`[^`]*`)*\.?/gi, "")
    .replace(new RegExp("[`\\s]*\\b(?:className|class|children|controller)\\b[`\\s,]*", "g"), " ")
    .replace(/\s+\./g, ".")
    .replace(/\s{2,}/g, " ")
    .trim();
}

// --- subcomponents ----------------------------------------------------------

const SUBCOMPONENT_SPECS = {
  Table: [
    ["Table", "Root table element (`table`).", []],
    ["TableHeader", "Header section (`thead`).", []],
    ["TableBody", "Body section (`tbody`).", []],
    ["TableFooter", "Footer section (`tfoot`).", []],
    ["TableRow", "Row (`tr`).", []],
    ["TableHead", "Header cell (`th`).", [{ name: "scope", type: '"col" | "row" | "colgroup" | "rowgroup"', defaultValue: '"col"', description: "Header cell scope." }]],
    ["TableCell", "Data cell (`td`).", []],
    ["TableCaption", "Caption (`caption`).", []],
    ["TableScroll", "Scrollable region wrapper.", [
      { name: "tabIndex", type: "number", defaultValue: "0", description: "Focusable scroll region index." },
      { name: "role", type: "string", defaultValue: '"region"', description: "Accessible role of the scroll region." },
    ]],
  ],
  DataTable: [
    ["DataTable", "Root data table. Supports sorting, selection, row actions and load-more handlers.", []],
    ["DataTableScroll", "Scrollable region wrapper.", [
      { name: "tabIndex", type: "number", defaultValue: "0", description: "Focusable scroll region index." },
      { name: "role", type: "string", defaultValue: '"region"', description: "Accessible role of the scroll region." },
    ]],
    ["DataTableSortButton", "Sort trigger for a column header marked with `data-sort-key`.", [
      { name: "icon", type: "boolean", defaultValue: "true", description: "Renders the sort glyph after the label." },
    ]],
  ],
  Pagination: [
    ["Pagination", "Root navigation element.", [{ name: "aria-label", type: "string", defaultValue: '"Pagination"', description: "Accessible label for the navigation." }]],
    ["PaginationContent", "List container (`ol`).", []],
    ["PaginationItem", "List item (`li`).", []],
    ["PaginationLink", "Page link or button.", [
      { name: "href", type: "string", description: "Link target; renders the control as a link." },
      { name: "current", type: "boolean", defaultValue: "false", description: "Marks the current page." },
      { name: "disabled", type: "boolean", defaultValue: "false", description: "Disables the control." },
    ]],
    ["PaginationPrevious", "Previous page control.", [{ name: "aria-label", type: "string", defaultValue: '"Previous"', description: "Accessible label for the button." }]],
    ["PaginationNext", "Next page control.", [{ name: "aria-label", type: "string", defaultValue: '"Next"', description: "Accessible label for the button." }]],
    ["PaginationEllipsis", "Ellipsis placeholder between pages.", []],
  ],
  Sidebar: [
    ["Sidebar", "Root aside.", []],
    ["SidebarGroup", "Collapsible navigation group.", [
      { name: "label", type: "ReactNode | Snippet", description: "Group label content." },
      { name: "defaultExpanded", type: "boolean", defaultValue: "false", description: "Initial expanded state." },
    ]],
    ["SidebarLink", "Navigation link.", [
      { name: "href", type: "string", description: "Link target." },
      { name: "current", type: "boolean", defaultValue: "false", description: "Marks the current page." },
    ]],
  ],
  NavigationMenu: [
    ["NavigationMenu", "Root navigation menu.", [
      { name: "indicator", type: "boolean", defaultValue: "false", description: "Renders the active-item indicator." },
      { name: "onOpenChange", type: "(detail: NavigationMenuChangeDetail) => void", description: "Fires when open state changes." },
    ]],
    ["NavigationMenuItem", "Menu item wrapper.", []],
    ["NavigationMenuTrigger", "Trigger button that opens a menu panel.", []],
    ["NavigationMenuContent", "Dropdown panel content.", []],
    ["NavigationMenuLink", "Link inside a menu item or panel.", [
      { name: "href", type: "string", description: "Link target." },
      { name: "current", type: "boolean", defaultValue: "false", description: "Marks the current page." },
    ]],
  ],
  ContextMenu: [
    ["ContextMenu", "Root context menu.", [{ name: "trigger", type: "ReactNode | Snippet", description: "Area that opens the menu on right click." }]],
    ["ContextMenuItem", "Menu item.", [
      { name: "value", type: "string", description: "Action value reported on selection." },
      { name: "destructive", type: "boolean", defaultValue: "false", description: "Applies destructive styling." },
    ]],
    ["ContextMenuCheckboxItem", "Checkbox menu item.", [
      { name: "value", type: "string", description: "Action value reported on selection." },
      { name: "defaultChecked", type: "boolean", defaultValue: "false", description: "Initial checked state." },
    ]],
    ["ContextMenuRadioGroup", "Group wrapper for radio menu items.", []],
    ["ContextMenuRadioItem", "Radio menu item.", [
      { name: "value", type: "string", description: "Action value reported on selection." },
      { name: "defaultChecked", type: "boolean", defaultValue: "false", description: "Initial checked state." },
    ]],
    ["ContextMenuSub", "Submenu wrapper.", []],
    ["ContextMenuSubTrigger", "Trigger that opens a submenu.", [{ name: "value", type: "string", description: "Action value reported on selection." }]],
    ["ContextMenuSubContent", "Submenu content.", []],
    ["ContextMenuLabel", "Section label.", []],
    ["ContextMenuSeparator", "Separator between groups.", []],
    ["ContextMenuShortcut", "Keyboard shortcut hint.", []],
  ],
  Carousel: [
    ["Carousel", "Root carousel.", [
      { name: "value", type: "number", description: "Controlled active index." },
      { name: "defaultValue", type: "number", description: "Initial active index." },
      { name: "perView", type: "number", defaultValue: "1", description: "Slides visible at once." },
      { name: "spacing", type: "string", description: "Gap between slides." },
    ]],
    ["CarouselItem", "Slide wrapper.", []],
  ],
  Resizable: [
    ["ResizableGroup", "Group container.", [{ name: "vertical", type: "boolean", defaultValue: "false", description: "Stacks panels vertically." }]],
    ["ResizablePanel", "Panel.", [{ name: "defaultSize", type: "number", description: "Initial percentage size." }]],
    ["ResizableHandle", "Drag handle.", [{ name: "visible", type: "boolean", defaultValue: "true", description: "Shows the grip affordance." }]],
  ],
};

// --- field normalization ----------------------------------------------------

function slotTypeFor(framework) {
  return framework === "react" ? "ReactNode" : "Snippet";
}

function isSlotType(type) {
  const value = String(type || "").replace(/\s+/g, " ").trim();
  if (!value) return false;
  const parts = value.split("|").map((part) => part.trim());
  return parts.every((part) => ["ReactNode", "Snippet", "string"].includes(part)) &&
    parts.some((part) => part === "ReactNode" || part === "Snippet");
}

function isEventProp(prop) {
  return /^on[A-Z]/.test(prop.name) && String(prop.type || "").includes("=>");
}

function slotDescription(name, component) {
  if (component === "Avatar" && name === "children") {
    return "Initials or other fallback content when `imageSrc` is not set.";
  }
  if (component === "Item") {
    if (name === "title") return "Item title.";
    if (name === "description") return "Secondary text below the title.";
    if (name === "icon") return "Leading icon. Ignored when `imageSrc` is set.";
    if (name === "actions") return "Trailing actions.";
  }
  if (component === "MetricCard") {
    if (name === "title") return "Card title.";
    if (name === "value") return "Main metric value.";
    if (name === "icon") return "Optional icon shown in the header.";
    if (name === "actions") return "Header action controls.";
    if (name === "change") return "Delta value shown in the trend badge.";
    if (name === "changeLabel") return "Context text next to the change badge.";
    if (name === "footer") return "Footer content.";
  }
  if (component === "Attachment") {
    if (name === "title") return "File name or title.";
    if (name === "icon") return "Leading icon.";
    if (name === "description") return "Secondary text (size, status).";
    if (name === "actions") return "Trailing actions.";
    if (name === "children") return "Extra content between body and actions.";
  }
  if (component === "Empty") {
    if (name === "icon") return "Icon shown above the title.";
    if (name === "title") return "Empty state title.";
    if (name === "description") return "Supporting text below the title.";
    if (name === "children") return "Actions rendered below the description.";
  }
  if (component === "Field") {
    if (name === "title") return "Field label content.";
    if (name === "description") return "Help text shown below the field.";
    if (name === "error") return "Validation error content.";
    if (name === "children") return "Fields rendered inside the group.";
  }
  if (component === "Callout" && name === "title") return "Callout title.";
  if (name === "title") {
    if (component === "Card") return "Structured header title.";
    if (component === "Dialog" || component === "Sheet") return `${component} title.`;
    return "Title content.";
  }
  if (name === "icon") {
    if (component === "Dialog") return "Icon shown in the header.";
    return "Icon content.";
  }
  if (name === "description") {
    if (component === "Card") return "Structured header description.";
    if (component === "Dialog" || component === "Sheet") return "Supporting text below the title.";
    return "Description content.";
  }
  if (name === "error") return "Validation error content.";
  if (name === "label") return "Optional label shown above the bar.";
  if (name === "content") {
    if (component === "Popover") return "Popover content.";
    if (component === "Tooltip") return "Tooltip content.";
    if (component === "HoverCard") return "Hover card content.";
    return "Content shown in the overlay.";
  }
  if (name === "footer") {
    if (component === "Dialog" || component === "Sheet") return "Footer actions.";
    return "Footer content.";
  }
  if (name === "actions") return "Trailing actions.";
  if (name === "action") return "Action shown at the top-right of the header.";
  if (name === "header") return "Free-form header content. Takes precedence over title, description and action.";
  if (name === "value") return "Main metric value.";
  if (name === "change") return "Delta value shown in the trend badge.";
  if (name === "changeLabel") return "Context text next to the change badge.";
  if (name === "trigger") {
    if (component === "ContextMenu") return "Area that opens the menu on right click.";
    if (component === "DropdownMenu") return "Element that opens the menu.";
    if (component === "HoverCard") return "Element that reveals the card on hover.";
    if (component === "Tooltip") return "Element that shows the tooltip.";
    if (component === "Popover") return "Element that toggles the popover.";
    return "Trigger element.";
  }
  if (name === "image") return "Image shown at the top of the card (or as cover background).";
  if (name === "nav") return "Navigation content.";
  if (name === "children") {
    if (component === "Card") return "Main card content.";
    if (component === "Command") return "Custom list content (takes precedence over items and groups).";
    if (component === "Sidebar") return "Navigation content.";
    if (component === "Carousel" || component === "CarouselItem") return "Slides.";
    if (component === "Resizable") return "Panels and handles.";
    if (component === "DropdownMenu") return "Menu content.";
    if (component === "ContextMenu") return "Menu content.";
    if (component === "Dialog") return "Dialog body content.";
    if (component === "Sheet") return "Sheet body content.";
    if (component === "Modal") return "Modal content.";
    if (component === "AmbientBackground") return "Content rendered above the background.";
    if (component === "DataTable") return "Full table markup: scroll region, table, head and body.";
    if (component === "Select" || component === "Combobox") return "Custom content rendered inside the component.";
    return "Content rendered inside the component.";
  }
  return `${humanize(name)} content.`;
}
function normalizeProp(prop, component, framework, peerProp) {
  const override = PROP_DESCRIPTION_OVERRIDES[component]?.[prop.name] ?? PROP_DESCRIPTION_OVERRIDES[prop.name];
  const candidates = framework === "react"
    ? [prop.description, peerProp?.description]
    : [peerProp?.description, prop.description];
  const source = candidates.map((text) => cleanDescription(text)).find(Boolean);
  const description = override ?? source ?? defaultDescription(prop.name);
  const type = PROP_TYPE_OVERRIDES[component]?.[prop.name] ?? prop.type ?? "";
  return {
    name: prop.name,
    type,
    optional: prop.optional !== false,
    defaultValue: prop.defaultValue ?? "-",
    description,
    values: [
      ...(PROP_VALUES_OVERRIDES[component]?.[prop.name] ??
        (Array.isArray(prop.values) ? prop.values : [])),
    ],
  };
}

function normalizeSlot(slot, component, framework) {
  return {
    name: slot.name,
    type: slotTypeFor(framework),
    optional: slot.optional !== false,
    defaultValue: slot.defaultValue ?? "-",
    description: slotDescription(slot.name, component),
  };
}

function eventDescription(component, name, raw) {
  const override = PROP_DESCRIPTION_OVERRIDES[component]?.[name] ?? PROP_DESCRIPTION_OVERRIDES[name];
  if (override) return override;
  let description = cleanDescription(raw)
    .replace(new RegExp(`^${component}:\\s*`), "")
    .trim();
  if (description && description !== "Event handler.") {
    description = description.charAt(0).toUpperCase() + description.slice(1);
    return description;
  }
  return defaultDescription(name);
}

function normalizeEvent(event, component) {
  return {
    name: event.name,
    type: event.type ?? "(detail: unknown) => void",
    optional: event.optional !== false,
    defaultValue: event.defaultValue ?? "-",
    description: eventDescription(component, event.name, event.description),
  };
}

function subcomponentsFor(component, framework) {
  const specs = SUBCOMPONENT_SPECS[component];
  if (!specs) return [];
  const classProp = framework === "react" ? "className" : "class";
  return specs.map(([name, description, props]) => ({
    name,
    type: "Component",
    description,
    props: [
      ...props.map((prop) => ({
        name: prop.name,
        type: prop.type,
        optional: prop.optional !== false,
        defaultValue: prop.defaultValue ?? "-",
        description: prop.description,
        values: prop.values ?? [],
      })),
      ...(component === "Table"
        ? [{ name: classProp, type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes.", values: [] }]
        : []),
    ],
  }));
}

const SYNC_CHILDREN_EXCEPTIONS = new Set(["Spacer", "Toast", "Table"]);

function normalizeFrameworkComponentInternal(component, framework, entry, peer) {
  const rawProps = [...(entry.props || [])];
  const peerProps = [...(peer?.props || [])];
  const peerSlots = [...(peer?.slots || [])];
  const rawSlots = [...(entry.slots || [])];
  const rawEvents = [...(entry.events || [])];

  const subcomponentNames = new Set((SUBCOMPONENT_SPECS[component] || []).map(([name]) => name));
  const subcomponents = subcomponentsFor(component, framework);

  const slotsByName = new Map();
  const props = [];
  const events = [];
  const eventNames = new Set();
  const peerPropByName = new Map(peerProps.map((prop) => [prop.name, prop]));

  const addSlot = (source) => {
    if (!source?.name) return;
    if (subcomponentNames.has(source.name)) return;
    if (!slotsByName.has(source.name)) {
      slotsByName.set(source.name, normalizeSlot(source, component, framework));
    }
  };

  for (const slot of rawSlots) addSlot(slot);
  for (const prop of rawProps) {
    if (subcomponentNames.has(prop.name)) continue;
    if (prop.name === "children" || isSlotType(prop.type)) {
      addSlot(prop);
      continue;
    }
    props.push(prop);
  }
  for (const prop of peerSlots) addSlot(prop);
  for (const prop of peerProps) {
    if (prop.name === "children") addSlot({ ...prop, description: prop.description });
  }

  // Callbacks live in events, never in props.
  for (const prop of [...props]) {
    if (isEventProp(prop)) {
      if (!eventNames.has(prop.name)) {
        eventNames.add(prop.name);
        events.push(normalizeEvent({
          name: prop.name,
          type: prop.type,
          description: prop.description,
        }, component));
      }
      props.splice(props.indexOf(prop), 1);
    }
  }
  for (const event of rawEvents) {
    if (!event?.name || eventNames.has(event.name) || eventNames.has(`on${event.name[0].toUpperCase()}${event.name.slice(1)}`)) continue;
    eventNames.add(event.name);
    events.push(normalizeEvent(event, component));
  }

  // Real runtime parity fixes verified against the wrappers.
  if (component === "CodeBlock" && framework === "svelte" && !props.some((prop) => prop.name === "style")) {
    props.push({
      name: "style",
      type: "string",
      optional: true,
      defaultValue: "-",
      description: "Additional inline styles.",
      values: [],
    });
  }
  if (component === "Spacer") {
    props.length = 0;
    events.length = 0;
    slotsByName.clear();
  }

  // Children is a slot in every component whose runtime accepts it.
  if (!SYNC_CHILDREN_EXCEPTIONS.has(component) && !slotsByName.has("children")) {
    if (peer?.slots?.some((slot) => slot.name === "children") ||
        peer?.props?.some((prop) => prop.name === "children") ||
        rawProps.some((prop) => prop.name === "children") ||
        rawSlots.some((slot) => slot.name === "children")) {
      slotsByName.set("children", normalizeSlot({ name: "children" }, component, framework));
    }
  }

  // Normalize props, strip controller, and fill descriptions.
  const finalProps = [];
  const seenProps = new Set();
  for (const raw of props) {
    if (!raw?.name || seenProps.has(raw.name) || raw.name === "controller") continue;
    seenProps.add(raw.name);
    finalProps.push(normalizeProp(raw, component, framework, peerPropByName.get(raw.name)));
  }

  // Stable named slot order: named slots alphabetically, children last.
  const namedSlots = [...slotsByName.values()]
    .filter((slot) => slot.name !== "children")
    .sort((a, b) => a.name.localeCompare(b.name));
  const childrenSlot = slotsByName.get("children");
  const slots = childrenSlot ? [...namedSlots, childrenSlot] : namedSlots;

  // Sort events alphabetically for deterministic output.
  events.sort((a, b) => a.name.localeCompare(b.name));

  // Tier and sort props using the canonical tier order. Then attach slots,
  // children and subcomponents in the children tier and events in advanced.
  const rows = [];
  for (const prop of finalProps) {
    rows.push({ kind: "prop", field: prop, tier: tierOfProp(component, framework, prop), index: rows.length });
  }
  for (const slot of namedSlots) {
    rows.push({ kind: "slot", field: slot, tier: tierOfProp(component, framework, { ...slot, kind: "slot" }), index: rows.length });
  }
  if (childrenSlot) {
    rows.push({ kind: "slot", field: childrenSlot, tier: PROP_TIERS.children, index: rows.length });
  }
  for (const sub of subcomponents) {
    rows.push({ kind: "subcomponent", field: sub, tier: PROP_TIERS.children, index: rows.length });
  }
  for (const event of events) {
    rows.push({
      kind: "event",
      field: event,
      tier: tierOfProp(component, framework, { ...event, kind: "event" }),
      index: rows.length,
    });
  }
  rows.sort((a, b) => compareFields(a, b) || a.index - b.index);

  const result = {
    props: rows.filter((row) => row.kind === "prop").map((row) => row.field),
    events: rows.filter((row) => row.kind === "event").map((row) => row.field),
    slots: rows.filter((row) => row.kind === "slot").map((row) => row.field),
    subcomponents: rows.filter((row) => row.kind === "subcomponent").map((row) => row.field),
    _order: rows,
  };
  return result;
}

export function normalizeFrameworkComponent(component, framework, entry, peer = null) {
  const normalized = normalizeFrameworkComponentInternal(component, framework, entry, peer);
  const out = {
    props: normalized.props,
    events: normalized.events,
    slots: normalized.slots,
    subcomponents: normalized.subcomponents,
  };
  if (entry.cssOnly !== undefined) out.cssOnly = entry.cssOnly;
  if (entry.controller !== undefined) out.controller = entry.controller;
  if (entry.chart) out.chart = entry.chart;
  return out;
}

export function normalizeFrameworkComponents(react, svelte) {
  const reactOut = {};
  const svelteOut = {};
  for (const [component, entry] of Object.entries(react)) {
    reactOut[component] = normalizeFrameworkComponent(component, "react", entry, svelte[component] ?? null);
  }
  for (const [component, entry] of Object.entries(svelte)) {
    svelteOut[component] = normalizeFrameworkComponent(component, "svelte", entry, react[component] ?? null);
  }
  return { react: reactOut, svelte: svelteOut };
}

// --- vanilla API rules ------------------------------------------------------

// The user writes these attributes in markup or they form the declarative
// contract. Everything else discovered in the engine sources is internal.
// Chart: `data-chart` and `data-chart-config` are the documented declarative
// init hook used by Chart.init(); both stay public. `--icon-size` in Chart is
// an internal modal-close sizing token. `chart-card-canvas` and `chart-chrome`
// are internal layout pieces; `chart-card` and `chart-canvas` are public.
export const PUBLIC_ATTRIBUTE_RULES = {
  Accordion: ["data-multiple"],
  AmbientBackground: ["data-accent"],
  Breadcrumb: ["aria-current", "aria-hidden", "aria-label"],
  Calendar: ["data-calendar", "data-max", "data-min", "data-value"],
  Carousel: ["aria-current"],
  Chart: ["data-chart", "data-chart-config"],
  CodeBlock: ["data-line", "data-line-end"],
  Combobox: ["data-multiple", "data-value"],
  Command: ["aria-disabled", "data-empty-text", "data-value"],
  ContextMenu: ["aria-disabled", "data-value"],
  DataTable: ["aria-sort", "data-action", "data-check", "data-id", "data-numeric", "data-options", "data-sort-key"],
  DatePicker: ["data-format", "data-max", "data-min", "data-mode", "data-value"],
  DropdownMenu: ["aria-disabled", "data-align", "data-value"],
  HoverCard: ["data-align", "data-side"],
  Mermaid: ["data-theme"],
  NavigationMenu: ["aria-current"],
  Sidebar: ["aria-current"],
  Pagination: ["aria-current", "aria-disabled"],
  Popover: ["data-align", "data-side"],
  ScrollArea: ["aria-orientation"],
  Select: ["data-value"],
  Separator: ["aria-orientation"],
  Slider: ["aria-disabled", "aria-orientation", "data-max", "data-min", "data-step", "data-value"],
  Tabs: ["data-value"],
  Toc: ["aria-current"],
  Tooltip: ["data-align", "data-side"],
  Resizable: ["data-default-size"],
  CodeInline: ["data-theme"],
};

export const PUBLIC_CLASS_RULES = {
  Accordion: ["accordion", "accordion-content", "accordion-item", "accordion-trigger"],
  AmbientBackground: ["hero", "ambient-background-content"],
  Attachment: ["attachment", "attachment-done", "attachment-error", "attachment-uploading", "attachment-actions", "attachment-content", "attachment-description", "attachment-media", "attachment-title", "attachment-trigger"],
  Avatar: ["avatar", "avatar-lg", "avatar-sm", "avatar-group", "avatar-more", "avatar-status"],
  Badge: ["badge", "badge-custom"],
  Breadcrumb: ["breadcrumb", "breadcrumb-current", "breadcrumb-ellipsis", "breadcrumb-item", "breadcrumb-link", "breadcrumb-list", "breadcrumb-separator"],
  Button: ["btn", "btn-lg", "btn-sm", "btn-action", "btn-default", "btn-destructive", "btn-ghost", "btn-link", "btn-between", "btn-block", "btn-icon", "btn-start"],
  Calendar: ["calendar-basic"],
  Card: ["card", "card-action", "card-cover", "card-compact", "card-content", "card-description", "card-footer", "card-footer-separated", "card-header", "card-image", "card-inset", "card-interactive", "card-spacious", "card-title"],
  Carousel: ["carousel", "carousel-content", "carousel-controls", "carousel-controls-end", "carousel-dot", "carousel-dots", "carousel-item", "carousel-viewport"],
  Chart: ["chart-card", "chart-canvas"],
  Checkbox: ["checkbox"],
  CodeBlock: ["code-block", "code-block-content", "code-block-copy", "code-block-filename", "code-block-header", "code-block-show-more", "language-diff", "line-highlight", "line-numbers", "line-numbers-rows"],
  Combobox: ["combobox", "combobox-lg", "combobox-sm", "combobox-empty", "combobox-group", "combobox-group-label", "combobox-item"],
  Command: ["command", "command-dialog", "command-empty", "command-footer", "command-footer-hint", "command-group", "command-item", "command-item-icon", "command-label", "command-list", "command-search", "command-search-icon", "command-shortcut"],
  ContextMenu: ["context-menu", "context-menu-item-destructive", "context-menu-checkbox-item", "context-menu-content", "context-menu-group", "context-menu-item", "context-menu-label", "context-menu-radio-group", "context-menu-radio-item", "context-menu-separator", "context-menu-shortcut", "context-menu-sub", "context-menu-sub-content", "context-menu-sub-trigger"],
  DataTable: ["data-table", "data-table-primary", "data-table-actions", "data-table-empty", "data-table-scroll", "data-table-sort", "data-table-sort-icon", "data-table-truncate"],
  DatePicker: ["date-picker", "date-picker-chevron", "date-picker-content", "date-picker-layout", "date-picker-main", "date-picker-preset", "date-picker-presets", "date-picker-trigger", "date-picker-value"],
  Dialog: ["dialog", "dialog-destructive", "dialog-centered", "dialog-content", "dialog-description", "dialog-footer", "dialog-header", "dialog-icon", "dialog-title"],
  Modal: ["modal", "modal-open", "modal-close"],
  DropdownMenu: ["dropdown-menu", "dropdown-menu-item-destructive", "dropdown-menu-checkbox-item", "dropdown-menu-content", "dropdown-menu-group", "dropdown-menu-item", "dropdown-menu-label", "dropdown-menu-radio-group", "dropdown-menu-radio-item", "dropdown-menu-separator", "dropdown-menu-shortcut", "dropdown-menu-sub", "dropdown-menu-sub-content", "dropdown-menu-sub-trigger"],
  Empty: ["empty", "empty-actions", "empty-description", "empty-icon", "empty-title"],
  Field: ["field", "field-horizontal", "field-content", "field-description", "field-error", "field-group", "field-title"],
  HoverCard: ["hover-card", "hover-card-content"],
  Popover: ["popover", "popover-content"],
  Tooltip: ["tooltip", "tooltip-content"],
  Input: ["input", "input-lg", "input-sm"],
  Item: ["item", "item-actions", "item-description", "item-link", "item-media", "item-media-icon", "item-media-image", "item-title"],
  Kbd: ["kbd"],
  Label: ["label", "label-required"],
  Mermaid: ["mermaid", "mermaid-render", "mermaid-source"],
  MetricCard: ["metric-card", "metric-card-sm", "metric-card-actions", "metric-card-change", "metric-card-change-label", "metric-card-dot", "metric-card-footer", "metric-card-header", "metric-card-icon", "metric-card-title", "metric-card-value"],
  NativeSelect: ["native-select", "native-select-lg", "native-select-sm"],
  NavigationMenu: ["navigation-menu", "navigation-menu-content", "navigation-menu-item", "navigation-menu-link", "navigation-menu-list", "navigation-menu-trigger"],
  Pagination: ["pagination", "pagination-content", "pagination-ellipsis", "pagination-item", "pagination-link", "pagination-next", "pagination-previous"],
  Progress: ["progress", "progress-header", "progress-label", "progress-value", "progress-wrapper"],
  Radio: ["radio"],
  ScrollArea: ["scroll-area"],
  Select: ["select", "select-lg", "select-sm", "select-group", "select-group-label", "select-item", "select-search"],
  Separator: ["separator", "separator-vertical"],
  Sheet: ["sheet", "sheet-bottom", "sheet-content", "sheet-description", "sheet-floating", "sheet-footer", "sheet-header", "sheet-left", "sheet-right", "sheet-title", "sheet-top"],
  Sidebar: ["sidebar", "sidebar-actions", "sidebar-footer", "sidebar-group", "sidebar-group-content", "sidebar-group-label", "sidebar-header", "sidebar-link", "sidebar-nav", "sidebar-title"],
  Skeleton: ["skeleton"],
  Slider: ["slider"],
  Spinner: ["spinner", "spinner-lg", "spinner-sm", "spinner-custom"],
  Switch: ["switch"],
  Table: ["table", "table-cell", "table-footer", "table-head", "table-header", "table-row"],
  Tabs: ["tabs", "tabs-lg", "tabs-sm", "tabs-content", "tabs-count", "tabs-indicator", "tabs-line", "tabs-list", "tabs-trigger"],
  Textarea: ["textarea", "textarea-lg", "textarea-sm"],
  Toast: ["toast"],
  ToggleGroup: ["toggle-group", "toggle-group-lg", "toggle-group-sm", "toggle-group-vertical", "toggle-group-indicator", "toggle-group-item"],
  Callout: ["callout", "callout-body", "callout-danger", "callout-success", "callout-warning", "callout-title"],
  Center: ["center", "center-screen"],
  Cluster: ["cluster"],
  CodeInline: ["code-inline"],
  Container: ["container"],
  Grid: ["grid"],
  Stack: ["stack"],
  Toc: ["toc", "toc-link", "toc-list", "toc-title"],
  Resizable: ["resizable-group", "resizable-vertical", "resizable-handle-visible", "resizable-handle", "resizable-panel"],
  Spacer: ["spacer"],
};

const PUBLIC_CSS_VAR_RULES = {
  Carousel: ["--carousel-per-view", "--carousel-spacing", "--height", "--width"],
  Chart: ["--height", "--width"],
  CodeBlock: ["--code-block-collapsed-height", "--code-block-padding"],
  DataTable: ["--height", "--width"],
  Dialog: ["--height", "--width"],
  Popover: ["--height", "--width"],
  Sidebar: ["--width"],
  Tabs: ["--control-h"],
  Cluster: ["--cluster-gap"],
  Container: ["--container-max-height", "--container-max-width"],
  Grid: ["--grid-gap", "--grid-max-columns", "--grid-min-column-width"],
  Stack: ["--stack-gap"],
};

// CSS variables already covered by a framework prop. React and Svelte omit
// them from the base tables; Vanilla still prints all public variables.
export const CORE_TABLE_EXCLUSIONS = {
  Stack: { "--stack-gap": "gap" },
  Cluster: { "--cluster-gap": "gap" },
  Grid: {
    "--grid-gap": "gap",
    "--grid-min-column-width": "minColumnWidth",
    "--grid-max-columns": "maxColumns",
  },
  Container: {
    "--container-max-width": "maxWidth",
    "--container-max-height": "maxHeight",
  },
  Carousel: {
    "--carousel-per-view": "perView",
    "--carousel-spacing": "spacing",
  },
  CodeBlock: {
    "--code-block-collapsed-height": "collapsedHeight",
  },
};

const INTERNAL_FIELDS = [
  "controllerApi",
  "tokensUsed",
  "detailFields",
  "nestedOptions",
  "detailTypes",
  "cssClasses",
];

export function stripInternalFields(entry) {
  const out = { ...entry };
  for (const field of INTERNAL_FIELDS) delete out[field];
  return out;
}

const CLASS_KIND_ORDER = { Base: 0, Size: 1, Variant: 2, Layout: 3, Part: 4, State: 5 };
const SIZE_ORDER = ["sm", "md", "lg"];

const CLASS_DESCRIPTION_OVERRIDES = {
  Chart: {
    "chart-card": { kind: "Base", description: "Card container used when a chart is configured with header options." },
    "chart-canvas": { kind: "Part", description: "Canvas container filled by the chart engine." },
  },
  Field: { "field-group": { kind: "Layout", description: "Stack for grouping related fields." } },
  Card: {
    "card-compact": { kind: "Variant", description: "Compact padding." },
    "card-spacious": { kind: "Variant", description: "Spacious padding." },
    "card-interactive": { kind: "State", description: "Adds hover/press feedback for clickable cards." },
    "card-footer-separated": { kind: "Variant", description: "Shows a separator line above the footer." },
    "card-inset": { kind: "Part", description: "Nested block using the opposite surface tone." },
    "card-title": { kind: "Part", description: "Title inside the header." },
    "card-description": { kind: "Part", description: "Description inside the header." },
    "card-action": { kind: "Part", description: "Action area at the top-right of the header." },
    "card-header": { description: "Header container." },
    "card-content": { description: "Main content area." },
    "card-footer": { description: "Footer container." },
    "card-image": { description: "Image/media area." },
    "card-cover": { description: "Cover layout: image fills the card behind content." },
  },
};

const TOAST_OPTION_ORDER = ["title", "description", "type", "duration", "actionProps"];

const TOAST_OPTION_OVERRIDES = {
  type: { description: "Visual and semantic type of the toast.", defaultValue: '"default"' },
  title: { description: "Main toast text.", defaultValue: "-" },
  description: { description: "Secondary text shown below the title.", defaultValue: "-" },
  duration: { description: "Auto-dismiss time in ms. Use null to keep it visible until dismissed.", defaultValue: "5000" },
  actionProps: { description: "Optional action button shown in the toast.", defaultValue: "-", type: "{ children?: string; onClick?: () => void }" },
};

const OPTIONS_CLEARED = new Set([
  "Accordion", "Tabs", "Modal", "Sheet", "Popover", "Tooltip", "HoverCard",
  "DropdownMenu", "ContextMenu", "Command", "DatePicker", "Calendar", "Select",
  "Carousel", "Resizable", "AmbientBackground", "Mermaid", "CodeBlock", "Card",
  "MetricCard",
]);

function sortClassEntries(classes) {
  return [...classes].sort((a, b) => {
    const ka = CLASS_KIND_ORDER[a.kind] ?? 99;
    const kb = CLASS_KIND_ORDER[b.kind] ?? 99;
    if (ka !== kb) return ka - kb;
    if (a.kind === "Size" && b.kind === "Size") {
      const sa = SIZE_ORDER.findIndex((size) => a.name.endsWith(`-${size}`));
      const sb = SIZE_ORDER.findIndex((size) => b.name.endsWith(`-${size}`));
      if (sa !== sb) return (sa === -1 ? 99 : sa) - (sb === -1 ? 99 : sb);
    }
    return a.name.localeCompare(b.name);
  });
}

export function normalizeVanillaComponent(component, source) {
  const entry = stripInternalFields(structuredClone(source));

  const allowedClasses = new Set(PUBLIC_CLASS_RULES[component] ?? []);
  const override = CLASS_DESCRIPTION_OVERRIDES[component] ?? {};
  const classes = [];
  const seenClasses = new Set();
  for (const item of entry.classes || []) {
    if (!allowedClasses.has(item.name) || seenClasses.has(item.name)) continue;
    seenClasses.add(item.name);
    const patch = override[item.name] ?? {};
    classes.push({
      name: item.name,
      kind: patch.kind ?? item.kind,
      description: patch.description ?? item.description,
    });
  }
  if (component === "MetricCard" && !seenClasses.has("metric-card-sm")) {
    classes.push({ name: "metric-card-sm", kind: "Size", description: "Compact size." });
  }
  entry.classes = sortClassEntries(classes);

  const allowedAttrs = new Set(PUBLIC_ATTRIBUTE_RULES[component] ?? []);
  const seenAttrs = new Set();
  entry.dataAttributes = (entry.dataAttributes || [])
    .filter((attr) => allowedAttrs.has(attr.name) && !seenAttrs.has(attr.name) && seenAttrs.add(attr.name))
    .map((attr) => ({
      name: attr.name,
      values: [...new Set(attr.values || [])].sort(),
      defaultValue: attr.defaultValue ?? "-",
    }))
    .sort((a, b) => a.name.localeCompare(b.name));

  const allowedVars = new Set(PUBLIC_CSS_VAR_RULES[component] ?? []);
  entry.cssVars = (entry.cssVars || [])
    .filter((variable) => allowedVars.has(variable.name))
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((variable) => ({ name: variable.name, value: variable.value ?? "-" }));

  let options = [];
  if (component === "Toast") {
    const byName = new Map((entry.options || []).map((option) => [option.name, option]));
    options = TOAST_OPTION_ORDER.filter((name) => byName.has(name)).map((name) => {
      const option = byName.get(name);
      const patch = TOAST_OPTION_OVERRIDES[name] ?? {};
      return {
        name,
        type: patch.type ?? option.type,
        values: Array.isArray(option.values) ? [...option.values] : [],
        optional: option.optional !== false,
        defaultValue: patch.defaultValue ?? option.defaultValue ?? "-",
        description: patch.description ?? (cleanDescription(option.description) || defaultDescription(name)),
      };
    });
  } else if (component === "Chart" && entry.chart) {
    options = (entry.chart.config || []).map((option) => ({ ...option, values: [...(option.values || [])] }));
  }
  entry.options = options;
  if (OPTIONS_CLEARED.has(component)) entry.options = [];

  entry.jsApi = (entry.jsApi || []).map((method) => ({
    name: method.name,
    type: method.type ?? "",
    optional: method.optional === true,
    description:
      String(method.description ?? "").replace(/\s+/g, " ").trim() ||
      JS_API_DESCRIPTIONS[method.name] ||
      `${humanize(method.name)} helper.`,
  }));
  entry.coreEvents = [...new Set(entry.coreEvents || [])].sort();
  entry.dataAttributes = entry.dataAttributes || [];
  entry.cssVars = entry.cssVars || [];
  entry.classes = entry.classes || [];
  entry.options = entry.options || [];
  return entry;
}

export function normalizeVanillaComponents(components) {
  const out = {};
  for (const [component, entry] of Object.entries(components)) {
    const normalized = normalizeVanillaComponent(component, entry);
    // Preserve everything else (version/name/description/chart) and keep
    // key order stable across runs.
    out[component] = {
      name: normalized.name ?? component,
      description: normalized.description ?? "",
      jsApi: normalized.jsApi,
      coreEvents: normalized.coreEvents,
      options: normalized.options,
      classes: normalized.classes,
      dataAttributes: normalized.dataAttributes,
      cssVars: normalized.cssVars,
      ...(normalized.chart ? { chart: normalized.chart } : {}),
    };
  }
  return out;
}
