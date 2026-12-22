<script lang="ts">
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
    Checkbox,
    CodeBlock,
    Combobox,
    ComboboxItem,
    Command,
    ContextMenu,
    ContextMenuItem,
    DataTable,
    DataTableScroll,
    DataTableSortButton,
    DatePicker,
    Dialog,
    Doc,
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuItem,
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
    PdfCover,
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
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
    TableScroll,
    Tabs,
    Textarea,
    Toast,
    ToggleGroup,
    Tooltip,
  } from "@nnavales/ui/svelte";
  import type { ChartConfig, DocDocument, ModalHandle } from "@nnavales/ui/svelte";

  const chartConfig: ChartConfig = {
    preset: "bar",
    title: "Revenue",
    data: {
      labels: ["Q1", "Q2", "Q3", "Q4"],
      series: [{ name: "Revenue", data: [42, 58, 71, 64] }],
    },
  };

  const docDocument: DocDocument = {
    metadata: { title: "Quarterly report" },
    header: { title: "Quarterly report", intro: "Revenue grew this quarter." },
    sections: [
      {
        title: "Summary",
        children: [{ type: "paragraph", text: "Revenue grew this quarter." }],
      },
    ],
  };

  let selectValue = $state("none");
  let modalHandle = $state<ModalHandle | undefined>(undefined);
  let dialogHandle = $state<ModalHandle | undefined>(undefined);
  let sheetHandle = $state<ModalHandle | undefined>(undefined);
  let name = $state("");
  let calendarValue = $state("none");
</script>

{#snippet searchIcon()}
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>
{/snippet}

{#snippet checkIcon()}
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
{/snippet}

{#snippet trashIcon()}
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18" /><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" /><path d="M10 11v6" /><path d="M14 11v6" /></svg>
{/snippet}

{#snippet demoGlyph()}
  <span data-icon="demo" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3"></rect><path d="M9 9h6v6H9z"></path></svg></span>
{/snippet}

{#snippet overviewPanel()}<p>Overview panel</p>{/snippet}
{#snippet detailsPanel()}<p>Details panel</p>{/snippet}
{#snippet firstContent()}<p>First content</p>{/snippet}
{#snippet secondContent()}<p>Second content</p>{/snippet}
{#snippet popoverContent()}<p>Popover content.</p>{/snippet}

<main data-svelte-ready="true" style="padding:2rem;display:grid;gap:2rem">
  <section>
    <h2>Button</h2>
    <div class="cluster">
      <Button data-testid="svelte-button" variant="action">Action</Button>
      <Button variant="ghost" size="sm">Ghost</Button>
      <Button variant="destructive">Delete</Button>
      <Button icon aria-label="Search">{@render searchIcon()}</Button>
    </div>
  </section>

  <section>
    <h2>Select</h2>
    <div class="field" style="max-width:calc(var(--u) * 70)">
      <Label>Fruit</Label>
      <Select
        data-testid="demo-select"
        placeholder="Select a fruit"
        items={[
          { value: "apple", label: "Apple", icon: demoGlyph },
          { value: "banana", label: "Banana", icon: demoGlyph },
        ]}
        onValueChange={(detail) => (selectValue = detail.value ?? "none")}
      />
      <output data-testid="select-value">{selectValue}</output>
    </div>
  </section>

  <section>
    <h2>Modal</h2>
    <Button data-testid="open-modal" onclick={(e) => modalHandle?.open(e.currentTarget as HTMLElement)}>
      Open modal
    </Button>
    <Modal bind:controller={modalHandle} label="Example modal">
      <div
        style="padding:var(--spacing-4);background:var(--surface);border-radius:var(--radius);box-shadow:var(--shadow);width:min(calc(var(--u) * 100), calc(100vw - var(--spacing-8)));margin:auto;position:fixed;inset:0;height:max-content;max-block-size:calc(var(--u) * 120);overflow:auto;z-index:var(--z-dialog)"
      >
        <p>Dialog body</p>
        <Button class="modal-close">Close</Button>
      </div>
    </Modal>
  </section>

  <section>
    <h2>Dialog</h2>
    <Button data-testid="open-dialog" onclick={(e) => dialogHandle?.open(e.currentTarget as HTMLElement)}>
      Open dialog
    </Button>
    <Dialog bind:controller={dialogHandle} title="Example dialog">
      <p>Dialog content.</p>
    </Dialog>
  </section>

  <section>
    <h2>Sheet</h2>
    <Button onclick={(e) => sheetHandle?.open(e.currentTarget as HTMLElement)}>Open sheet</Button>
    <Sheet bind:controller={sheetHandle} title="Filters" description="Refine the results.">
      <p>Sheet content.</p>
    </Sheet>
  </section>

  <section>
    <h2>Toast</h2>
    <Button data-testid="toast-show" onclick={() => Toast.show({ type: "success", title: "Saved" })}>
      Show toast
    </Button>
  </section>

  <section>
    <h2>Input</h2>
    <Label htmlFor="demo-name">Name</Label>
    <Input
      id="demo-name"
      data-testid="svelte-input"
      value={name}
      oninput={(e) => (name = (e.currentTarget as HTMLInputElement).value)}
      placeholder="Your name"
    />
    <output data-testid="input-value">{name}</output>
  </section>

  <section>
    <h2>Checkbox, Radio, Switch</h2>
    <div class="stack">
      <Label><Checkbox checked /> Checked</Label>
      <Label><Radio name="demo-plan" checked /> Basic</Label>
      <Label><Switch checked /> Notifications</Label>
    </div>
  </section>

  <section>
    <h2>Badge, Avatar, Kbd, Separator</h2>
    <div class="cluster">
      <Badge>Default</Badge>
      <AvatarGroup>
        <Avatar status statusColor="#2fbf71">AL</Avatar>
        <Avatar>GR</Avatar>
        <AvatarMore>+5</AvatarMore>
      </AvatarGroup>
      <Kbd>Ctrl</Kbd>
      <Kbd>K</Kbd>
    </div>
    <Separator>or</Separator>
  </section>

  <section>
    <h2>Breadcrumb, Item, Attachment, Empty, Field</h2>
    <Breadcrumb
      items={[
        { type: "page", label: "Home", href: "#" },
        { type: "page", label: "Current", current: true },
      ]}
    />
    <Item href="#" icon={checkIcon} title="Deploy finished" description="Build 482 passed all checks." />
    <Attachment icon={checkIcon} title="report.pdf" description="2.4 MB" />
    <Empty icon={checkIcon} title="Nothing here yet" description="Create your first item.">
      <Button size="sm">Create item</Button>
    </Empty>
    <Field title="Email" htmlFor="demo-email" description="We never share it.">
      <Input id="demo-email" type="email" placeholder="ada@example.com" />
    </Field>
  </section>

  <section>
    <h2>Tabs y Accordion</h2>
    <Tabs
      items={[
        { value: "overview", label: "Overview", content: overviewPanel },
        { value: "details", label: "Details", content: detailsPanel },
      ]}
    />
    <Accordion
      items={[
        { value: "one", trigger: "Section one", content: firstContent },
        { value: "two", trigger: "Section two", content: secondContent },
      ]}
    />
  </section>

  <section>
    <h2>Calendar y DatePicker</h2>
    <Calendar defaultValue="2026-01-15" onChange={(detail) => (calendarValue = detail.value)} />
    <output data-testid="calendar-value">{calendarValue}</output>
    <DatePicker defaultValue="2026-01-15" label="Pick a date" />
  </section>

  <section>
    <h2>Combobox y Command</h2>
    <Combobox placeholder="Search frameworks..." inputProps={{ defaultValue: "React" }}>
      <div class="combobox-list">
        <ComboboxItem value="react" selected>{@render demoGlyph()}React</ComboboxItem>
        <ComboboxItem value="vue">{@render demoGlyph()}Vue</ComboboxItem>
      </div>
    </Combobox>
    <Command
      placeholder="Type a command"
      groups={[{ label: "Fruits", items: [{ value: "apple", label: "Apple" }] }]}
    />
  </section>

  <section>
    <h2>Slider, Progress, ToggleGroup, Textarea</h2>
    <Slider aria-label="Volume" defaultValue={35} />
    <Progress label="Upload" defaultValue={60} />
    <ToggleGroup
      aria-label="Alignment"
      defaultValue="center"
      items={[
        { value: "left", label: "Left" },
        { value: "center", label: "Center" },
        { value: "right", label: "Right" },
      ]}
    />
    <Textarea aria-label="Notes" defaultValue="Hello world" rows={3} />
    <NativeSelect aria-label="City" defaultValue="gba" options={[{ value: "caba", label: "CABA" }, { value: "gba", label: "Buenos Aires" }]} />
  </section>

  <section>
    <h2>Card, MetricCard, Skeleton, Spinner</h2>
    <Card header="Card title">
      <p>Card content.</p>
    </Card>
    <MetricCard title="Revenue" value="$12,400" change="+12% this month" trend="up" />
    <Skeleton style="width:16rem;height:1rem" />
    <Spinner aria-label="Loading" />
  </section>

  <section>
    <h2>Table y DataTable</h2>
    <TableScroll aria-label="Team members">
      <Table>
        <TableHeader>
          <TableRow><TableHead>Name</TableHead><TableHead>Role</TableHead></TableRow>
        </TableHeader>
        <TableBody>
          <TableRow><TableCell>Ada Lovelace</TableCell><TableCell>Engineer</TableCell></TableRow>
        </TableBody>
      </Table>
    </TableScroll>
    <DataTable>
      <DataTableScroll aria-label="Transactions">
        <Table>
          <colgroup><col /><col style="width:45%" /><col style="width:45%" /><col /></colgroup>
          <TableHeader>
            <TableRow>
              <TableHead data-check><Checkbox aria-label="Select all" /></TableHead>
              <TableHead data-sort-key="date"><DataTableSortButton>Date</DataTableSortButton></TableHead>
              <TableHead data-sort-key="amount" data-numeric><DataTableSortButton>Amount</DataTableSortButton></TableHead>
              <TableHead data-options />
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow data-id="tx-1">
              <TableCell data-check><Checkbox aria-label="Select transaction 1" /></TableCell>
              <TableCell>2026-01-03</TableCell>
              <TableCell data-numeric>120</TableCell>
              <TableCell data-options>
                <span class="data-table-actions">
                  <Button icon aria-label="Delete row: 2026-01-03" data-action="delete">{@render trashIcon()}</Button>
                </span>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </DataTableScroll>
    </DataTable>
  </section>

  <section>
    <h2>Menus y Popovers</h2>
    <DropdownMenu onAction={(detail) => detail.value}>
      {#snippet trigger()}<Button>Menu</Button>{/snippet}
      <DropdownMenuItem value="copy">Copy</DropdownMenuItem>
      <DropdownMenuCheckboxItem value="compact" defaultChecked>Compact mode</DropdownMenuCheckboxItem>
    </DropdownMenu>
    <ContextMenu>
      {#snippet trigger()}<span>Right-click here</span>{/snippet}
      <ContextMenuItem value="copy">Copy</ContextMenuItem>
    </ContextMenu>
    <NavigationMenu indicator aria-label="Main">
      <NavigationMenuItem><NavigationMenuLink href="#" current>Home</NavigationMenuLink></NavigationMenuItem>
      <NavigationMenuItem>
        <NavigationMenuTrigger>Products</NavigationMenuTrigger>
        <NavigationMenuContent><NavigationMenuLink href="#">Overview</NavigationMenuLink></NavigationMenuContent>
      </NavigationMenuItem>
    </NavigationMenu>
    <Popover content={popoverContent}>
      {#snippet trigger()}<Button>Options</Button>{/snippet}
    </Popover>
    <Tooltip content="Tooltip text">
      {#snippet trigger()}<Button variant="ghost">Hover me</Button>{/snippet}
    </Tooltip>
    <HoverCard content={popoverContent}>
      {#snippet trigger()}<Button variant="ghost">Hover me</Button>{/snippet}
    </HoverCard>
  </section>

  <section>
    <h2>Pagination</h2>
    <Pagination>
      <PaginationContent>
        <PaginationItem><PaginationPrevious /></PaginationItem>
        <PaginationItem><PaginationLink href="#" current>2</PaginationLink></PaginationItem>
        <PaginationItem><PaginationEllipsis /></PaginationItem>
        <PaginationItem><PaginationNext /></PaginationItem>
      </PaginationContent>
    </Pagination>
  </section>

  <section>
    <h2>Carousel, Resizable, ScrollArea, Sidebar</h2>
    <Carousel aria-label="Highlights">
      <CarouselItem><div style="padding:var(--spacing-6);background:var(--surface)">Slide 1</div></CarouselItem>
      <CarouselItem><div style="padding:var(--spacing-6);background:var(--surface)">Slide 2</div></CarouselItem>
    </Carousel>
    <ResizableGroup style="height:10rem">
      <ResizablePanel defaultSize={60}><p>Left panel</p></ResizablePanel>
      <ResizableHandle />
      <ResizablePanel defaultSize={40}><p>Right panel</p></ResizablePanel>
    </ResizableGroup>
    <ScrollArea aria-label="Notes list" style="height:10rem">
      <ul><li>First note</li><li>Second note</li></ul>
    </ScrollArea>
    <div style="height:26rem;overflow:hidden">
      <Sidebar title="Workspace">
        <SidebarGroup label="General" defaultExpanded>
          <SidebarLink href="#" current>Dashboard</SidebarLink>
        </SidebarGroup>
      </Sidebar>
    </div>
  </section>

  <section>
    <h2>Chart, CodeBlock, Mermaid</h2>
    <Chart config={chartConfig} />
    <CodeBlock code={"const answer = 42;"} language="javascript" filename="answer.js" />
    <Mermaid source={"graph TD; A-->B"} />
  </section>

  <section>
    <h2>AmbientBackground, Doc, PdfCover</h2>
    <AmbientBackground style="min-height:12rem">
      <div style="padding:var(--spacing-6);position:relative">
        <h3>Ambient heading</h3>
        <p>Content above the layers.</p>
      </div>
    </AmbientBackground>
    <Doc document={docDocument} />
    <PdfCover brand="Acme" title="Quarterly report" subtitle="2026" ambient={null} />
  </section>
</main>
