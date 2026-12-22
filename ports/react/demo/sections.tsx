import { Fragment, useRef, useState } from "react";
import type { CSSProperties, ReactNode, RefObject } from "react";
import {
  Accordion,
  AmbientBackground,
  Attachment,
  Avatar,
  AvatarGroup,
  AvatarMore,
  Badge,
  Breadcrumb,
  Button,
  Calendar,
  Card,
  Carousel,
  CarouselItem,
  Chart,
  ChartCatalog,
  Checkbox,
  CodeBlock,
  Combobox,
  ComboboxItem,
  Command,
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuItem,
  ContextMenuSeparator,
  DataTable,
  DataTableScroll,
  DataTableSortButton,
  DatePicker,
  Dialog,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
  Empty,
  Field,
  HoverCard,
  Input,
  Item,
  Kbd,
  Label,
  Mermaid,
  MetricCard,
  Modal,
  NativeSelect,
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuTrigger,
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  Popover,
  Progress,
  Radio,
  ResizableGroup,
  ResizableHandle,
  ResizablePanel,
  ScrollArea,
  Select,
  Separator,
  Sheet,
  Sidebar,
  SidebarGroup,
  SidebarLink,
  Skeleton,
  Slider,
  Spinner,
  Switch,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
  TableScroll,
  Tabs,
  Textarea,
  Toast,
  ToggleGroup,
  Tooltip,
} from "@nnavales/ui/react";
import type { ChartConfig, ChartData, ModalHandle } from "@nnavales/ui/react";
import { Glyph } from "../src/icon.js";
import { API_DATA } from "./api-data.ts";
import { Cell, Story } from "./story.tsx";

export type CatalogDeps = {
  themeEpoch: number;
};

const CHART_SAMPLES: Record<string, ChartData> = {
  line: { labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"], series: [{ name: "Sessions", data: [18, 24, 21, 32, 28, 36] }] },
  area: { labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"], series: [{ name: "Revenue", data: [42, 58, 71, 64, 80, 92] }] },
  "area-stacked": { labels: ["Mon", "Tue", "Wed", "Thu", "Fri"], series: [{ name: "Desktop", data: [120, 132, 101, 134, 90] }, { name: "Mobile", data: [80, 92, 74, 110, 68] }] },
  bar: { labels: ["Q1", "Q2", "Q3", "Q4"], series: [{ name: "Revenue", data: [42, 58, 71, 64] }] },
  "bar-grouped": { labels: ["Mon", "Tue", "Wed", "Thu", "Fri"], series: [{ name: "Desktop", data: [120, 132, 101, 134, 90] }, { name: "Mobile", data: [80, 92, 74, 110, 68] }] },
  "bar-stacked": { labels: ["Mon", "Tue", "Wed", "Thu", "Fri"], series: [{ name: "Direct", data: [30, 40, 35, 50, 49] }, { name: "Search", data: [20, 22, 21, 24, 20] }, { name: "Social", data: [12, 18, 15, 16, 14] }] },
  "bar-horizontal-stacked": { labels: ["Team A", "Team B", "Team C"], series: [{ name: "Done", data: [12, 18, 9] }, { name: "In progress", data: [5, 7, 6] }, { name: "Todo", data: [3, 2, 8] }] },
  waterfall: { steps: [{ name: "Start", delta: 120 }, { name: "Sales", delta: 45 }, { name: "Refunds", delta: -18 }, { name: "Costs", delta: -32 }, { name: "End", delta: null }] },
  pie: { items: [{ name: "Direct", value: 45 }, { name: "Search", value: 30 }, { name: "Social", value: 15 }, { name: "Referral", value: 10 }], seriesName: "Traffic", valueLabel: "Visits", shareLabel: "Share" },
  scatter: { labels: ["A", "B", "C", "D", "E"], points: [[10, 20], [25, 35], [40, 28], [55, 60], [70, 45]], seriesName: "Items", xLabel: "X", yLabel: "Y" },
  bubble: { labels: ["A", "B", "C"], groups: [{ name: "Product A", points: [[20, 30, 40], [40, 50, 20]] }, { name: "Product B", points: [[30, 20, 25], [60, 70, 35]] }], amountLabel: "Amount", frequencyLabel: "Frequency", ticketLabel: "Ticket" },
  histogram: { bins: [[0, 5], [10, 18], [20, 32], [30, 14], [40, 6]], min: 0, max: 50, binWidth: 10, amountLabel: "Amount", frequencyLabel: "Count", rangeLabel: "Range", tooltipTitle: "Distribution" },
  boxplot: { categories: ["Mon", "Tue", "Wed", "Thu"], boxes: [[10, 20, 30, 40, 50], [15, 25, 35, 45, 55], [8, 18, 28, 38, 48], [12, 22, 32, 42, 52]], outliers: [[0, 2], [3, 60]], boxLabel: "Box", outlierLabel: "Outlier", minLabel: "Min", q1Label: "Q1", medianLabel: "Median", q3Label: "Q3", maxLabel: "Max", outlierValueLabel: "Value" },
  "heatmap-cartesian": { categories: ["Mon", "Tue", "Wed", "Thu", "Fri"], months: ["Jan", "Feb", "Mar", "Apr"], matrix: [[0, 0, 5], [1, 0, 12], [2, 0, 8], [3, 0, 15], [4, 0, 6], [0, 1, 9], [1, 1, 20], [2, 1, 14], [3, 1, 7], [4, 1, 11], [0, 2, 3], [1, 2, 8], [2, 2, 18], [3, 2, 10], [4, 2, 13], [0, 3, 16], [1, 3, 6], [2, 3, 9], [3, 3, 22], [4, 3, 4]], seriesName: "Activity", amountLabel: "Value", visualMin: 0, visualMax: 25, highLabel: "High", lowLabel: "Low" },
  candlestick: { labels: ["Mon", "Tue", "Wed", "Thu", "Fri"], ohlc: [[20, 34, 10, 38], [40, 35, 30, 50], [31, 38, 33, 44], [38, 15, 5, 42], [15, 25, 12, 30]], seriesName: "Price", openLabel: "Open", closeLabel: "Close", lowLabel: "Low", highLabel: "High" },
  regression: { points: [[10, 8], [20, 18], [30, 28], [40, 35], [50, 50], [60, 55], [70, 72]], names: ["Data", "Trend"] },
  "scatter-matrix": { points: [[1, 2, 3], [2, 4, 5], [3, 3, 4], [4, 6, 7], [5, 5, 6], [6, 8, 9]], dimensions: ["A", "B", "C"], pairs: [[0, 1], [0, 2], [1, 2]] },
  "correlation-matrix": { dimensions: ["A", "B", "C", "D"], matrix: [[1, 0.6, 0.2, -0.1], [0.6, 1, 0.4, 0.1], [0.2, 0.4, 1, 0.7], [-0.1, 0.1, 0.7, 1]] },
  treemap: { tree: [{ name: "A", value: 40, children: [{ name: "A1", value: 20 }, { name: "A2", value: 20 }] }, { name: "B", value: 30 }, { name: "C", value: 20 }] },
  sankey: { nodes: ["Source", "Mid A", "Mid B", "End"], links: [{ source: "Source", target: "Mid A", value: 5 }, { source: "Source", target: "Mid B", value: 3 }, { source: "Mid A", target: "End", value: 5 }, { source: "Mid B", target: "End", value: 3 }] },
  funnel: { steps: [{ name: "Visit", value: 100 }, { name: "Signup", value: 60 }, { name: "Trial", value: 35 }, { name: "Paid", value: 18 }] },
  radar: { indicators: ["Speed", "Power", "Defense", "Skill", "HP"], series: [{ name: "A", values: [80, 70, 60, 90, 75] }, { name: "B", values: [60, 85, 75, 65, 80] }] },
  gauge: { value: 72, name: "Score" },
  quadrant: { items: [{ name: "Lutheran", x: -45, y: 55 }, { name: "Presbyterian", x: -25, y: 38 }, { name: "Methodist", x: -22, y: 12 }, { name: "Anglican", x: 18, y: 62 }, { name: "Eastern Orthodox", x: 48, y: 48 }, { name: "Catholic", x: 78, y: 68 }, { name: "Oriental Orthodox", x: 58, y: 18 }, { name: "Baptist", x: -42, y: -28 }, { name: "Pentecostal", x: -18, y: -42 }, { name: "Evangelical", x: -62, y: -68 }, { name: "Church of Christ", x: -28, y: -72 }, { name: "Jehovah Witness", x: 38, y: -18 }, { name: "Latter-Day Saint", x: 72, y: -38 }, { name: "Seventh-Day Adventist", x: 42, y: -60 }], xAxis: { left: "Decentralized", right: "Centralized", min: -100, max: 100 }, yAxis: { top: "Institutional", bottom: "Personal", min: -100, max: 100 } },
  "map-argentina": { regions: [{ name: "Buenos Aires", value: 100 }, { name: "Córdoba", value: 78 }, { name: "Santa Fe", value: 74 }, { name: "Mendoza", value: 55 }, { name: "Tucumán", value: 48 }, { name: "Entre Ríos", value: 42 }, { name: "Salta", value: 40 }, { name: "Misiones", value: 38 }, { name: "Chaco", value: 36 }, { name: "Corrientes", value: 35 }, { name: "Santiago del Estero", value: 34 }, { name: "San Juan", value: 30 }, { name: "Jujuy", value: 28 }, { name: "Río Negro", value: 27 }, { name: "Neuquén", value: 25 }, { name: "Formosa", value: 20 }, { name: "Chubut", value: 22 }, { name: "San Luis", value: 19 }, { name: "Catamarca", value: 14 }, { name: "La Rioja", value: 13 }, { name: "La Pampa", value: 13 }, { name: "Santa Cruz", value: 10 }, { name: "Tierra del Fuego", value: 8 }] },
};

const DEMO_GLYPH =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3"></rect><path d="M9 9h6v6H9z"></path></svg>';

const CAROUSEL_SLIDES = [
  { title: "Composable", body: "Plain markup with data hooks and no framework." },
  { title: "Swipeable", body: "Pointer, keyboard and button navigation." },
  { title: "Accessible", body: "Regions, slide labels, dots and a live region." },
  { title: "Themeable", body: "Colors come from the library CSS tokens." },
];

function DemoGlyph() {
  return (
    <span
      data-icon="demo"
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: DEMO_GLYPH }}
    />
  );
}

const boxStyle: CSSProperties = {
  padding: "calc(var(--u) * 3)",
  background: "var(--surface)",
  border: "1px solid var(--border)",
  borderRadius: "var(--radius)",
};

function tile(index: number) {
  return (
    <div key={index} style={{ ...boxStyle, padding: "calc(var(--u) * 4)" }}>
      Tile {index + 1}
    </div>
  );
}

function renderDataTable() {
  return (
    <DataTable
      sortComparators={{
        date: (a, b) => (a.dataset.date ?? "").localeCompare(b.dataset.date ?? ""),
        amount: (a, b) => Number(a.dataset.amount ?? 0) - Number(b.dataset.amount ?? 0),
      }}
    >
      <DataTableScroll aria-label="Transactions">
        <Table>
          <colgroup>
            <col />
            <col style={{ width: "45%" }} />
            <col style={{ width: "45%" }} />
            <col />
          </colgroup>
          <TableHeader>
            <TableRow>
              <TableHead data-check>
                <Checkbox aria-label="Select all" />
              </TableHead>
              <TableHead data-sort-key="date">
                <DataTableSortButton>Date</DataTableSortButton>
              </TableHead>
              <TableHead data-sort-key="amount" data-numeric>
                <DataTableSortButton>Amount</DataTableSortButton>
              </TableHead>
              <TableHead data-options />
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow data-id="tx-1" data-date="2026-01-03" data-amount="120">
              <TableCell data-check>
                <Checkbox aria-label="Select transaction 1" />
              </TableCell>
              <TableCell>2026-01-03</TableCell>
              <TableCell data-numeric>120</TableCell>
              <TableCell data-options>
                <span className="data-table-actions">
                  <Button icon aria-label="Delete row: 2026-01-03" data-action="delete">
                    <Glyph name="trash" />
                  </Button>
                </span>
              </TableCell>
            </TableRow>
            <TableRow data-id="tx-2" data-date="2026-01-01" data-amount="45">
              <TableCell data-check>
                <Checkbox aria-label="Select transaction 2" />
              </TableCell>
              <TableCell>2026-01-01</TableCell>
              <TableCell data-numeric>45</TableCell>
              <TableCell data-options>
                <span className="data-table-actions">
                  <Button icon aria-label="Delete row: 2026-01-01" data-action="delete">
                    <Glyph name="trash" />
                  </Button>
                </span>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </DataTableScroll>
      <Button icon variant="action" className="data-table-to-top" hidden aria-label="Back to top">
        <Glyph name="chevronUp" />
      </Button>
    </DataTable>
  );
}

const SIZE_ROWS = [
  { size: "sm", label: "Small" },
  { size: "md", label: "Default" },
  { size: "lg", label: "Large" },
] as const;

function sizeSection(title: string, render: (size: (typeof SIZE_ROWS)[number]["size"], label: string) => ReactNode) {
  return (
    <section className="stack" style={{ gap: "var(--spacing-3)", width: "100%" }}>
      <h3 className="heading-2">{title}</h3>
      <div className="grid" style={{ "--grid-min-column-width": "180px" } as CSSProperties}>
        {SIZE_ROWS.map(({ size, label }) => (
          <Cell key={size} label={label}>
            {render(size, label)}
          </Cell>
        ))}
      </div>
    </section>
  );
}


/** Stateful demo pieces. Each owns its state so interactions never re-render the whole catalog. */
function ModalDemoSection() {
  const modalRef = useRef<ModalHandle | null>(null);
  const [modalState, setModalState] = useState("closed");
  return (
    <div className="stack" style={{ gap: "var(--spacing-3)" }}>
      <Button data-testid="open-modal" onClick={(event) => modalRef.current?.open(event.currentTarget)}>
        Open modal
      </Button>
      <output hidden data-testid="modal-state">{modalState}</output>
      <Modal
        ref={modalRef}
        label="Example modal"
        onOpenChange={(detail) => setModalState(detail.open ? "open" : "closed")}
      >
        <div
          style={{
            padding: "var(--spacing-4)",
            background: "var(--surface)",
            borderRadius: "var(--radius)",
            boxShadow: "var(--edge), var(--shadow)",
            width: "min(calc(var(--u) * 100), calc(100vw - var(--spacing-8)))",
            margin: "auto",
            position: "fixed",
            inset: 0,
            height: "max-content",
            maxBlockSize: "calc(var(--u) * 120)",
            overflow: "auto",
            zIndex: "var(--z-dialog)",
          }}
        >
          <div className="stack" style={{ gap: "var(--spacing-3)" }}>
            <p className="detail">Modal content</p>
            <p className="body">Modal es la primitiva: overlay, foco, Escape, stack y scroll lock.</p>
            <div className="cluster">
              <Button className="modal-close">Close</Button>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}

function DialogDemoSection() {
  const [showDialog, setShowDialog] = useState(false);
  return (
    <div className="stack" style={{ gap: "var(--spacing-3)" }}>
      <Button data-testid="mount-dialog" onClick={() => setShowDialog(true)}>
        Open dialog
      </Button>
      {showDialog ? (
        <Dialog
          title="Ephemeral"
          defaultOpen
          footer={
            <Button data-testid="unmount-dialog" onClick={() => setShowDialog(false)}>
              Close
            </Button>
          }
        >
          <p>Unmounting removes the overlay and scroll lock.</p>
        </Dialog>
      ) : null}
    </div>
  );
}

function SheetDemoSection() {
  const sheetRef = useRef<ModalHandle | null>(null);
  return (
    <div className="stack" style={{ gap: "var(--spacing-3)" }}>
      <Button onClick={(event) => sheetRef.current?.open(event.currentTarget)}>Open sheet</Button>
      <Sheet
        ref={sheetRef}
        title="Filters"
        description="Refine the results."
        footer={<span className="caption">Sheet footer</span>}
      >
        <p>Sheet content.</p>
      </Sheet>
    </div>
  );
}

function SelectDemoField() {
  const [selectValue, setSelectValue] = useState("none");
  return (
    <div className="field" style={{ maxWidth: "calc(var(--u) * 70)" }}>
      <Label>Fruit</Label>
      <Select
        data-testid="demo-select"
        placeholder="Select a fruit"
        items={[
          { value: "apple", label: "Apple", icon: <DemoGlyph /> },
          { value: "banana", label: "Banana", icon: <DemoGlyph /> },
        ]}
        onValueChange={(detail) => setSelectValue(detail.value ?? "none")}
      />
      <output hidden data-testid="select-value">{selectValue}</output>
    </div>
  );
}

function CalendarDemoField() {
  const [calendarValue, setCalendarValue] = useState("none");
  return (
    <div>
      <Calendar defaultValue="2026-01-15" onChange={(detail) => setCalendarValue(detail.value)} />
      <output hidden data-testid="calendar-value">{calendarValue}</output>
    </div>
  );
}

function ToggleGroupDemoField() {
  const [toggleValue, setToggleValue] = useState("none");
  return (
    <div className="stack" style={{ gap: "var(--spacing-3)" }}>
      <ToggleGroup
        aria-label="Alignment"
        defaultValue="center"
        items={[
          { value: "left", label: "Left" },
          { value: "center", label: "Center" },
          { value: "right", label: "Right" },
        ]}
        onValueChange={(detail) => setToggleValue(detail.value)}
      />
      <output hidden data-testid="toggle-value">{toggleValue}</output>
    </div>
  );
}

function NameFieldDemo() {
  const [name, setName] = useState("");
  return (
    <div>
      <Label htmlFor="demo-name">Name</Label>
      <Input
        id="demo-name"
        data-testid="react-input"
        value={name}
        onChange={(event) => setName(event.target.value)}
        placeholder="Your name"
      />
      <output hidden data-testid="input-value">{name}</output>
    </div>
  );
}

/** Story bodies for every catalog component, keyed by component name. */
export function buildSections(deps: CatalogDeps): Record<string, ReactNode> {
  const { themeEpoch } = deps;
  const api = (component: string) => API_DATA[component];

  const frameworks: [string, string][] = [
    ["react", "React"],
    ["vue", "Vue"],
    ["svelte", "Svelte"],
    ["angular", "Angular"],
  ];
  const frameworkItem = ([value, label]: [string, string], selected = false) => (
    <ComboboxItem key={value} value={value} selected={selected}>
      <DemoGlyph />
      {label}
    </ComboboxItem>
  );
  const comboboxField = (variant: "single" | "multiple" | "groups" | "empty" | "disabled" | "invalid") => {
    const multiple = variant === "multiple";
    return (
      <div className="field" style={{ maxWidth: "calc(var(--u) * 80)" }}>
        <Label>{`Framework${multiple ? "s" : ""}`}</Label>
        <Combobox
          multiple={multiple}
          disabled={variant === "disabled"}
          placeholder={multiple ? "Add frameworks..." : "Search frameworks..."}
          inputProps={{
            defaultValue: variant === "single" ? "React" : undefined,
            "aria-label": `Framework${multiple ? "s" : ""}`,
            disabled: variant === "disabled",
            ...(variant === "invalid" ? { "aria-invalid": true } : {}),
          }}
        >
          {variant === "empty" ? (
            <div className="combobox-empty">No frameworks found.</div>
          ) : variant === "groups" ? (
            <>
              <div className="combobox-group">
                <div className="combobox-label">Lightweight</div>
                {frameworkItem(frameworks[0])}
                {frameworkItem(frameworks[2])}
              </div>
              <div className="combobox-group">
                <div className="combobox-label">Full featured</div>
                {frameworkItem(frameworks[1])}
                {frameworkItem(frameworks[3])}
              </div>
            </>
          ) : (
            <div className="combobox-list">
              {frameworks.map((entry, index) =>
                frameworkItem(entry, (variant === "single" && index === 0) || (multiple && index < 2)),
              )}
            </div>
          )}
        </Combobox>
        {variant === "invalid" ? <p className="field-error">Choose a valid framework.</p> : null}
      </div>
    );
  };

  return {
    Introduction: (
      <Story>
        <div>
          <h1 className="heading-1">UI Library</h1>
          <p>
            All examples come from <code>examples/</code>. One scale in{" "}
            <code>src/styles/tokens.css</code>; every medium is a port in <code>ports/</code>.
          </p>
        </div>
      </Story>
    ),

    Stack: (
      <Story api={api("Stack")}>
        <div className="stack" style={{ gap: "var(--spacing-4)", width: "min(calc(var(--u) * 120), 100%)" }}>
          <Cell label="Default gap">
            <div className="stack" style={{ width: "min(calc(var(--u) * 70), 100%)" }}>
              {[1, 2, 3].map((n) => (
                <div key={n} style={boxStyle}>Row {n}</div>
              ))}
            </div>
          </Cell>
          <Cell label="Custom gap">
            <div className="stack" style={{ width: "min(calc(var(--u) * 70), 100%)", gap: "var(--spacing-6)" }}>
              {[1, 2, 3].map((n) => (
                <div key={n} style={boxStyle}>Row {n}</div>
              ))}
            </div>
          </Cell>
        </div>
      </Story>
    ),

    Center: (
      <Story api={api("Center")}>
        <div className="stack" style={{ gap: "var(--spacing-4)", width: "min(calc(var(--u) * 120), 100%)" }}>
          <Cell label="Default">
            <div className="center" style={{ height: "calc(var(--u) * 40)", border: "1px solid var(--border)", borderRadius: "var(--radius)" }}>
              <Badge>Centered</Badge>
            </div>
          </Cell>
          <Cell label="Screen">
            <div className="center center-screen" style={{ minHeight: "calc(var(--u) * 50)", border: "1px solid var(--border)", borderRadius: "var(--radius)" }}>
              <Badge>Centered</Badge>
            </div>
          </Cell>
        </div>
      </Story>
    ),

    Grid: (
      <Story api={api("Grid")}>
        <div className="stack" style={{ gap: "var(--spacing-4)", width: "100%" }}>
          <Cell label="Wide (auto-fit columns)" style={{ width: "100%" }}>
            <div className="grid">{[1, 2, 3, 4, 5, 6].map(tile)}</div>
          </Cell>
          <Cell label="Custom minimum" style={{ width: "100%" }}>
            <div className="grid" style={{ "--grid-min-column-width": "calc(var(--u) * 80)" } as CSSProperties}>
              {[1, 2, 3, 4].map(tile)}
            </div>
          </Cell>
          <Cell label="Cards (maximum four columns)" style={{ width: "100%" }}>
            <div className="grid-cards">{[1, 2, 3, 4, 5, 6, 7, 8].map(tile)}</div>
          </Cell>
          <Cell label="Narrow (single column)">
            <div style={{ width: "calc(var(--u) * 75)", maxWidth: "100%" }}>
              <div className="grid">{[1, 2, 3].map(tile)}</div>
            </div>
          </Cell>
        </div>
      </Story>
    ),

    Sizes: (
      <Story api={api("Sizes")}>
        <div className="stack" style={{ gap: "calc(var(--u) * 8)", width: "100%" }}>
          {sizeSection("Button", (size, label) => (
            <Button size={size}>Button {label}</Button>
          ))}
          {sizeSection("Input", (size, label) => (
            <Input size={size} defaultValue={label} aria-label={label} />
          ))}
          {sizeSection("NativeSelect", (size, label) => (
            <NativeSelect size={size} aria-label={label} defaultValue="x" options={[{ value: "x", label }]} />
          ))}
          {sizeSection("Select", (size, label) => (
            <Select className={size !== "md" ? `select-${size}` : undefined} items={[{ value: "x", label }]} placeholder={label} />
          ))}
          {sizeSection("Combobox", (size, label) => (
            <Combobox className={size !== "md" ? `combobox-${size}` : undefined} placeholder={label} inputProps={{ "aria-label": label }}>
              <ComboboxItem value="x">{label}</ComboboxItem>
            </Combobox>
          ))}
          {sizeSection("ToggleGroup", (size, label) => (
            <ToggleGroup size={size} aria-label={label} defaultValue="a" items={[{ value: "a", label }, { value: "b", label: "Other" }]} />
          ))}
          {sizeSection("Textarea", (size, label) => (
            <Textarea size={size} aria-label={label} defaultValue={label} rows={1} />
          ))}
          {sizeSection("Avatar", (size, label) => (
            <Avatar size={size} aria-label={label}>{label[0]}</Avatar>
          ))}
          {sizeSection("Spinner", (size, label) => (
            <Spinner size={size} aria-label={label} />
          ))}
          <section className="stack" style={{ gap: "var(--spacing-3)", width: "100%" }}>
            <h3 className="heading-2">Button + Input + Select, aligned</h3>
            <div className="stack" style={{ gap: "var(--spacing-3)", width: "100%" }}>
              {SIZE_ROWS.map(({ size, label }) => (
                <div key={size} className="cluster" style={{ alignItems: "center" }}>
                  <span className="caption">{label}</span>
                  <Button size={size}>Button</Button>
                  <Input size={size} defaultValue="Input" aria-label="Input" style={{ width: "140px" }} />
                  <Select className={size !== "md" ? `select-${size}` : undefined} style={{ width: "140px" }} placeholder="Select" />
                </div>
              ))}
            </div>
          </section>
        </div>
      </Story>
    ),

    Sizing: (
      <Story api={api("Sizing")}>
        <div className="stack" style={{ gap: "calc(var(--u) * 8)", width: "100%" }}>
          <div className="stack" style={{ gap: "var(--spacing-3)" }}>
            <h2 className="heading-1">Size system</h2>
            <p className="body" style={{ margin: 0 }}>
              Three layers, from general to specific. <strong>Explicit per-control <code>size</code> is the last tool.</strong> First use scale and context.
            </p>
          </div>
          <section className="stack" style={{ gap: "var(--spacing-3)", width: "100%" }}>
            <h3 className="heading-2">1. Scale</h3>
            <TableScroll aria-label="Size tokens">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Token / level</TableHead>
                    <TableHead>Base</TableHead>
                    <TableHead>What it controls</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell><code>sm</code> / <code>--control-height-sm</code></TableCell>
                    <TableCell><code>calc(var(--u) * 6)</code>; 24px at base</TableCell>
                    <TableCell>Smaller per-control height.</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell><code>md</code> / <code>--control-height-md</code></TableCell>
                    <TableCell><code>calc(var(--u) * 7)</code>; 28px at base</TableCell>
                    <TableCell>Default shared control height. No <code>.component-md</code> class.</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell><code>lg</code> / <code>--control-height-lg</code></TableCell>
                    <TableCell><code>calc(var(--u) * 8.5)</code>; 34px at base</TableCell>
                    <TableCell>Larger per-control height.</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell><code>--u</code></TableCell>
                    <TableCell><code>0.25rem</code></TableCell>
                    <TableCell>Global scale.</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TableScroll>
          </section>
          <section className="stack" style={{ gap: "var(--spacing-3)", width: "100%" }}>
            <h3 className="heading-2">3. Exception, per-control size</h3>
            <pre style={{ margin: 0, padding: "var(--spacing-3)", overflowX: "auto" }}>
              <code>{`<Button size="lg">Save</Button>\n<Input size="sm" />\n<Select className="select-lg" ... />`}</code>
            </pre>
          </section>
          <section className="stack" style={{ gap: "var(--spacing-3)", width: "100%" }}>
            <h3 className="heading-2">Components without size</h3>
            <div className="grid" style={{ "--grid-min-column-width": "180px", margin: 0 } as CSSProperties}>
              {["Dialog", "Modal", "Sheet", "Card", "Badge", "Switch", "Checkbox", "Radio", "Slider", "Progress", "Toast", "Tooltip"].map((n) => (
                <Item key={n} title={n} />
              ))}
            </div>
          </section>
        </div>
      </Story>
    ),

    Responsive: (
      <Story api={api("Responsive")}>
        <div className="stack" style={{ gap: "var(--spacing-4)", width: "100%", minWidth: 0 }}>
          <div className="stack" style={{ gap: "var(--spacing-2)" }}>
            <h2 className="heading-2">Responsive testing</h2>
            <p className="detail" style={{ margin: 0 }}>
              Same content at four viewport widths. Resize the main viewport, test zoom <code>200%</code> / <code>400%</code>, containers, tables, code, grids and overflow.
            </p>
          </div>
          <div style={{ overflowX: "auto", minWidth: 0 }}>
            <div className="stack" style={{ gap: "var(--spacing-2)", minWidth: "320px" }}>
              <span className="caption">Mobile · 390 · Tablet · 768 · Laptop · 1024 · Desktop · 1440</span>
              <main className="page page-full" style={{ padding: "var(--spacing-4)", background: "var(--bg)", color: "var(--foreground)", border: "1px solid var(--border)" }}>
                <section className="stack" style={{ gap: "var(--spacing-4)", marginBlockEnd: "var(--spacing-4)" }}>
                  <div className="cluster" style={{ alignItems: "center" }}>
                    <Button variant="action">Apply</Button>
                    <Button>Reset</Button>
                    <Input defaultValue="Filter" aria-label="Filter" style={{ width: "160px" }} />
                    <NativeSelect aria-label="Status" style={{ width: "160px" }} options={[{ value: "status", label: "Status" }]} />
                  </div>
                  <div className="container">
                    <div className="stack" style={{ gap: "var(--spacing-2)" }}>
                      <span className="caption">Container</span>
                      <span className="body" style={{ margin: 0 }}>Responsive inside available width.</span>
                    </div>
                  </div>
                </section>
                <div className="grid-cards" style={{ marginBlockEnd: "var(--spacing-4)" }}>
                  {["One", "Two", "Three", "Four", "Five"].map((label) => (
                    <Card key={label}>
                      <span className="caption">{label}</span>
                      <p className="body" style={{ margin: 0 }}>Card</p>
                    </Card>
                  ))}
                </div>
                <TableScroll aria-label="Responsive table" style={{ marginBlockEnd: "var(--spacing-4)" }}>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Amount</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      <TableRow>
                        <TableCell>Alpha</TableCell>
                        <TableCell>Active</TableCell>
                        <TableCell>$120</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell>Beta</TableCell>
                        <TableCell>Pending</TableCell>
                        <TableCell>$80</TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </TableScroll>
                <CodeBlock code={'const message = "Code scrolls horizontally instead of wrapping";\nconsole.log(message);'} language="js" filename="responsive.js" />
              </main>
            </div>
          </div>
        </div>
      </Story>
    ),

    Container: (
      <Story api={api("Container")}>
        <div className="stack" style={{ gap: "var(--spacing-4)", width: "100%" }}>
          <Cell label="Default">
            <div className="container" style={boxStyle}>Default container</div>
          </Cell>
          <Cell label="Custom width">
            <div className="container" style={{ ...boxStyle, "--container-max-width": "calc(var(--u) * 80)" } as CSSProperties}>
              --width: calc(var(--u) * 80)
            </div>
          </Cell>
        </div>
      </Story>
    ),

    Cluster: (
      <Story api={api("Cluster")}>
        <div className="stack" style={{ gap: "var(--spacing-4)", width: "min(calc(var(--u) * 120), 100%)" }}>
          <Cell label="Default">
            <div className="cluster">
              <Badge>One</Badge>
              <Badge>Two</Badge>
              <Badge>Three</Badge>
            </div>
          </Cell>
          <Cell label="Wrapping">
            <div className="cluster" style={{ width: "calc(var(--u) * 45)" }}>
              <Badge>One</Badge>
              <Badge>Two</Badge>
              <Badge>Three</Badge>
              <Badge>Four</Badge>
            </div>
          </Cell>
          <Cell label="Mixed controls">
            <div className="cluster">
              <Input placeholder="Search" aria-label="Search" style={{ width: "calc(var(--u) * 40)", flex: 1 }} />
              <Button variant="action">Go</Button>
            </div>
          </Cell>
        </div>
      </Story>
    ),

    Spacer: (
      <Story api={api("Spacer")}>
        <div className="stack" style={{ gap: "var(--spacing-4)", width: "min(calc(var(--u) * 120), 100%)" }}>
          <Cell label="Between items">
            <div className="cluster" style={{ width: "100%" }}>
              <Button>Start</Button>
              <span className="spacer" />
              <Button>End</Button>
            </div>
          </Cell>
        </div>
      </Story>
    ),

    Button: (
      <Story api={api("Button")}>
        <div className="stack" style={{ gap: "var(--spacing-4)" }}>
          <TableScroll aria-label="Button variants">
            <div style={{ display: "grid", gridTemplateColumns: "calc(var(--u) * 24) repeat(5, max-content)", gap: "calc(var(--u) * 4)", alignItems: "center" }}>
              {["", "Default", "Disabled", "Hover", "With icon", "Icon only"].map((label) => (
                <span key={label} className="caption" style={{ paddingBlockEnd: "var(--spacing-1)" }}>{label}</span>
              ))}
              {(
                [
                  ["Default", undefined],
                  ["Default (explicit)", "default"],
                  ["Ghost", "ghost"],
                  ["Destructive", "destructive"],
                  ["Action", "action"],
                  ["Link", "link"],
                ] as const
              ).map(([label, variant]) => (
                <Fragment key={label}>
                  <strong style={{ fontSize: "var(--text-xs)", alignSelf: "center" }}>{label}</strong>
                  <div key={`d-${label}`}>
                    <Button data-testid={variant === "action" ? "react-button" : undefined} variant={variant}>
                      {variant === "action" ? "Action" : label}
                    </Button>
                  </div>
                  <div key={`dis-${label}`}><Button variant={variant} disabled>{label}</Button></div>
                  <div key={`hov-${label}`}><Button variant={variant} aria-expanded="true">{label}</Button></div>
                  <div key={`icon-${label}`}>
                    <Button variant={variant}>
                      <Glyph name="check" />
                      <span>{label}</span>
                    </Button>
                  </div>
                  <div key={`only-${label}`}>
                    <Button variant={variant} icon aria-label="Search">
                      <Glyph name="search" />
                    </Button>
                  </div>
                </Fragment>
              ))}
            </div>
          </TableScroll>
          <div className="stack" style={{ gap: "var(--spacing-2)" }}>
            <p className="field-title">Layouts</p>
            <div className="cluster" style={{ alignItems: "flex-end" }}>
              <Cell label="Icon right">
                <Button>
                  <span>Next</span>
                  <Glyph name="chevronRight" />
                </Button>
              </Cell>
              <Cell label="Full width (block)">
                <div style={{ width: "min(100%, calc(var(--u) * 90))" }}>
                  <Button block>Block button</Button>
                </div>
              </Cell>
              <Cell label="Space between">
                <Button between style={{ width: "calc(var(--u) * 56)" }}>
                  <span>Label</span>
                  <Glyph name="check" />
                </Button>
              </Cell>
              <Cell label="Align start">
                <Button start>
                  <Glyph name="chevronLeft" />
                  <span>Back</span>
                </Button>
              </Cell>
            </div>
          </div>
        </div>
      </Story>
    ),

    Label: (
      <Story api={api("Label")}>
        <div className="stack" style={{ gap: "var(--spacing-4)" }}>
          <Cell label="Associated by for">
            <div>
              <Label htmlFor="demo-label-target" required>Required field</Label>
              <Input id="demo-label-target" required />
            </div>
          </Cell>
          <Cell label="Wrapping">
            <Label>
              <Checkbox defaultChecked /> Accept terms
            </Label>
          </Cell>
        </div>
      </Story>
    ),

    Item: (
      <Story api={api("Item")}>
        <div className="stack" style={{ gap: "var(--spacing-4)", width: "min(calc(var(--u) * 120), 100%)" }}>
          <Item href="#" media={<Glyph name="checkCircle" />} title="Deploy finished" description="Build 482 passed all checks." />
          <Item
            media={<Glyph name="infoCircle" />}
            title="New version available"
            description="Reload to pick up the latest changes."
            actions={
              <Button size="sm" variant="ghost" icon aria-label="Dismiss">
                <Glyph name="x" />
              </Button>
            }
          />
        </div>
      </Story>
    ),

    Separator: (
      <Story api={api("Separator")}>
        <div className="stack" style={{ gap: "var(--spacing-4)", width: "min(calc(var(--u) * 120), 100%)" }}>
          <Separator />
          <Separator>or</Separator>
          <div className="cluster" style={{ height: "calc(var(--u) * 12)" }}>
            <span>Before</span>
            <Separator orientation="vertical" />
            <span>After</span>
          </div>
        </div>
      </Story>
    ),

    Field: (
      <Story api={api("Field")}>
        <div className="stack" style={{ gap: "var(--spacing-4)", width: "min(calc(var(--u) * 120), 100%)" }}>
          <Field title="Email" htmlFor="demo-email" description="We never share it." error="Enter a valid email">
            <Input id="demo-email" type="email" defaultValue="ada@" aria-invalid="true" />
          </Field>
          <Field title="Display name" htmlFor="demo-display-name">
            <Input id="demo-display-name" defaultValue="Ada" />
          </Field>
        </div>
      </Story>
    ),

    Kbd: (
      <Story api={api("Kbd")}>
        <p>
          Press <Kbd>Ctrl</Kbd> + <Kbd>K</Kbd> to search. <Kbd>Esc</Kbd> closes dialogs.
        </p>
      </Story>
    ),

    Empty: (
      <Story api={api("Empty")}>
        <Empty media={<Glyph name="infoCircle" />} title="Nothing here yet" description="Create your first item to get started.">
          <Button size="sm">Create item</Button>
        </Empty>
      </Story>
    ),

    Breadcrumb: (
      <Story api={api("Breadcrumb")}>
        <Breadcrumb
          items={[
            { type: "page", label: "Home", href: "#" },
            { type: "ellipsis" },
            { type: "page", label: "Docs", href: "#" },
            { type: "page", label: "Current", current: true },
          ]}
        />
      </Story>
    ),

    Select: (
      <Story api={api("Select")}>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "calc(var(--u) * 4)",
            padding: "calc(var(--u) * 4)",
            maxWidth: "calc(var(--u) * 120)",
          }}
        >
          <div className="stack" style={{ gap: "var(--spacing-4)" }}>
          <Cell label="Default">
            <SelectDemoField />
          </Cell>
          <Cell label="Selected">
            <div className="field" style={{ maxWidth: "calc(var(--u) * 70)" }}>
              <Label>Fruit</Label>
              <Select placeholder="Select a fruit" defaultValue="apple" items={[{ value: "apple", label: "Apple", icon: <DemoGlyph /> }, { value: "banana", label: "Banana", icon: <DemoGlyph /> }]} />
            </div>
          </Cell>
          <Cell label="Open">
            <div className="field" style={{ maxWidth: "calc(var(--u) * 70)" }}>
              <Label>Fruit</Label>
              <Select placeholder="Select a fruit" items={[{ value: "apple", label: "Apple", icon: <DemoGlyph /> }, { value: "banana", label: "Banana", icon: <DemoGlyph /> }]} />
            </div>
          </Cell>
          <Cell label="Search">
            <div className="field" style={{ maxWidth: "calc(var(--u) * 70)" }}>
              <Label>Fruit</Label>
              <Select searchable searchPlaceholder="Search..." placeholder="Select a fruit" items={[{ value: "s-apple", label: "Apple", icon: <DemoGlyph /> }, { value: "s-banana", label: "Banana", icon: <DemoGlyph /> }, { value: "s-cherry", label: "Cherry", icon: <DemoGlyph /> }]} />
            </div>
          </Cell>
          <Cell label="Grouped">
            <div className="field" style={{ maxWidth: "calc(var(--u) * 70)" }}>
              <Label>Fruit</Label>
              <Select
                placeholder="Select a fruit"
                groups={[
                  { label: "Fruit", items: [{ value: "g-apple", label: "Apple", selected: true, icon: <DemoGlyph /> }] },
                  { label: "Vegetables", items: [{ value: "g-carrot", label: "Carrot", icon: <DemoGlyph /> }] },
                ]}
              />
            </div>
          </Cell>
          <Cell label="Long list with hint">
            <div className="field" style={{ maxWidth: "calc(var(--u) * 70)" }}>
              <Label>Fruit</Label>
              <Select
                placeholder="Select a fruit"
                defaultValue="afghanistan"
                items={["Afghanistan", "Brazil", "Canada", "Denmark", "Greece", "Japan", "Spain", "Vietnam"].map((label) => ({
                  value: label.toLowerCase(),
                  label,
                  icon: <DemoGlyph />,
                }))}
              />
            </div>
          </Cell>
          <Cell label="Disabled">
            <div className="field" style={{ maxWidth: "calc(var(--u) * 70)" }}>
              <Label>Fruit</Label>
              <Select disabled placeholder="Select a fruit" items={[{ value: "d-apple", label: "Apple", icon: <DemoGlyph /> }]} />
            </div>
          </Cell>
          <Cell label="Invalid">
            <div className="field" style={{ maxWidth: "calc(var(--u) * 70)" }}>
              <Label>Fruit</Label>
              <Select invalid placeholder="Select a fruit" items={[{ value: "i-apple", label: "Apple", icon: <DemoGlyph /> }]} />
            </div>
          </Cell>
          </div>
        </div>
      </Story>
    ),

    Modal: (
      <Story api={api("Modal")}>
        <ModalDemoSection />
      </Story>
    ),

    Popover: (
      <Story api={api("Popover")}>
        <div className="cluster">
          <Popover trigger={<Button>Click me</Button>} content={<p>Popover content with a few words and an action.</p>} />
          <Popover trigger={<Button variant="ghost">Bottom</Button>} side="bottom" content={<p>Bottom aligned popover.</p>} />
        </div>
      </Story>
    ),

    Calendar: (
      <Story api={api("Calendar")}>
        <div className="stack" style={{ gap: "var(--spacing-4)" }}>
          <Cell label="Basic">
            <CalendarDemoField />
          </Cell>
          <Cell label="Min / max">
            <Calendar min="2026-11-05" max="2026-11-20" defaultValue="2026-11-10" />
          </Cell>
          <Cell label="Range">
            <Calendar mode="range" />
          </Cell>
        </div>
      </Story>
    ),

    Card: (
      <Story api={api("Card")}>
        <div className="grid-cards">
          <Card header={<strong>Card title</strong>} footer={<Button size="sm">Read more</Button>}>
            <p>Card content built from the same slots as the vanilla card.</p>
          </Card>
          <Card cover header={<strong>Cover card</strong>} footer={<span className="caption">Cover footer</span>}>
            <p>Cover variant.</p>
          </Card>
        </div>
      </Story>
    ),

    ScrollArea: (
      <Story api={api("ScrollArea")}>
        <ScrollArea aria-label="Notes list" style={{ height: "10rem", width: "min(calc(var(--u) * 120), 100%)" }}>
          <ul>
            {["First", "Second", "Third", "Fourth", "Fifth", "Sixth", "Seventh", "Eighth"].map((label) => (
              <li key={label}>{label} note</li>
            ))}
          </ul>
        </ScrollArea>
      </Story>
    ),

    Input: (
      <Story api={api("Input")}>
        <div className="stack" style={{ gap: "var(--spacing-4)", width: "min(calc(var(--u) * 120), 100%)" }}>
          <Cell label="Controlled">
            <NameFieldDemo />
          </Cell>
          <Cell label="Types">
            <div className="cluster">
              <Input type="email" placeholder="Email" aria-label="Email" />
              <Input type="password" placeholder="Password" aria-label="Password" />
              <Input type="number" placeholder="Amount" aria-label="Amount" />
              <Input type="file" aria-label="Attach file" />
            </div>
          </Cell>
          <Cell label="States">
            <div className="cluster">
              <Input defaultValue="Disabled" disabled aria-label="Disabled input" />
              <Input defaultValue="Invalid" aria-invalid="true" aria-label="Invalid input" />
            </div>
          </Cell>
        </div>
      </Story>
    ),

    Checkbox: (
      <Story api={api("Checkbox")}>
        <div className="stack">
          <Label>
            <Checkbox defaultChecked /> Checked
          </Label>
          <Label>
            <Checkbox /> Unchecked
          </Label>
          <Label>
            <Checkbox
              ref={(el) => {
                if (el) el.indeterminate = true;
              }}
            />{" "}
            Indeterminate
          </Label>
          <Label>
            <Checkbox disabled /> Disabled
          </Label>
        </div>
      </Story>
    ),

    Radio: (
      <Story api={api("Radio")}>
        <div className="stack">
          <Label>
            <Radio name="demo-plan" defaultChecked /> Basic
          </Label>
          <Label>
            <Radio name="demo-plan" /> Pro
          </Label>
          <Label>
            <Radio name="demo-plan" disabled /> Enterprise
          </Label>
        </div>
      </Story>
    ),

    Switch: (
      <Story api={api("Switch")}>
        <div className="stack">
          <Label>
            <Switch defaultChecked /> On
          </Label>
          <Label>
            <Switch /> Off
          </Label>
          <Label>
            <Switch disabled /> Disabled
          </Label>
        </div>
      </Story>
    ),

    Slider: (
      <Story api={api("Slider")}>
        <div className="stack" style={{ gap: "var(--spacing-4)", width: "min(calc(var(--u) * 120), 100%)" }}>
          <Cell label="Single">
            <Slider data-testid="react-slider" aria-label="Volume" defaultValue={35} min={0} max={100} />
          </Cell>
          <Cell label="Range">
            <Slider aria-label="Range" defaultValue={[20, 80]} min={0} max={100} />
          </Cell>
          <Cell label="Disabled">
            <Slider aria-label="Disabled slider" defaultValue={40} disabled />
          </Cell>
        </div>
      </Story>
    ),

    Textarea: (
      <Story api={api("Textarea")}>
        <div className="stack" style={{ gap: "var(--spacing-4)", width: "min(calc(var(--u) * 120), 100%)" }}>
          <Textarea aria-label="Notes" defaultValue="Hello world" rows={3} />
          <Textarea aria-label="Disabled notes" defaultValue="Disabled" disabled rows={2} />
        </div>
      </Story>
    ),

    Progress: (
      <Story api={api("Progress")}>
        <div className="stack" style={{ gap: "var(--spacing-4)", width: "min(calc(var(--u) * 120), 100%)" }}>
          <Progress label="Upload" defaultValue={60} />
          <Progress label="Complete" defaultValue={100} />
        </div>
      </Story>
    ),

    ToggleGroup: (
      <Story api={api("ToggleGroup")}>
        <div className="stack" style={{ gap: "var(--spacing-4)" }}>
          <ToggleGroupDemoField />
          <ToggleGroup
            aria-label="Vertical alignment"
            orientation="vertical"
            size="sm"
            defaultValue="top"
            items={[
              { value: "top", label: "Top" },
              { value: "middle", label: "Middle" },
              { value: "bottom", label: "Bottom" },
            ]}
          />
        </div>
      </Story>
    ),

    NativeSelect: (
      <Story api={api("NativeSelect")}>
        <div className="stack" style={{ gap: "var(--spacing-4)" }}>
          <NativeSelect
            aria-label="City"
            defaultValue="gba"
            options={[
              { value: "caba", label: "CABA" },
              { value: "gba", label: "Buenos Aires" },
              { value: "cordoba", label: "Cordoba" },
            ]}
          />
          <div className="cluster">
            <NativeSelect size="sm" aria-label="Small city" options={[{ value: "caba", label: "CABA" }]} />
            <NativeSelect size="lg" aria-label="Large city" options={[{ value: "caba", label: "CABA" }]} />
          </div>
        </div>
      </Story>
    ),

    Badge: (
      <Story api={api("Badge")}>
        <div className="cluster">
          <Badge>Default</Badge>
          <Badge>
            <Glyph name="check" /> With icon
          </Badge>
          <Badge custom style={{ color: "var(--accent-blue)" }}>
            Custom color
          </Badge>
        </div>
      </Story>
    ),

    Avatar: (
      <Story api={api("Avatar")}>
        <div className="stack" style={{ gap: "var(--spacing-4)" }}>
          <div className="cluster">
            <Avatar aria-label="Ada Lovelace" status statusColor="#2fbf71">AL</Avatar>
            <Avatar size="sm">GR</Avatar>
            <Avatar size="lg">MB</Avatar>
          </div>
          <AvatarGroup>
            <Avatar>AL</Avatar>
            <Avatar>GR</Avatar>
            <AvatarMore>+5</AvatarMore>
          </AvatarGroup>
        </div>
      </Story>
    ),

    MetricCard: (
      <Story api={api("MetricCard")}>
        <div className="grid-cards">
          <MetricCard title="Revenue" value="$12,400" icon={<Glyph name="checkCircle" />} change="+12% this month" trend="up" />
          <MetricCard title="Errors" value="3" icon={<Glyph name="xCircle" />} error="Needs attention" />
        </div>
      </Story>
    ),

    Skeleton: (
      <Story api={api("Skeleton")}>
        <div className="stack" style={{ width: "min(calc(var(--u) * 120), 100%)" }}>
          <Skeleton style={{ width: "16rem", height: "1rem" }} />
          <Skeleton style={{ width: "10rem", height: "1rem" }} />
          <Skeleton style={{ width: "calc(var(--u) * 16)", height: "calc(var(--u) * 16)", borderRadius: "50%" }} />
        </div>
      </Story>
    ),

    Spinner: (
      <Story api={api("Spinner")}>
        <div className="cluster">
          <Spinner size="sm" aria-label="Loading" />
          <Spinner aria-label="Loading" />
          <Spinner size="lg" aria-label="Loading" />
          <Spinner custom style={{ color: "var(--accent-blue)" }} aria-label="Loading" />
        </div>
      </Story>
    ),

    Attachment: (
      <Story api={api("Attachment")}>
        <div className="stack" style={{ gap: "var(--spacing-4)", width: "min(calc(var(--u) * 120), 100%)" }}>
          <Attachment
            media={<Glyph name="checkCircle" />}
            title="report.pdf"
            description="2.4 MB"
            actions={
              <Button size="sm" variant="ghost" icon aria-label="Remove attachment">
                <Glyph name="trash" />
              </Button>
            }
          />
          <Attachment
            state="error"
            media={<Glyph name="xCircle" />}
            title="photo.png"
            description="Upload failed"
          />
        </div>
      </Story>
    ),

    Toast: (
      <Story api={api("Toast")}>
        <div className="cluster">
          <Button data-testid="toast-show" onClick={() => Toast.show({ type: "success", title: "Saved", description: "Your profile has been updated." })}>
            Success
          </Button>
          <Button onClick={() => Toast.show({ type: "info", title: "New version available" })}>Info</Button>
          <Button onClick={() => Toast.show({ type: "warning", title: "Storage almost full" })}>Warning</Button>
          <Button onClick={() => Toast.show({ type: "error", title: "Upload failed" })}>Error</Button>
        </div>
      </Story>
    ),

    Table: (
      <Story api={api("Table")}>
        <div className="stack" style={{ gap: "var(--spacing-4)", width: "100%" }}>
          <TableScroll aria-label="Team members">
            <Table>
              <TableCaption>Team members</TableCaption>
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
                <TableRow>
                  <TableCell>Grace Hopper</TableCell>
                  <TableCell>Admiral</TableCell>
                </TableRow>
              </TableBody>
              <TableFooter>
                <TableRow>
                  <TableCell colSpan={2}>2 people</TableCell>
                </TableRow>
              </TableFooter>
            </Table>
          </TableScroll>
        </div>
      </Story>
    ),

    DataTable: (
      <>
        <Story api={api("DataTable")}>{renderDataTable()}</Story>
        <Story name="Wide" wide api={api("DataTable")}>{renderDataTable()}</Story>
      </>
    ),

    CodeBlock: (
      <Story api={api("CodeBlock")}>
        <div className="stack" style={{ gap: "var(--spacing-4)", width: "min(calc(var(--u) * 160), 100%)" }}>
          <CodeBlock code={"const answer = 42;"} language="javascript" filename="answer.js" />
          <CodeBlock code={"const hidden = true;"} language="javascript" lineNumbers header={false} />
        </div>
      </Story>
    ),

    Accordion: (
      <Story api={api("Accordion")}>
        <div className="stack" style={{ gap: "var(--spacing-4)", width: "min(calc(var(--u) * 120), 100%)" }}>
          <Accordion
            items={[
              { value: "one", trigger: "Section one", content: <p>First content</p> },
              { value: "two", trigger: "Section two", content: <p>Second content</p> },
            ]}
          />
          <Accordion
            multiple
            defaultOpenValue={["m-one"]}
            items={[
              { value: "m-one", trigger: "Multiple one", content: <p>First of many.</p> },
              { value: "m-two", trigger: "Multiple two", content: <p>Second of many.</p> },
            ]}
          />
        </div>
      </Story>
    ),

    Tabs: (
      <Story api={api("Tabs")}>
        <Tabs
          items={[
            { value: "overview", label: "Overview", content: <p>Overview panel</p> },
            { value: "details", label: "Details", content: <p>Details panel</p> },
            { value: "locked", label: "Locked", content: <p>Locked panel</p>, disabled: true },
          ]}
        />
      </Story>
    ),

    Pagination: (
      <Story api={api("Pagination")}>
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious />
            </PaginationItem>
            <PaginationItem>
              <PaginationLink href="#">1</PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationLink href="#" current>
                2
              </PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationEllipsis />
            </PaginationItem>
            <PaginationItem>
              <PaginationLink href="#" disabled>
                9
              </PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationNext />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </Story>
    ),

    Dialog: (
      <Story api={api("Dialog")}>
        <DialogDemoSection />
      </Story>
    ),

    Sheet: (
      <Story api={api("Sheet")}>
        <SheetDemoSection />
      </Story>
    ),

    Tooltip: (
      <Story api={api("Tooltip")}>
        <Tooltip trigger={<Button variant="ghost">Hover me</Button>} content="Tooltip text" />
      </Story>
    ),

    HoverCard: (
      <Story api={api("HoverCard")}>
        <HoverCard trigger={<Button variant="ghost">Hover me</Button>} content={<p>Preview card content.</p>} />
      </Story>
    ),

    Carousel: (
      <Story api={api("Carousel")}>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "calc(var(--u) * 4)",
            padding: "calc(var(--u) * 4)",
            maxWidth: "calc(var(--u) * 180)",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: "calc(var(--u) * 6)" }}>
            <Cell label="Default">
              <Carousel aria-label="Product highlights" style={{ maxWidth: "calc(var(--u) * 160)" }}>
                {CAROUSEL_SLIDES.map((slide) => (
                  <CarouselItem key={slide.title}>
                    <div
                      style={{
                        margin: "0 calc(var(--u) * 2)",
                        padding: "calc(var(--u) * 8)",
                        minHeight: "calc(var(--u) * 30)",
                        borderRadius: "var(--radius)",
                        background: "var(--surface)",
                      }}
                    >
                      <h3 className="heading-2">{slide.title}</h3>
                      <p className="caption">{slide.body}</p>
                    </div>
                  </CarouselItem>
                ))}
              </Carousel>
            </Cell>
            <Cell label="Per view">
              <Carousel
                aria-label="Two slides per view"
                perView={2}
                spacing="calc(var(--u) * 2)"
                style={{ maxWidth: "calc(var(--u) * 160)" }}
              >
                {CAROUSEL_SLIDES.map((slide) => (
                  <CarouselItem key={slide.title}>
                    <div
                      style={{
                        margin: "0 calc(var(--u) * 2)",
                        padding: "calc(var(--u) * 8)",
                        minHeight: "calc(var(--u) * 30)",
                        borderRadius: "var(--radius)",
                        background: "var(--surface)",
                      }}
                    >
                      <h3 className="heading-2">{slide.title}</h3>
                      <p className="caption">{slide.body}</p>
                    </div>
                  </CarouselItem>
                ))}
              </Carousel>
            </Cell>
            <Cell label="Controls end">
              <Carousel
                aria-label="Controls aligned end"
                controlsEnd
                style={{ maxWidth: "calc(var(--u) * 160)" }}
              >
                {CAROUSEL_SLIDES.map((slide) => (
                  <CarouselItem key={slide.title}>
                    <div
                      style={{
                        margin: "0 calc(var(--u) * 2)",
                        padding: "calc(var(--u) * 8)",
                        minHeight: "calc(var(--u) * 30)",
                        borderRadius: "var(--radius)",
                        background: "var(--surface)",
                      }}
                    >
                      <h3 className="heading-2">{slide.title}</h3>
                      <p className="caption">{slide.body}</p>
                    </div>
                  </CarouselItem>
                ))}
              </Carousel>
            </Cell>
          </div>
        </div>
      </Story>
    ),

    Resizable: (
      <Story api={api("Resizable")}>
        <ResizableGroup style={{ height: "10rem" }}>
          <ResizablePanel defaultSize={60}>
            <p>Left panel</p>
          </ResizablePanel>
          <ResizableHandle />
          <ResizablePanel defaultSize={40}>
            <p>Right panel</p>
          </ResizablePanel>
        </ResizableGroup>
      </Story>
    ),

    Sidebar: (
      <Story api={api("Sidebar")}>
        <div style={{ height: "26rem", overflow: "hidden" }}>
          <Sidebar title="Workspace" footer={<span className="caption">ada@example.com</span>}>
            <SidebarGroup label="General" defaultExpanded>
              <SidebarLink href="#" current>Dashboard</SidebarLink>
              <SidebarLink href="#">Settings</SidebarLink>
            </SidebarGroup>
            <SidebarGroup label="Billing">
              <SidebarLink href="#">Invoices</SidebarLink>
            </SidebarGroup>
          </Sidebar>
        </div>
      </Story>
    ),

    Combobox: (
      <Story api={api("Combobox")}>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "calc(var(--u) * 4)",
            padding: "calc(var(--u) * 4)",
            maxWidth: "calc(var(--u) * 180)",
          }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, calc(var(--u) * 72)), 1fr))",
              gap: "calc(var(--u) * 4)",
              alignItems: "start",
            }}
          >
            <Cell label="Single">{comboboxField("single")}</Cell>
            <Cell label="Multiple (chips)">{comboboxField("multiple")}</Cell>
            <Cell label="Groups">{comboboxField("groups")}</Cell>
            <Cell label="Empty">{comboboxField("empty")}</Cell>
            <Cell label="Disabled">{comboboxField("disabled")}</Cell>
            <Cell label="Invalid">{comboboxField("invalid")}</Cell>
          </div>
        </div>
      </Story>
    ),

    Command: (
      <Story api={api("Command")}>
        <div style={{ width: "min(calc(var(--u) * 120), 100%)" }}>
          <Command
            placeholder="Type a command"
            emptyText="No results."
            groups={[
              { label: "Fruits", items: [{ value: "apple", label: "Apple" }, { value: "banana", label: "Banana" }] },
              { label: "Tools", items: [{ value: "settings", label: "Settings" }] },
            ]}
          />
        </div>
      </Story>
    ),

    DropdownMenu: (
      <Story api={api("DropdownMenu")}>
        <DropdownMenu trigger={<DropdownMenuTrigger className="btn">Menu</DropdownMenuTrigger>}>
          <DropdownMenuLabel>Actions</DropdownMenuLabel>
          <DropdownMenuItem value="copy">Copy</DropdownMenuItem>
          <DropdownMenuCheckboxItem value="compact" defaultChecked>Compact mode</DropdownMenuCheckboxItem>
          <DropdownMenuRadioGroup>
            <DropdownMenuRadioItem value="small" defaultChecked>Small</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="large">Large</DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>More</DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <DropdownMenuItem value="nested">Nested action</DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
          <DropdownMenuSeparator />
          <DropdownMenuItem value="delete" destructive>Delete</DropdownMenuItem>
        </DropdownMenu>
      </Story>
    ),

    ContextMenu: (
      <Story api={api("ContextMenu")}>
        <ContextMenu trigger={<span>Right-click here</span>}>
          <ContextMenuItem value="copy">Copy</ContextMenuItem>
          <ContextMenuCheckboxItem value="grid" defaultChecked>Show grid</ContextMenuCheckboxItem>
          <ContextMenuSeparator />
          <ContextMenuItem value="delete" destructive>Delete</ContextMenuItem>
        </ContextMenu>
      </Story>
    ),

    NavigationMenu: (
      <Story api={api("NavigationMenu")}>
        <NavigationMenu indicator aria-label="Main">
          <NavigationMenuItem>
            <NavigationMenuLink href="#" current>Home</NavigationMenuLink>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuTrigger>Products</NavigationMenuTrigger>
            <NavigationMenuContent>
              <NavigationMenuLink href="#">Overview</NavigationMenuLink>
              <NavigationMenuLink href="#">Pricing</NavigationMenuLink>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuLink href="#">Docs</NavigationMenuLink>
          </NavigationMenuItem>
        </NavigationMenu>
      </Story>
    ),

    Chart: (
      <Story api={api("Chart")}>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "calc(var(--u) * 6)",
            padding: "calc(var(--u) * 4)",
            maxWidth: "1200px",
          }}
        >
          <div className="stack" style={{ gap: "var(--spacing-2)" }}>
            <p className="detail">Chart</p>
            <p className="caption">
              Render de gráficos (ECharts) con presets del catálogo y API para canvas/card. Estilos y tipografía monospace aplicados globalmente.
            </p>
          </div>
          <p className="detail">Presets (catálogo)</p>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(min(calc(var(--u) * 95), 100%), 1fr))",
              gap: "calc(var(--u) * 4)",
            }}
          >
            {Object.keys(ChartCatalog).map((id) => {
              const preset = ChartCatalog[id];
              const sample = CHART_SAMPLES[id];
              return (
                <div key={id} className="stack" style={{ gap: "var(--spacing-2)" }}>
                  <span className="caption">{`${id} · ${preset?.group || ""}`}</span>
                  {sample ? (
                    <Chart
                      config={{ preset: id, data: sample, title: preset?.title || id, legend: true, card: false }}
                      canvasStyle={{ minHeight: "280px" }}
                    />
                  ) : (
                    <span className="caption">Sin sample data en story.</span>
                  )}
                </div>
              );
            })}
          </div>
          <p className="detail" style={{ marginTop: "calc(var(--u) * 2)" }}>Ejemplos</p>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(min(calc(var(--u) * 95), 100%), 1fr))",
              gap: "calc(var(--u) * 4)",
            }}
          >
            <Chart
              config={{
                preset: "line",
                data: CHART_SAMPLES.line,
                title: "Sessions (expandible)",
                description: "Tendencia semanal con detalle en modal.",
                legend: true,
                expand: true,
              }}
            />
            <Chart
              config={{
                preset: "bar",
                data: CHART_SAMPLES.bar,
                title: "Revenue por trimestre",
                description: "Comparativa Q1–Q4.",
                legend: true,
                expand: true,
              }}
            />
            <Chart
              config={{
                preset: "bar",
                data: CHART_SAMPLES.bar,
                labels: true,
                title: "Bar con etiquetas",
                description: "labels: true en series bar.",
                legend: true,
                expand: true,
              }}
            />
            <Chart
              config={{
                preset: "pie",
                data: CHART_SAMPLES.pie,
                labels: true,
                title: "Pie con etiquetas",
                description: "labels: true muestra etiqueta y porcentaje.",
                legend: true,
                expand: true,
              }}
            />
            <Chart
              config={{
                preset: "bar",
                data: CHART_SAMPLES.bar,
                title: "Init declarativo",
                description: "Montado por Chart.init desde data-chart JSON.",
                legend: true,
              }}
            />
          </div>
        </div>
      </Story>
    ),

    DatePicker: (
      <Story api={api("DatePicker")}>
        <div className="stack" style={{ gap: "var(--spacing-4)" }}>
          <DatePicker defaultValue="2026-01-15" label="Pick a date" />
          <DatePicker mode="range" label="Pick a range" />
        </div>
      </Story>
    ),

    AmbientBackground: (
      <Story api={api("AmbientBackground")}>
        <AmbientBackground key={themeEpoch} style={{ minHeight: "12rem" }}>
          <div style={{ padding: "var(--spacing-6)", position: "relative" }}>
            <h3>Ambient heading</h3>
            <p>Content above the shader and grid layers.</p>
          </div>
        </AmbientBackground>
      </Story>
    ),

    Mermaid: (
      <Story api={api("Mermaid")}>
        <Mermaid source={"graph TD; A-->B"} />
      </Story>
    ),
  };
}
