// React wrapper API reference for every catalog component, in
// Prop / Type / Default form. This documents `@nnavales/ui/react`,
// not the vanilla engine. Keep it in sync with ports/react/src
// when a wrapper prop changes.
export type ApiRow = { prop: string; type: string; defaultValue: string };
export type ApiEntry = {
  title: string;
  description: string;
  code?: string;
  rows: readonly ApiRow[];
};

const row = (prop: string, type: string, defaultValue = "-"): ApiRow => ({
  prop,
  type,
  defaultValue,
});

const cssOnlyRows = (extra: readonly ApiRow[] = []): readonly ApiRow[] => [
  ...extra,
  row("className", "string", "-"),
  row("...rest", "HTMLAttributes", "-"),
  row("ref", "HTMLElement", "-"),
];

export const API_DATA: Record<string, ApiEntry> = {
  Introduction: { title: "Introduction", description: "", rows: [] },

  Stack: {
    title: "Stack",
    description: "Stack is a CSS-only layout utility that owns vertical spacing for its children.",
    code: `<div className="stack">
  <div>Row 1</div>
  <div>Row 2</div>
</div>`,
    rows: cssOnlyRows([
      row("children", "ReactNode"),
      row("style", "CSSProperties", "-"),
    ]),
  },
  Center: {
    title: "Center",
    description: "Center is a CSS-only layout utility that centers content on both axes.",
    code: `<div className="center">
  <Badge>Centered</Badge>
</div>`,
    rows: cssOnlyRows([row("children", "ReactNode")]),
  },
  Grid: {
    title: "Grid",
    description: "Grid is a CSS-only layout utility with intrinsic responsive columns, no breakpoints needed.",
    code: `<div className="grid">
  <div>Tile 1</div>
  <div>Tile 2</div>
</div>`,
    rows: cssOnlyRows([
      row("children", "ReactNode"),
      row("style", "CSSProperties", "-"),
    ]),
  },
  Sizes: {
    title: "Sizes",
    description: "The size system shared by controls. Explicit per-control size is the last tool; scale and context come first.",
    code: `<Button size="sm">Small</Button>
<Button>Default</Button>
<Button size="lg">Large</Button>`,
    rows: [
      row("size", '"sm" | "md" | "lg"', '"md"'),
      row("className", "string", "-"),
    ],
  },
  Sizing: {
    title: "Sizing",
    description: "Three layers, from general to specific: the global --u scale, container context, and explicit per-control size classes.",
    code: `<div style={{ "--u": "0.5rem" }}>
  <Button>Rescaled by context</Button>
</div>`,
    rows: [
      row("--u", "CSS custom property", "0.25rem"),
      row("--control-h", "CSS custom property", "-"),
    ],
  },
  Responsive: { title: "Responsive", description: "", rows: [] },
  Container: {
    title: "Container",
    description: "Container is a CSS-only layout utility that caps width and centers horizontally.",
    code: `<div className="container">Content</div>`,
    rows: cssOnlyRows([
      row("children", "ReactNode"),
      row("style", "CSSProperties", "-"),
    ]),
  },
  Cluster: {
    title: "Cluster",
    description: "Cluster is a CSS-only layout utility for composing related elements in a wrapping row.",
    code: `<div className="cluster">
  <Badge>One</Badge>
  <Badge>Two</Badge>
</div>`,
    rows: cssOnlyRows([row("children", "ReactNode")]),
  },
  Spacer: {
    title: "Spacer",
    description: "Spacer is a CSS-only flexible empty element that absorbs free space in a flex layout.",
    code: `<div className="cluster">
  <Button>Start</Button>
  <span className="spacer" />
  <Button>End</Button>
</div>`,
    rows: cssOnlyRows([]),
  },

  Button: {
    title: "Button",
    description: "The Button component is a wrapper around the button element that adds a variety of styles and functionality, such as btn-ghost and btn-destructive variants.",
    code: `import { Button } from "@nnavales/ui/react"

export function ButtonDemo() {
  return (
    <div className="cluster">
      <Button variant="action">Button</Button>
      <Button icon aria-label="Submit">
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>
      </Button>
    </div>
  )
}`,
    rows: [
      row("variant", '"default" | "ghost" | "destructive" | "action" | "link"', '"default"'),
      row("size", '"sm" | "md" | "lg"', '"md"'),
      row("icon", "boolean", "false"),
      row("block", "boolean", "false"),
      row("between", "boolean", "false"),
      row("start", "boolean", "false"),
      row("type", "string", '"button"'),
      row("className", "string", "-"),
      row("children", "ReactNode", "-"),
    ],
  },
  Label: {
    title: "Label",
    description: "The Label component associates text with a form control, by htmlFor or by wrapping it.",
    code: `import { Input, Label } from "@nnavales/ui/react"

export function LabelDemo() {
  return (
    <div>
      <Label htmlFor="email" required>
        Email
      </Label>
      <Input id="email" type="email" required />
    </div>
  )
}`,
    rows: [
      row("htmlFor", "string", "-"),
      row("required", "boolean", "false"),
      row("children", "ReactNode", "-"),
      row("className", "string", "-"),
    ],
  },
  Item: {
    title: "Item",
    description: "The Item component is a list row with media, title, description and actions. It renders an anchor when href is provided.",
    code: `import { Item } from "@nnavales/ui/react"

export function ItemDemo() {
  return (
    <Item
      href="#"
      media={
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><path d="m9 12 2 2 4-4" /></svg>
      }
      title="Deploy finished"
      description="Build 482 passed all checks."
    />
  )
}`,
    rows: [
      row("href", "string", "-"),
      row("media | imageSrc", "ReactNode | string", "-"),
      row("title", "ReactNode", "-"),
      row("description", "ReactNode", "-"),
      row("actions", "ReactNode", "-"),
      row("className", "string", "-"),
    ],
  },
  Separator: {
    title: "Separator",
    description: "The Separator component renders a horizontal rule alone, or a ruled line with centered content when children are provided.",
    code: `import { Separator } from "@nnavales/ui/react"

export function SeparatorDemo() {
  return <Separator>or</Separator>
}`,
    rows: [
      row("orientation", '"horizontal" | "vertical"', '"horizontal"'),
      row("children", "ReactNode", "-"),
      row("className", "string", "-"),
    ],
  },
  Field: {
    title: "Field",
    description: "The Field component is the form-field shell: title, description and error around a control.",
    code: `import { Field, Input } from "@nnavales/ui/react"

export function FieldDemo() {
  return (
    <Field title="Email" htmlFor="email" description="We never share it.">
      <Input id="email" type="email" />
    </Field>
  )
}`,
    rows: [
      row("title", "ReactNode", "-"),
      row("htmlFor", "string", "-"),
      row("description", "ReactNode", "-"),
      row("error", "ReactNode", "-"),
      row("horizontal", "boolean", "false"),
      row("children", "ReactNode", "-"),
      row("className", "string", "-"),
    ],
  },
  Kbd: {
    title: "Kbd",
    description: "The Kbd component renders a keyboard key hint.",
    code: `import { Kbd } from "@nnavales/ui/react"

export function KbdDemo() {
  return (
    <p>
      Press <Kbd>Ctrl</Kbd> + <Kbd>K</Kbd> to search.
    </p>
  )
}`,
    rows: cssOnlyRows([row("children", "ReactNode")]),
  },
  Empty: {
    title: "Empty",
    description: "The Empty component is the empty-state block with media, title, description and actions.",
    code: `import { Button, Empty } from "@nnavales/ui/react"

export function EmptyDemo() {
  return (
    <Empty
      media={
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><path d="M12 16v-4" /><path d="M12 8h.01" /></svg>
      }
      title="Nothing here yet"
      description="Create your first item to get started."
    >
      <Button size="sm">Create item</Button>
    </Empty>
  )
}`,
    rows: [
      row("media", "ReactNode", "-"),
      row("title", "ReactNode", "-"),
      row("description", "ReactNode", "-"),
      row("children", "ReactNode", "-"),
      row("className", "string", "-"),
    ],
  },
  Breadcrumb: {
    title: "Breadcrumb",
    description: "The Breadcrumb component renders a trail of pages with separators and a current-page marker.",
    code: `import { Breadcrumb } from "@nnavales/ui/react"

export function BreadcrumbDemo() {
  return (
    <Breadcrumb
      items={[
        { type: "page", label: "Home", href: "#" },
        { type: "page", label: "Docs", href: "#" },
        { type: "page", label: "Current", current: true },
      ]}
    />
  )
}`,
    rows: [
      row("items", "BreadcrumbEntry[]", "-"),
      row("aria-label", "string", '"Breadcrumb"'),
      row("className", "string", "-"),
    ],
  },

  Select: {
    title: "Select",
    description: "The Select component is a listbox whose ref exposes the engine controller (open, close, getValue, setValue).",
    code: `import { Select } from "@nnavales/ui/react"

export function SelectDemo() {
  return (
    <Select
      placeholder="Select a fruit"
      items={[
        { value: "apple", label: "Apple" },
        { value: "banana", label: "Banana" },
      ]}
      onValueChange={(detail) => detail.value}
    />
  )
}`,
    rows: [
      row("items", "SelectItemData[]", "-"),
      row("groups", "SelectGroupData[]", "-"),
      row("children", "ReactNode", "-"),
      row("value", "string | null", "-"),
      row("defaultValue", "string | null", "-"),
      row("placeholder", "string", '""'),
      row("label", "string", "-"),
      row("searchable", "boolean", "false"),
      row("searchPlaceholder", "string", "-"),
      row("searchInputProps", "InputHTMLAttributes", "-"),
      row("disabled", "boolean", "false"),
      row("invalid", "boolean", "false"),
      row("onValueChange", "(detail: SelectChangeDetail) => void", "-"),
      row("className", "string", "-"),
      row("ref", "ElementController<SelectController>", "-"),
    ],
  },
  Modal: {
    title: "Modal",
    description: "The Modal component is the unstyled dialog primitive: overlay, focus trap, Escape, stack and scroll lock. Its ref exposes a ModalHandle.",
    code: `import { Modal } from "@nnavales/ui/react"
import { useRef } from "react"
import type { ModalHandle } from "@nnavales/ui/react"

export function ModalDemo() {
  const ref = useRef<ModalHandle>(null)
  return (
    <>
      <button className="btn" onClick={(e) => ref.current?.open(e.currentTarget)}>
        Open modal
      </button>
      <Modal ref={ref} label="Example modal">
        <div className="dialog">Panel content</div>
      </Modal>
    </>
  )
}`,
    rows: [
      row("open", "boolean", "-"),
      row("defaultOpen", "boolean", "false"),
      row("onOpenChange", "(detail: ModalChangeDetail) => void", "-"),
      row("label", "string", "-"),
      row("children", "ReactNode", "-"),
      row("className", "string", "-"),
      row("ref", "ModalHandle", "-"),
    ],
  },
  Popover: {
    title: "Popover",
    description: "The Popover component shows a panel anchored to its trigger. Its ref exposes the engine controller.",
    code: `import { Button, Popover } from "@nnavales/ui/react"

export function PopoverDemo() {
  return (
    <Popover
      trigger={<Button>Click me</Button>}
      content={<p>Popover content.</p>}
    />
  )
}`,
    rows: [
      row("trigger", "ReactNode", "-"),
      row("content", "ReactNode", "-"),
      row("side", '"top" | "bottom" | "left" | "right"', '"bottom"'),
      row("align", '"start" | "center" | "end"', "-"),
      row("open", "boolean", "-"),
      row("defaultOpen", "boolean", "false"),
      row("onOpenChange", "(detail: PopoverChangeDetail) => void", "-"),
      row("className", "string", "-"),
      row("ref", "ElementController<PopoverController>", "-"),
    ],
  },
  Calendar: {
    title: "Calendar",
    description: "The Calendar component renders its full month grid through the engine inside an empty host.",
    code: `import { Calendar } from "@nnavales/ui/react"

export function CalendarDemo() {
  return (
    <Calendar
      defaultValue="2026-01-15"
      onChange={(detail) => detail.value}
    />
  )
}`,
    rows: [
      row("value", "string | null", "-"),
      row("defaultValue", "string | null", "-"),
      row("mode", '"single" | "range"', '"single"'),
      row("min", "string | Date | null", "-"),
      row("max", "string | Date | null", "-"),
      row("locale", '"en" | "es"', "-"),
      row("onChange", "(detail: CalendarChangeDetail) => void", "-"),
      row("onNavigate", "(detail: CalendarNavigateDetail) => void", "-"),
      row("onHover", "(detail: CalendarHoverDetail) => void", "-"),
      row("onFocusMove", "(detail: CalendarFocusMoveDetail) => void", "-"),
      row("className", "string", "-"),
      row("ref", "ElementController<CalendarController>", "-"),
    ],
  },
  Card: {
    title: "Card",
    description: "The Card component is a presentational surface with image, header, content and footer slots.",
    code: `import { Button, Card } from "@nnavales/ui/react"

export function CardDemo() {
  return (
    <Card header={<strong>Card title</strong>} footer={<Button size="sm">Read more</Button>}>
      <p>Card content.</p>
    </Card>
  )
}`,
    rows: [
      row("image", "ReactNode", "-"),
      row("cover", "boolean", "false"),
      row("header", "ReactNode", "-"),
      row("footer", "ReactNode", "-"),
      row("children", "ReactNode", "-"),
      row("className", "string", "-"),
      row("ref", "HTMLDivElement", "-"),
    ],
  },
  ScrollArea: {
    title: "ScrollArea",
    description: "The ScrollArea component is a scrollable region. Overflow defaults render from the wrapper; the engine fills the localized accessible name.",
    code: `import { ScrollArea } from "@nnavales/ui/react"

export function ScrollAreaDemo() {
  return (
    <ScrollArea aria-label="Notes list" style={{ height: "10rem" }}>
      <ul>
        <li>First note</li>
        <li>Second note</li>
      </ul>
    </ScrollArea>
  )
}`,
    rows: [
      row("orientation", '"vertical" | "horizontal"', '"vertical"'),
      row("tabIndex", "number", "0"),
      row("role", "string", '"region"'),
      row("children", "ReactNode", "-"),
      row("className", "string", "-"),
      row("ref", "ElementController<ScrollAreaHandle>", "-"),
    ],
  },

  Input: {
    title: "Input",
    description: "The Input component is a wrapper around the input element with the library size scale.",
    code: `import { Input } from "@nnavales/ui/react"

export function InputDemo() {
  return <Input placeholder="Your name" aria-label="Name" />
}`,
    rows: [
      row("size", '"sm" | "md" | "lg"', '"md"'),
      row("type", "string", '"text"'),
      row("value | defaultValue", "string | number", "-"),
      row("onChange", "ChangeEventHandler", "-"),
      row("className", "string", "-"),
      row("ref", "HTMLInputElement", "-"),
    ],
  },
  Checkbox: {
    title: "Checkbox",
    description: "The Checkbox component is a CSS-only native checkbox. Set indeterminate through a ref callback.",
    code: `import { Checkbox, Label } from "@nnavales/ui/react"

export function CheckboxDemo() {
  return (
    <Label>
      <Checkbox defaultChecked /> Accept terms
    </Label>
  )
}`,
    rows: [
      row("checked", "boolean", "-"),
      row("defaultChecked", "boolean", "false"),
      row("disabled", "boolean", "false"),
      row("name | value", "string", "-"),
      row("className", "string", "-"),
      row("ref", "HTMLInputElement", "-"),
    ],
  },
  Radio: {
    title: "Radio",
    description: "The Radio component is a CSS-only native radio. Group radios with a shared name.",
    code: `import { Label, Radio } from "@nnavales/ui/react"

export function RadioDemo() {
  return (
    <Label>
      <Radio name="plan" defaultChecked /> Basic
    </Label>
  )
}`,
    rows: [
      row("checked", "boolean", "-"),
      row("defaultChecked", "boolean", "false"),
      row("name | value", "string", "-"),
      row("disabled", "boolean", "false"),
      row("className", "string", "-"),
      row("ref", "HTMLInputElement", "-"),
    ],
  },
  Switch: {
    title: "Switch",
    description: "The Switch component is a CSS-only switch. State comes from the native checked property.",
    code: `import { Label, Switch } from "@nnavales/ui/react"

export function SwitchDemo() {
  return (
    <Label>
      <Switch defaultChecked /> Notifications
    </Label>
  )
}`,
    rows: [
      row("checked", "boolean", "-"),
      row("defaultChecked", "boolean", "false"),
      row("disabled", "boolean", "false"),
      row("name | value", "string", "-"),
      row("className", "string", "-"),
      row("ref", "HTMLInputElement", "-"),
    ],
  },
  Slider: {
    title: "Slider",
    description: "The Slider component builds its track, fill and thumbs through the engine inside an empty host.",
    code: `import { Slider } from "@nnavales/ui/react"

export function SliderDemo() {
  return (
    <Slider
      aria-label="Volume"
      defaultValue={35}
      min={0}
      max={100}
      onValueChange={(detail) => detail.values}
    />
  )
}`,
    rows: [
      row("value", "number | readonly number[]", "-"),
      row("defaultValue", "number | readonly number[]", "0"),
      row("min", "number", "0"),
      row("max", "number", "100"),
      row("orientation", '"horizontal" | "vertical"', '"horizontal"'),
      row("disabled", "boolean", "false"),
      row("onValueChange", "(detail: SliderChangeDetail) => void", "-"),
      row("className", "string", "-"),
      row("ref", "ElementController<SliderController>", "-"),
    ],
  },
  Textarea: {
    title: "Textarea",
    description: "The Textarea component wraps the native textarea with the engine drag-to-resize grip.",
    code: `import { Textarea } from "@nnavales/ui/react"

export function TextareaDemo() {
  return <Textarea aria-label="Notes" defaultValue="Hello world" rows={3} />
}`,
    rows: [
      row("size", '"sm" | "md" | "lg"', '"md"'),
      row("value | defaultValue", "string", "-"),
      row("rows", "number", "-"),
      row("disabled", "boolean", "false"),
      row("className", "string", "-"),
      row("ref", "HTMLTextAreaElement", "-"),
    ],
  },
  Progress: {
    title: "Progress",
    description: "The Progress component is a progress bar with label and percentage output owned by the engine.",
    code: `import { Progress } from "@nnavales/ui/react"

export function ProgressDemo() {
  return <Progress label="Upload" defaultValue={60} />
}`,
    rows: [
      row("value", "number", "-"),
      row("defaultValue", "number", "0"),
      row("max", "number", "100"),
      row("label", "ReactNode", "-"),
      row("showValue", "boolean", "true"),
      row("onValueChange", "(detail: ProgressChangeDetail) => void", "-"),
      row("className", "string", "-"),
      row("ref", "ElementController<ProgressController>", "-"),
    ],
  },
  ToggleGroup: {
    title: "ToggleGroup",
    description: "The ToggleGroup component is a single-select group of toggle buttons owned by the engine.",
    code: `import { ToggleGroup } from "@nnavales/ui/react"

export function ToggleGroupDemo() {
  return (
    <ToggleGroup
      aria-label="Alignment"
      defaultValue="center"
      items={[
        { value: "left", label: "Left" },
        { value: "center", label: "Center" },
        { value: "right", label: "Right" },
      ]}
      onValueChange={(detail) => detail.value}
    />
  )
}`,
    rows: [
      row("items", "ToggleGroupItem[]", "-"),
      row("value", "string | null", "-"),
      row("defaultValue", "string | null", "-"),
      row("orientation", '"horizontal" | "vertical"', '"horizontal"'),
      row("size", '"sm" | "md" | "lg"', '"md"'),
      row("onValueChange", "(detail: ToggleGroupChangeDetail) => void", "-"),
      row("className", "string", "-"),
      row("ref", "ElementController<ToggleGroupController>", "-"),
    ],
  },
  NativeSelect: {
    title: "NativeSelect",
    description: "The NativeSelect component is the native select in its layout wrapper, fully controlled through native props.",
    code: `import { NativeSelect } from "@nnavales/ui/react"

export function NativeSelectDemo() {
  return (
    <NativeSelect
      aria-label="City"
      defaultValue="gba"
      options={[
        { value: "caba", label: "CABA" },
        { value: "gba", label: "Buenos Aires" },
      ]}
    />
  )
}`,
    rows: [
      row("options", "NativeSelectOption[]", "-"),
      row("children", "ReactNode", "-"),
      row("size", '"sm" | "md" | "lg"', '"md"'),
      row("value | defaultValue | onChange", "native", "-"),
      row("className", "string", "-"),
      row("ref", "HTMLSelectElement", "-"),
    ],
  },
  Badge: {
    title: "Badge",
    description: "The Badge component is a CSS-only small label. The custom variant paints with currentColor.",
    code: `import { Badge } from "@nnavales/ui/react"

export function BadgeDemo() {
  return <Badge>Default</Badge>
}`,
    rows: [
      row("custom", "boolean", "false"),
      row("style", "CSSProperties", "-"),
      row("children", "ReactNode", "-"),
      row("className", "string", "-"),
      row("ref", "HTMLSpanElement", "-"),
    ],
  },
  Avatar: {
    title: "Avatar",
    description: "The Avatar component shows an image or initials fallback, with an optional status dot. AvatarGroup and AvatarMore compose the overlapping row.",
    code: `import { Avatar, AvatarGroup, AvatarMore } from "@nnavales/ui/react"

export function AvatarDemo() {
  return (
    <AvatarGroup>
      <Avatar status statusColor="#2fbf71">AL</Avatar>
      <Avatar>GR</Avatar>
      <AvatarMore>+5</AvatarMore>
    </AvatarGroup>
  )
}`,
    rows: [
      row("src | alt", "string", "-"),
      row("size", '"sm" | "md" | "lg"', '"md"'),
      row("status", "boolean", "false"),
      row("statusColor", "string", "-"),
      row("children", "ReactNode", "-"),
      row("className", "string", "-"),
      row("ref", "HTMLSpanElement", "-"),
    ],
  },
  MetricCard: {
    title: "MetricCard",
    description: "The MetricCard component is a metric summary card with delegated action handling from the engine.",
    code: `import { MetricCard } from "@nnavales/ui/react"

export function MetricCardDemo() {
  return (
    <MetricCard
      title="Revenue"
      value="$12,400"
      change="+12% this month"
      trend="up"
      onAction={(detail) => detail.action}
    />
  )
}`,
    rows: [
      row("title", "ReactNode", "-"),
      row("value", "ReactNode", "-"),
      row("icon", "ReactNode", "-"),
      row("actions", "ReactNode", "-"),
      row("change", "ReactNode", "-"),
      row("trend", '"up" | "down"', "-"),
      row("error", "ReactNode", "-"),
      row("footer", "ReactNode", "-"),
      row("accent | inverse", "boolean", "false"),
      row("action", "string", "-"),
      row("onAction", "(detail: MetricCardActionDetail) => void", "-"),
      row("className", "string", "-"),
      row("ref", "ElementController<MetricCardController>", "-"),
    ],
  },
  Skeleton: {
    title: "Skeleton",
    description: "The Skeleton component is a CSS-only loading placeholder. Size it through style width and height.",
    code: `import { Skeleton } from "@nnavales/ui/react"

export function SkeletonDemo() {
  return <Skeleton style={{ width: "16rem", height: "1rem" }} />
}`,
    rows: cssOnlyRows([]),
  },
  Spinner: {
    title: "Spinner",
    description: "The Spinner component is a CSS-only loading spinner with role status.",
    code: `import { Spinner } from "@nnavales/ui/react"

export function SpinnerDemo() {
  return <Spinner aria-label="Loading" />
}`,
    rows: [
      row("size", '"sm" | "md" | "lg"', '"md"'),
      row("custom", "boolean", "false"),
      row("aria-label", "string", "-"),
      row("className", "string", "-"),
      row("ref", "HTMLSpanElement", "-"),
    ],
  },
  Attachment: {
    title: "Attachment",
    description: "The Attachment component is a file row with media, title, description, actions and an optional full-card trigger.",
    code: `import { Attachment, Button } from "@nnavales/ui/react"

export function AttachmentDemo() {
  return (
    <Attachment
      media={
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><path d="m9 12 2 2 4-4" /></svg>
      }
      title="report.pdf"
      description="2.4 MB"
      actions={
        <Button size="sm" variant="ghost" icon aria-label="Remove attachment">
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18" /><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" /><path d="M10 11v6" /><path d="M14 11v6" /></svg>
        </Button>
      }
    />
  )
}`,
    rows: [
      row("media", "ReactNode", "-"),
      row("title", "ReactNode", "-"),
      row("description", "ReactNode", "-"),
      row("actions", "ReactNode", "-"),
      row("state", '"done" | "uploading" | "error"', '"done"'),
      row("triggerLabel | triggerHref", "string", "-"),
      row("children", "ReactNode", "-"),
      row("className", "string", "-"),
      row("ref", "HTMLDivElement", "-"),
    ],
  },
  Toast: {
    title: "Toast",
    description: "Toasts are imperative by design. There is no Toaster component: call the Toast API from handlers and effects.",
    code: `import { Button, Toast } from "@nnavales/ui/react"

export function ToastDemo() {
  return (
    <Button
      onClick={() => Toast.show({ type: "success", title: "Saved" })}
    >
      Show toast
    </Button>
  )
}`,
    rows: [
      row("Toast.show", "(options?: ToastOptions) => string", "-"),
      row("Toast.dismiss", "(id: string | Element) => void", "-"),
      row("Toast.update", "(id: string | Element, options: ToastOptions) => void", "-"),
      row("Toast.promise", "(promise, options?) => PromiseLike<T>", "-"),
      row("options.type", '"default" | "success" | "info" | "warning" | "error" | "loading"', '"default"'),
      row("options.duration", "number | null", "5000"),
      row("options.title | description", "string", "-"),
      row("options.actionProps", "{ children?: string, onClick?: () => void }", "-"),
    ],
  },
  Table: {
    title: "Table",
    description: "The Table components are thin wrappers around the native table elements with their library classes.",
    code: `import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@nnavales/ui/react"

export function TableDemo() {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Role</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell>Ada Lovelace</TableCell>
          <TableCell>Engineer</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  )
}`,
    rows: [
      row("Table", "component", "-"),
      row("TableHeader | TableBody | TableFooter", "components", "-"),
      row("TableRow | TableCell | TableCaption", "components", "-"),
      row("TableHead scope", '"col" | "row" | "colgroup" | "rowgroup"', '"col"'),
      row("TableScroll", "component", "-"),
      row("tabIndex / role (TableScroll)", "number / string", "0 / region"),
      row("className", "string", "-"),
      row("ref", "element refs", "-"),
    ],
  },
  DataTable: {
    title: "DataTable",
    description: "The DataTable component enhances consumer-rendered table markup with selection, sorting state and an infinite-scroll sentinel.",
    code: `import {
  DataTable,
  DataTableScroll,
  DataTableSortButton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@nnavales/ui/react"

export function DataTableDemo() {
  return (
    <DataTable>
      <DataTableScroll aria-label="Transactions">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead data-sort-key="date">
                <DataTableSortButton>Date</DataTableSortButton>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow data-id="tx-1" data-date="2026-01-03">
              <TableCell>2026-01-03</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </DataTableScroll>
    </DataTable>
  )
}`,
    rows: [
      row("children", "ReactNode", "-"),
      row("sortComparators", "Partial<Record<string, DataTableSortComparator>>", "-"),
      row("onSortChange", "(detail: DataTableSortChangeDetail) => void", "-"),
      row("onSelectionChange", "(detail: DataTableSelectionChangeDetail) => void", "-"),
      row("onRowAction", "(detail: DataTableActionDetail) => void", "-"),
      row("onLoadMore", "(detail: DataTableLoadMoreDetail) => void", "-"),
      row("className", "string", "-"),
      row("ref", "ElementController<DataTableController>", "-"),
    ],
  },
  CodeBlock: {
    title: "CodeBlock",
    description: "The CodeBlock component renders highlighted source. The text is plain on the server and Prism highlights it on the client.",
    code: `import { CodeBlock } from "@nnavales/ui/react"

export function CodeBlockDemo() {
  return (
    <CodeBlock
      code={"const answer = 42;"}
      language="javascript"
      filename="answer.js"
    />
  )
}`,
    rows: [
      row("code", "string", "-"),
      row("language", "string", "-"),
      row("filename", "string", "-"),
      row("lineNumbers", "boolean", "false"),
      row("highlight", "string", "-"),
      row("collapsedHeight", "number", "-"),
      row("header | copy", "boolean", "true"),
      row("copyLabel", "string", '"Copy"'),
      row("className", "string", "-"),
      row("ref", "ElementController<CodeBlockController>", "-"),
    ],
  },

  Accordion: {
    title: "Accordion",
    description: "The Accordion component is an expandable section list with engine-owned height animation and ARIA wiring.",
    code: `import { Accordion } from "@nnavales/ui/react"

export function AccordionDemo() {
  return (
    <Accordion
      items={[
        { value: "one", trigger: "Section one", content: <p>First content</p> },
        { value: "two", trigger: "Section two", content: <p>Second content</p> },
      ]}
      onChange={(detail) => detail.open}
    />
  )
}`,
    rows: [
      row("items", "AccordionItem[]", "-"),
      row("multiple", "boolean", "false"),
      row("openValue", "string | string[] | null", "-"),
      row("defaultOpenValue", "string | string[] | null", "-"),
      row("onChange", "(detail: AccordionChangeDetail) => void", "-"),
      row("className", "string", "-"),
      row("ref", "ElementController<AccordionController>", "-"),
    ],
  },
  Tabs: {
    title: "Tabs",
    description: "The Tabs component is a tab list with engine-owned roving tabindex and panel visibility.",
    code: `import { Tabs } from "@nnavales/ui/react"

export function TabsDemo() {
  return (
    <Tabs
      items={[
        { value: "overview", label: "Overview", content: <p>Overview panel</p> },
        { value: "details", label: "Details", content: <p>Details panel</p> },
      ]}
      onValueChange={(detail) => detail.value}
    />
  )
}`,
    rows: [
      row("items", "TabsItem[]", "-"),
      row("value", "string", "-"),
      row("defaultValue", "string", "-"),
      row("listLabel", "string", "-"),
      row("onValueChange", "(detail: TabsChangeDetail) => void", "-"),
      row("className", "string", "-"),
      row("ref", "ElementController<TabsController>", "-"),
    ],
  },
  Pagination: {
    title: "Pagination",
    description: "The Pagination component is a nav landmark composed from its content, item, link and button parts.",
    code: `import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@nnavales/ui/react"

export function PaginationDemo() {
  return (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious />
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href="#" current>
            2
          </PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationNext />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  )
}`,
    rows: [
      row("Pagination", "component", "-"),
      row("PaginationContent / PaginationItem", "components", "-"),
      row("PaginationLink current | disabled", "boolean", "false"),
      row("PaginationPrevious / PaginationNext", "components", "-"),
      row("PaginationEllipsis", "component", "-"),
      row("aria-label (Pagination)", "string", '"Pagination"'),
      row("className", "string", "-"),
      row("ref", "element refs", "-"),
    ],
  },
  Dialog: {
    title: "Dialog",
    description: "The Dialog component is the styled dialog built on the modal engine, with header, content and footer slots.",
    code: `import { Button, Dialog } from "@nnavales/ui/react"
import { useRef } from "react"
import type { ModalHandle } from "@nnavales/ui/react"

export function DialogDemo() {
  const ref = useRef<ModalHandle>(null)
  return (
    <>
      <Button onClick={(e) => ref.current?.open(e.currentTarget)}>
        Open dialog
      </Button>
      <Dialog ref={ref} title="Example dialog" footer={<Button>Save</Button>}>
        <p>Dialog content.</p>
      </Dialog>
    </>
  )
}`,
    rows: [
      row("title", "ReactNode", "-"),
      row("description", "ReactNode", "-"),
      row("icon", "ReactNode", "-"),
      row("centered | destructive", "boolean", "false"),
      row("footer", "ReactNode", "-"),
      row("children", "ReactNode", "-"),
      row("open", "boolean", "-"),
      row("defaultOpen", "boolean", "false"),
      row("onOpenChange", "(detail: ModalChangeDetail) => void", "-"),
      row("className", "string", "-"),
      row("ref", "ModalHandle", "-"),
    ],
  },
  Sheet: {
    title: "Sheet",
    description: "The Sheet component is an edge sheet built on the modal engine. Its close button is created by the engine.",
    code: `import { Button, Sheet } from "@nnavales/ui/react"
import { useRef } from "react"
import type { ModalHandle } from "@nnavales/ui/react"

export function SheetDemo() {
  const ref = useRef<ModalHandle>(null)
  return (
    <>
      <Button onClick={(e) => ref.current?.open(e.currentTarget)}>
        Open sheet
      </Button>
      <Sheet ref={ref} title="Filters" description="Refine the results.">
        <p>Sheet content.</p>
      </Sheet>
    </>
  )
}`,
    rows: [
      row("side", '"right" | "left" | "top" | "bottom"', '"right"'),
      row("floating", "boolean", "false"),
      row("modal", "boolean", "true"),
      row("title | description", "ReactNode", "-"),
      row("footer", "ReactNode", "-"),
      row("children", "ReactNode", "-"),
      row("open", "boolean", "-"),
      row("defaultOpen", "boolean", "false"),
      row("onOpenChange", "(detail: ModalChangeDetail) => void", "-"),
      row("className", "string", "-"),
      row("ref", "ModalHandle", "-"),
    ],
  },
  Tooltip: {
    title: "Tooltip",
    description: "The Tooltip component shows a hover and focus tooltip anchored to its trigger.",
    code: `import { Button, Tooltip } from "@nnavales/ui/react"

export function TooltipDemo() {
  return (
    <Tooltip
      trigger={<Button variant="ghost">Hover me</Button>}
      content="Tooltip text"
    />
  )
}`,
    rows: [
      row("trigger | content", "ReactNode", "-"),
      row("side", '"top" | "bottom" | "left" | "right"', '"top"'),
      row("align", '"start" | "center" | "end"', "-"),
      row("open | defaultOpen", "boolean", "false"),
      row("onOpenChange", "(detail: PopoverChangeDetail) => void", "-"),
      row("className", "string", "-"),
      row("ref", "ElementController<PopoverController>", "-"),
    ],
  },
  HoverCard: {
    title: "HoverCard",
    description: "The HoverCard component shows a hover and focus preview card anchored to its trigger.",
    code: `import { Button, HoverCard } from "@nnavales/ui/react"

export function HoverCardDemo() {
  return (
    <HoverCard
      trigger={<Button variant="ghost">Hover me</Button>}
      content={<p>Preview card content.</p>}
    />
  )
}`,
    rows: [
      row("trigger | content", "ReactNode", "-"),
      row("side", '"top" | "bottom" | "left" | "right"', '"top"'),
      row("align", '"start" | "center" | "end"', "-"),
      row("open | defaultOpen", "boolean", "false"),
      row("onOpenChange", "(detail: PopoverChangeDetail) => void", "-"),
      row("className", "string", "-"),
      row("ref", "ElementController<PopoverController>", "-"),
    ],
  },
  Carousel: {
    title: "Carousel",
    description: "The Carousel component is a slide viewport with engine-owned transform, drag and measurement.",
    code: `import { Carousel, CarouselItem } from "@nnavales/ui/react"

export function CarouselDemo() {
  return (
    <Carousel aria-label="Highlights">
      <CarouselItem>Slide 1</CarouselItem>
      <CarouselItem>Slide 2</CarouselItem>
      <CarouselItem>Slide 3</CarouselItem>
    </Carousel>
  )
}`,
    rows: [
      row("children", "ReactNode", "-"),
      row("value", "number", "-"),
      row("defaultValue", "number", "0"),
      row("perView", "number", "-"),
      row("spacing", "string", "-"),
      row("previousLabel | nextLabel", "string", '"Previous slide" | "Next slide"'),
      row("showControls | showDots", "boolean", "true"),
      row("controlsEnd", "boolean", "false"),
      row("onValueChange", "(detail: CarouselChangeDetail) => void", "-"),
      row("className", "string", "-"),
      row("ref", "ElementController<CarouselController>", "-"),
    ],
  },
  Resizable: {
    title: "Resizable",
    description: "The Resizable components are split panels with draggable handles. Sizes are uncontrolled after mount.",
    code: `import {
  ResizableGroup,
  ResizableHandle,
  ResizablePanel,
} from "@nnavales/ui/react"

export function ResizableDemo() {
  return (
    <ResizableGroup style={{ height: "10rem" }}>
      <ResizablePanel defaultSize={60}>
        <p>Left panel</p>
      </ResizablePanel>
      <ResizableHandle />
      <ResizablePanel defaultSize={40}>
        <p>Right panel</p>
      </ResizablePanel>
    </ResizableGroup>
  )
}`,
    rows: [
      row("ResizableGroup vertical", "boolean", "false"),
      row("ResizablePanel defaultSize", "number", "-"),
      row("ResizableHandle visible", "boolean", "true"),
      row("children", "ReactNode", "-"),
      row("className", "string", "-"),
      row("ref (ResizableGroup)", "ElementController<ResizableController>", "-"),
    ],
  },
  Sidebar: {
    title: "Sidebar",
    description: "The Sidebar component is the application sidebar shell with collapsible groups owned by the engine.",
    code: `import {
  Sidebar,
  SidebarGroup,
  SidebarLink,
} from "@nnavales/ui/react"

export function SidebarDemo() {
  return (
    <Sidebar title="Workspace" footer={<span className="caption">ada@example.com</span>}>
      <SidebarGroup label="General" defaultExpanded>
        <SidebarLink href="#" current>
          Dashboard
        </SidebarLink>
        <SidebarLink href="#">Settings</SidebarLink>
      </SidebarGroup>
    </Sidebar>
  )
}`,
    rows: [
      row("title | header", "ReactNode", "-"),
      row("nav | children", "ReactNode", "-"),
      row("navId", "string", "-"),
      row("footer", "ReactNode", "-"),
      row("className", "string", "-"),
      row("ref", "ElementController<SidebarController>", "-"),
      row("SidebarGroup label | defaultExpanded", "ReactNode | boolean", "false"),
      row("SidebarLink current", "boolean", "false"),
    ],
  },
  Combobox: {
    title: "Combobox",
    description: "The Combobox component is an input with an engine-filtered listbox, chips in multiple mode and a clear button.",
    code: `import { Combobox, ComboboxItem } from "@nnavales/ui/react"

export function ComboboxDemo() {
  return (
    <Combobox placeholder="Search fruits">
      <ComboboxItem value="apple" selected>
        Apple
      </ComboboxItem>
      <ComboboxItem value="banana">Banana</ComboboxItem>
    </Combobox>
  )
}`,
    rows: [
      row("multiple", "boolean", "false"),
      row("clearable", "boolean", "false"),
      row("disabled", "boolean", "false"),
      row("placeholder", "string", "-"),
      row("inputProps", "InputHTMLAttributes", "-"),
      row("children", "ReactNode", "-"),
      row("onValueChange", "(detail: ComboboxChangeDetail) => void", "-"),
      row("className", "string", "-"),
      row("ref", "ElementController<ComboboxController>", "-"),
    ],
  },
  Command: {
    title: "Command",
    description: "The Command component is a command palette list with local filtering, meant to live inside a Modal or Dialog.",
    code: `import { Command } from "@nnavales/ui/react"

export function CommandDemo() {
  return (
    <Command
      placeholder="Type a command"
      emptyText="No results."
      groups={[
        {
          label: "Fruits",
          items: [
            { value: "apple", label: "Apple" },
            { value: "banana", label: "Banana" },
          ],
        },
      ]}
      onAction={(detail) => detail.value}
    />
  )
}`,
    rows: [
      row("groups", "CommandGroupData[]", "-"),
      row("items", "CommandItemData[]", "-"),
      row("children", "ReactNode", "-"),
      row("footer", "ReactNode", "-"),
      row("emptyText", "string", '"No results found."'),
      row("placeholder", "string", "-"),
      row("inputProps", "InputHTMLAttributes", "-"),
      row("onAction", "(detail: CommandActionDetail) => void", "-"),
      row("className", "string", "-"),
      row("ref", "ElementController<CommandController>", "-"),
    ],
  },
  DropdownMenu: {
    title: "DropdownMenu",
    description: "The DropdownMenu component is a click-driven menu composed from its item parts. Checked state is uncontrolled.",
    code: `import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@nnavales/ui/react"

export function DropdownMenuDemo() {
  return (
    <DropdownMenu
      trigger={<DropdownMenuTrigger className="btn">Menu</DropdownMenuTrigger>}
      onAction={(detail) => detail.value}
    >
      <DropdownMenuItem value="copy">Copy</DropdownMenuItem>
      <DropdownMenuCheckboxItem value="compact" defaultChecked>
        Compact mode
      </DropdownMenuCheckboxItem>
    </DropdownMenu>
  )
}`,
    rows: [
      row("trigger", "ReactNode", "-"),
      row("align", '"start" | "center" | "end"', "-"),
      row("defaultOpen", "boolean", "false"),
      row("onAction", "(detail: DropdownMenuActionDetail) => void", "-"),
      row("children", "ReactNode", "-"),
      row("className", "string", "-"),
      row("ref", "ElementController<DropdownMenuController>", "-"),
    ],
  },
  ContextMenu: {
    title: "ContextMenu",
    description: "The ContextMenu component opens on right click over its trigger area, or with Enter and Space.",
    code: `import {
  ContextMenu,
  ContextMenuItem,
} from "@nnavales/ui/react"

export function ContextMenuDemo() {
  return (
    <ContextMenu
      trigger={<span>Right-click here</span>}
      onAction={(detail) => detail.value}
    >
      <ContextMenuItem value="copy">Copy</ContextMenuItem>
    </ContextMenu>
  )
}`,
    rows: [
      row("trigger", "ReactNode", "-"),
      row("onAction", "(detail: ContextMenuActionDetail) => void", "-"),
      row("children", "ReactNode", "-"),
      row("className", "string", "-"),
      row("ref", "ElementController<ContextMenuController>", "-"),
    ],
  },
  NavigationMenu: {
    title: "NavigationMenu",
    description: "The NavigationMenu component is a hover and keyboard driven navigation menu with dropdown panels.",
    code: `import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuTrigger,
} from "@nnavales/ui/react"

export function NavigationMenuDemo() {
  return (
    <NavigationMenu indicator aria-label="Main">
      <NavigationMenuItem>
        <NavigationMenuLink href="#" current>
          Home
        </NavigationMenuLink>
      </NavigationMenuItem>
      <NavigationMenuItem>
        <NavigationMenuTrigger>Products</NavigationMenuTrigger>
        <NavigationMenuContent>
          <NavigationMenuLink href="#">Overview</NavigationMenuLink>
        </NavigationMenuContent>
      </NavigationMenuItem>
    </NavigationMenu>
  )
}`,
    rows: [
      row("indicator", "boolean", "false"),
      row("onOpenChange", "(detail: NavigationMenuChangeDetail) => void", "-"),
      row("children", "ReactNode", "-"),
      row("className", "string", "-"),
      row("ref", "ElementController<NavigationMenuController>", "-"),
    ],
  },

  Chart: {
    title: "Chart",
    description: "The Chart component mounts an ECharts chart from a typed config. The peer loads on mount, so no script tags are needed.",
    code: `import { Chart } from "@nnavales/ui/react"
import type { ChartConfig } from "@nnavales/ui/react"

const config: ChartConfig = {
  preset: "bar",
  title: "Revenue",
  data: {
    labels: ["Q1", "Q2", "Q3", "Q4"],
    series: [{ name: "Revenue", data: [42, 58, 71, 64] }],
  },
}

export function ChartDemo() {
  return <Chart config={config} />
}`,
    rows: [
      row("config", "ChartConfig", "-"),
      row("config.variant (preset | option)", "ChartPresetConfig | ChartOptionConfig", "-"),
      row("config.title | description", "string", "-"),
      row("config.controls", "ChartControl[]", "-"),
      row("config.onControlChange", "(change: ChartControlChange) => ChartConfigPatch | void", "-"),
      row("canvasStyle", "CSSProperties", "-"),
      row("className", "string", "-"),
      row("ref", "ChartController | null", "-"),
    ],
  },
  DatePicker: {
    title: "DatePicker",
    description: "The DatePicker component builds its trigger, popover and calendar through the engine inside an empty container.",
    code: `import { DatePicker } from "@nnavales/ui/react"

export function DatePickerDemo() {
  return (
    <DatePicker
      defaultValue="2026-01-15"
      label="Pick a date"
      onValueChange={(detail) => detail.value}
    />
  )
}`,
    rows: [
      row("value", "ValueInput", "-"),
      row("defaultValue", "ValueInput", "-"),
      row("mode", '"single" | "range"', '"single"'),
      row("format", "string", "-"),
      row("min | max", "string | Date | null", "-"),
      row("locale", '"en" | "es"', "-"),
      row("presets", "boolean", "true"),
      row("label", "string", "-"),
      row("onValueChange", "(detail: PickerValue) => void", "-"),
      row("className", "string", "-"),
      row("ref", "ElementController<DatePickerController>", "-"),
    ],
  },
  AmbientBackground: {
    title: "AmbientBackground",
    description: "The AmbientBackground component prepends animated shader and grid layers to a section host.",
    code: `import { AmbientBackground } from "@nnavales/ui/react"

export function AmbientBackgroundDemo() {
  return (
    <AmbientBackground style={{ minHeight: "12rem" }}>
      <div style={{ padding: "var(--spacing-6)" }}>
        <h3>Ambient heading</h3>
      </div>
    </AmbientBackground>
  )
}`,
    rows: [
      row("accent", "string | null", "-"),
      row("children", "ReactNode", "-"),
      row("className", "string", "-"),
      row("ref", "ElementController<AmbientComponent>", "-"),
    ],
  },
  Mermaid: {
    title: "Mermaid",
    description: "The Mermaid component renders a diagram lazily. The source stays visible on the server and on failure.",
    code: `import { Mermaid } from "@nnavales/ui/react"

export function MermaidDemo() {
  return <Mermaid source={"graph TD; A-->B"} />
}`,
    rows: [
      row("source", "string", "-"),
      row("aria-label", "string", "-"),
      row("className", "string", "-"),
      row("ref", "ElementController<MermaidController>", "-"),
    ],
  },
};
