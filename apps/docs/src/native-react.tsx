import { createElement, useState } from "react";
import type { ReactNode } from "react";
import {
  Button,
  Checkbox,
  Dialog,
  Input,
  Select,
  Slider,
  Switch,
  Tabs,
  Toast,
} from "ui-library/react";
import * as UiReact from "ui-library/react";

export interface NativeExample {
  title: string;
  code: string;
  render: () => ReactNode;
}

function DialogExample(): ReactNode {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open dialog</Button>
      <Dialog open={open} onOpenChange={(detail) => setOpen(detail.open)} title="Dialog title">
        Dialog content
      </Dialog>
    </>
  );
}

export const REACT_EXAMPLES: Record<string, NativeExample> = {
  button: {
    title: "Button",
    code: `<Button>Save changes</Button>\n<Button variant="ghost">Cancel</Button>`,
    render: () => (
      <>
        <Button>Save changes</Button>{" "}
        <Button variant="ghost">Cancel</Button>
      </>
    ),
  },
  input: {
    title: "Input",
    code: `<Input placeholder="you@example.com" aria-label="Email" />`,
    render: () => <Input placeholder="you@example.com" aria-label="Email" />,
  },
  checkbox: {
    title: "Checkbox",
    code: `<label className="label">\n  <Checkbox /> Accept terms\n</label>`,
    render: () => (
      <label className="label">
        <Checkbox /> Accept terms
      </label>
    ),
  },
  switch: {
    title: "Switch",
    code: `<Switch aria-label="Wi-Fi" />`,
    render: () => <Switch aria-label="Wi-Fi" />,
  },
  slider: {
    title: "Slider",
    code: `<Slider defaultValue={35} aria-label="Volume" />`,
    render: () => <Slider defaultValue={35} aria-label="Volume" />,
  },
  select: {
    title: "Select",
    code: `<Select\n  items={[\n    { value: "apple", label: "Apple" },\n    { value: "banana", label: "Banana" },\n  ]}\n  placeholder="Select a fruit"\n/>`,
    render: () => (
      <Select
        items={[
          { value: "apple", label: "Apple" },
          { value: "banana", label: "Banana" },
          { value: "cherry", label: "Cherry" },
        ]}
        placeholder="Select a fruit"
      />
    ),
  },
  tabs: {
    title: "Tabs",
    code: `<Tabs\n  items={[\n    { value: "alpha", label: "Alpha", content: "First panel" },\n    { value: "beta", label: "Beta", content: "Second panel" },\n  ]}\n/>`,
    render: () => (
      <Tabs
        items={[
          { value: "alpha", label: "Alpha", content: "First panel" },
          { value: "beta", label: "Beta", content: "Second panel" },
        ]}
      />
    ),
  },
  dialog: {
    title: "Dialog",
    code: `const [open, setOpen] = useState(false);\n\n<Button onClick={() => setOpen(true)}>Open dialog</Button>\n<Dialog open={open} onOpenChange={(d) => setOpen(d.open)} title="Dialog title">\n  Dialog content\n</Dialog>`,
    render: () => <DialogExample />,
  },
  toast: {
    title: "Toast",
    code: `<Button onClick={() => Toast.show({ title: "Saved" })}>Show toast</Button>`,
    render: () => (
      <Button onClick={() => Toast.show({ title: "Saved" })}>Show toast</Button>
    ),
  },
};

export interface AutoNativeSpec {
  component?: string | null;
  props: Record<string, unknown>;
  children: string | null;
}

function ModalSpecimen(): ReactNode {
  const [open, setOpen] = useState(false);
  const { Modal: M } = UiReact as any;
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open modal</Button>
      <M label="Modal" open={open} onOpenChange={(detail: { open: boolean }) => setOpen(detail.open)}>
        <div className="card" style={{ position: "fixed", inset: 0, zIndex: "calc(var(--z-floating) + 1)", width: "min(calc(var(--u) * 96), calc(100vw - var(--spacing-8)))", height: "max-content", margin: "auto" }}>
          <div className="card-header">
            <h2 className="card-title">Modal title</h2>
            <p className="card-description">Add your content here.</p>
          </div>
          <div className="card-footer">
            <Button variant="secondary" className="modal-close">Close</Button>
            <Button>Continue</Button>
          </div>
        </div>
      </M>
    </>
  );
}

function DialogSpecimen({ props }: { props: Record<string, unknown> }): ReactNode {
  const [open, setOpen] = useState(false);
  const { Dialog: D } = UiReact as any;
  const destructive = Boolean(props.destructive);
  const centered = Boolean(props.centered);
  const title = (props.title as string) || "Dialog";
  const description = (props.description as string) || undefined;
  const icon = destructive ? (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
    </svg>
  );
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open dialog</Button>
      <D
        open={open}
        onOpenChange={(detail: { open: boolean }) => setOpen(detail.open)}
        title={title}
        description={description}
        icon={icon}
        centered={centered}
        destructive={destructive}
        footer={
          <>
            <Button variant="secondary" className="modal-close">Cancel</Button>
            <Button variant={destructive ? "destructive" : undefined}>{destructive ? "Delete" : "Continue"}</Button>
          </>
        }
      >
        Dialog content goes here.
      </D>
    </>
  );
}

function SheetSpecimen({ props }: { props: Record<string, unknown> }): ReactNode {
  const [open, setOpen] = useState(false);
  const { Sheet: S } = UiReact as any;
  const side = (props.side as any) || "right";
  const floating = Boolean(props.floating);
  const title = (props.title as string) || "Sheet title";
  const description = (props.description as string) || undefined;
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open sheet</Button>
      <S
        open={open}
        onOpenChange={(detail: { open: boolean }) => setOpen(detail.open)}
        title={title}
        description={description}
        side={side}
        floating={floating}
        footer={<Button variant="secondary" className="modal-close">Close</Button>}
      >
        Sheet content goes here.
      </S>
    </>
  );
}

function OverlaySpecimen({
  componentName,
  props,
  children,
}: {
  componentName: string;
  props: Record<string, unknown>;
  children: string | null;
}): ReactNode {
  const [open, setOpen] = useState(false);
  const C = (UiReact as unknown as Record<string, unknown>)[componentName];
  if (!C) return null;
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open {componentName}</Button>
      {createElement(
        C as never,
        {
          ...props,
          open,
          onOpenChange: (detail: { open: boolean }) => setOpen(detail.open),
        } as never,
        children ?? `${componentName} content.`,
      )}
    </>
  );
}

export function renderAutoReactExample(component: string, spec: AutoNativeSpec): ReactNode {
  const target = spec.component === undefined ? component : spec.component;
  if (component === "Spacer" || target === null) {
    return (
      <div className="cluster">
        <span>Left</span>
        <div className={(spec.props.className as string) || "spacer"} />
        <span>Right</span>
      </div>
    );
  }
  if (component === "Toast") {
    const toastType = spec.props.type as UiReact.ToastType | undefined;
    return (
      <Button onClick={() => Toast.show({ title: "Saved", ...(toastType ? { type: toastType } : {}) })}>
        Show toast
      </Button>
    );
  }
  if (component === "Button") {
    const { Button: Btn } = UiReact;
    if (spec.props.icon) {
      return (
        <Btn {...(spec.props as UiReact.ButtonProps)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.35-4.35" />
          </svg>
        </Btn>
      );
    }
    if (spec.props.between) {
      return (
        <Btn {...(spec.props as UiReact.ButtonProps)}>
          <span>Label</span>
          <span aria-hidden="true">→</span>
        </Btn>
      );
    }
    if (spec.props.start) {
      return (
        <Btn {...(spec.props as UiReact.ButtonProps)}>
          <span aria-hidden="true">←</span>
          <span>Back</span>
        </Btn>
      );
    }
  }
  if (component === "Combobox") {
    const { Combobox: Cb, ComboboxItem: CbItem } = UiReact as any;
    return (
      <Cb {...(spec.props as any)}>
        <CbItem value="next">Next.js</CbItem>
        <CbItem value="svelte">SvelteKit</CbItem>
        <CbItem value="astro">Astro</CbItem>
      </Cb>
    );
  }
  if (component === "Avatar" && (spec.props as any).__group) {
    const { Avatar: Av, AvatarGroup: AvGroup, AvatarMore: AvMore } = UiReact as any;
    return (
      <AvGroup>
        <Av>A</Av>
        <Av>B</Av>
        <Av>C</Av>
        <AvMore>+2</AvMore>
      </AvGroup>
    );
  }
  if (component === "Carousel") {
    const { Carousel: C, CarouselItem: CI } = UiReact as any;
    return (
      <C>
        <CI><div className="card" style={{ padding: "var(--spacing-8)", textAlign: "center" }}>Slide 1</div></CI>
        <CI><div className="card" style={{ padding: "var(--spacing-8)", textAlign: "center" }}>Slide 2</div></CI>
        <CI><div className="card" style={{ padding: "var(--spacing-8)", textAlign: "center" }}>Slide 3</div></CI>
      </C>
    );
  }
  if (component === "ContextMenu") {
    const { ContextMenu: CM, ContextMenuItem: CMI, ContextMenuSeparator: CMS, ContextMenuShortcut: CMSC } = UiReact as any;
    return (
      <CM trigger={<div style={{ padding: "var(--spacing-8)", border: "1px dashed var(--border)", borderRadius: "var(--radius)", textAlign: "center", color: "var(--muted-foreground)" }}>Right click here</div>}>
        <CMI value="edit">Edit <CMSC>⌘E</CMSC></CMI>
        <CMI value="duplicate">Duplicate</CMI>
        <CMS />
        <CMI destructive value="delete">Delete</CMI>
      </CM>
    );
  }
  if (component === "DropdownMenu") {
    const { DropdownMenu: DM, DropdownMenuItem: DMI, DropdownMenuLabel: DML, DropdownMenuSeparator: DMS, DropdownMenuShortcut: DMSC } = UiReact as any;
    return (
      <DM trigger={<Button variant="secondary">Open menu</Button>}>
        <DML>Actions</DML>
        <DMI value="edit">Edit <DMSC>⌘E</DMSC></DMI>
        <DMI value="duplicate">Duplicate</DMI>
        <DMS />
        <DMI destructive value="delete">Delete</DMI>
      </DM>
    );
  }
  if (component === "NavigationMenu") {
    const { NavigationMenu: NM, NavigationMenuItem: NMI, NavigationMenuTrigger: NMT, NavigationMenuContent: NMC, NavigationMenuLink: NML } = UiReact as any;
    return (
      <NM style={{ minHeight: "calc(var(--u) * 28)", alignItems: "flex-start" } as any}>
        <ul className="navigation-menu-list">
          <NMI>
            <NMT>Getting started</NMT>
            <NMC>
              <NML href="#">Introduction</NML>
              <NML href="#">Installation</NML>
            </NMC>
          </NMI>
          <NMI>
            <NMT>Components</NMT>
            <NMC>
              <NML href="#">Button</NML>
              <NML href="#">Dialog</NML>
            </NMC>
          </NMI>
          <li className="navigation-menu-item"><NML href="#">Docs</NML></li>
        </ul>
      </NM>
    );
  }
  if (component === "Sidebar") {
    const { Sidebar: S, SidebarGroup: SG, SidebarLink: SL } = UiReact as any;
    return (
      <S title="Docs" footer={<span className="muted">v1.0</span>} style={{ position: "static", height: "auto", minHeight: "calc(var(--u) * 40)" } as any}>
        <div className="sidebar-actions">
          <SL href="#"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><path d="M9 22V12h6v10" /></svg><span>Home</span></SL>
          <SL href="#"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" /></svg><span>Docs</span></SL>
        </div>
        <SG label="Getting started" defaultExpanded>
          <SL href="#" current>Introduction</SL>
          <SL href="#">Installation</SL>
        </SG>
        <SG label="Components">
          <SL href="#">Button</SL>
          <SL href="#">Card</SL>
        </SG>
      </S>
    );
  }
  if (component === "Pagination") {
    const { Pagination: P, PaginationContent: PC, PaginationItem: PI, PaginationLink: PL, PaginationPrevious: PP, PaginationNext: PN, PaginationEllipsis: PE } = UiReact as any;
    const simple = (spec.props as any).__case === "simple";
    return (
      <P>
        <PC>
          <PI><PP /></PI>
          {!simple ? <><PI><PL href="#">1</PL></PI><PI><PL href="#" current>2</PL></PI><PI><PE /></PI><PI><PL href="#">9</PL></PI></> : null}
          <PI><PN /></PI>
        </PC>
      </P>
    );
  }
  if (component === "Tabs") {
    const { Tabs: T } = UiReact as any;
    const p = spec.props as any;
    const items = (p.items ?? [
      { value: "alpha", label: "Alpha", content: "First panel" },
      { value: "beta", label: "Beta", content: "Second panel" },
    ]).map((it: any) => ({ ...it, content: it.content ?? (it.value === "alpha" ? "First panel" : "Second panel") }));
    return <T {...p} items={items} className={p.className} />;
  }
  if (component === "Attachment") {
    const { Attachment: A, Button } = UiReact as any;
    const p = spec.props as any;
    const icon = <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15.5 3H5a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2V8.5L15.5 3Z"/><path d="M15 3v6h6"/></svg>;
    return <A title={p.title} description={p.description} state={p.state} icon={icon} actions={p.__actions ? <Button icon aria-label="Remove">✕</Button> : undefined} triggerLabel={p.triggerLabel} triggerHref={p.triggerHref} />;
  }
  if (component === "DataTable") {
    const { DataTable: DT, DataTableScroll: DTS, DataTableSortButton: DTSB } = UiReact as any;
    const variant = (spec.props as any).__case || "base";
    if (variant === "truncate") {
      return (
        <DT style={{ ["--width" as any]: "calc(var(--u) * 100)" } as any}>
          <DTS>
            <table className="table">
              <thead><tr className="table-row"><th className="table-head">Name</th><th className="table-head">Email</th><th className="table-head">Role</th></tr></thead>
              <tbody>
                <tr className="table-row">
                  <td className="table-cell">Ada Lovelace</td>
                  <td className="table-cell"><span className="data-table-truncate">ada.lovelace.with.a.very.long.email.address@example.com</span></td>
                  <td className="table-cell">Administrator with a very long role name that should truncate</td>
                </tr>
                <tr className="table-row"><td className="table-cell">Lin</td><td className="table-cell"><span className="data-table-truncate">lin@example.com</span></td><td className="table-cell">Editor</td></tr>
              </tbody>
            </table>
          </DTS>
        </DT>
      );
    }
    if (variant === "numeric") {
      return (
        <DT><DTS><table className="table"><thead><tr className="table-row"><th className="table-head">Item</th><th className="table-head" data-numeric>Qty</th><th className="table-head" data-numeric>Price</th></tr></thead><tbody><tr className="table-row"><td className="table-cell">Apples</td><td className="table-cell" data-numeric>12</td><td className="table-cell" data-numeric>$9.00</td></tr><tr className="table-row"><td className="table-cell">Oranges</td><td className="table-cell" data-numeric>6</td><td className="table-cell" data-numeric>$4.50</td></tr></tbody></table></DTS></DT>
      );
    }
    if (variant === "actions") {
      return (
        <DT><DTS><table className="table"><thead><tr className="table-row"><th className="table-head">Name</th><th className="table-head">Role</th><th className="table-head" data-options aria-label="Options" /></tr></thead><tbody><tr className="table-row" data-id="1"><td className="table-cell">Ada</td><td className="table-cell">Admin</td><td className="table-cell" data-options><div className="data-table-actions"><button className="btn btn-icon" type="button" aria-label="Edit" data-action="edit">✎</button><button className="btn btn-icon" type="button" aria-label="Delete" data-action="delete">✕</button></div></td></tr></tbody></table></DTS></DT>
      );
    }
    if (variant === "empty") {
      return (
        <DT><DTS><table className="table"><thead><tr className="table-row"><th className="table-head">Name</th><th className="table-head">Role</th></tr></thead><tbody><tr className="table-row data-table-empty"><td className="table-cell" colSpan={2}>No results.</td></tr></tbody></table></DTS></DT>
      );
    }
    return (
      <DT>
        <DTS>
          <table className="table">
            <thead>
              <tr className="table-row">
                <th className="table-head" data-check><input className="checkbox" type="checkbox" aria-label="Select all rows" /></th>
                <th className="table-head" data-sort-key="name"><DTSB>Name</DTSB></th>
                <th className="table-head" data-sort-key="role"><DTSB>Role</DTSB></th>
              </tr>
            </thead>
            <tbody>
              <tr className="table-row" data-id="1"><td className="table-cell" data-check><input className="checkbox" type="checkbox" aria-label="Select row" /></td><td className="table-cell">Ada</td><td className="table-cell">Admin</td></tr>
              <tr className="table-row" data-id="2"><td className="table-cell" data-check><input className="checkbox" type="checkbox" aria-label="Select row" /></td><td className="table-cell">Lin</td><td className="table-cell">Editor</td></tr>
            </tbody>
          </table>
        </DTS>
      </DT>
    );
  }
  if (component === "Table") {
    const { Table: T, TableHeader: TH, TableBody: TB, TableRow: TR, TableHead: THd, TableCell: TC, TableFooter: TF } = UiReact as any;
    const hasFooter = Boolean((spec.props as any).__footer);
    return (
      <T>
        <TH>
          <TR><THd>Name</THd><THd>Status</THd><THd>Role</THd></TR>
        </TH>
        <TB>
          <TR><TC>Ada</TC><TC>Active</TC><TC>Admin</TC></TR>
          <TR><TC>Lin</TC><TC>Pending</TC><TC>Editor</TC></TR>
        </TB>
        {hasFooter ? <TF><TR><TC colSpan={2}>Total</TC><TC>2</TC></TR></TF> : null}
      </T>
    );
  }
  if (component === "Item") {
    const { Item: It, Button } = UiReact as any;
    const p = spec.props as any;
    const icon = p.__icon ? <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15.5 3H5a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2V8.5L15.5 3Z"/><path d="M15 3v6h6"/></svg> : undefined;
    const actions = p.__actions ? <Button icon aria-label="More">⋯</Button> : undefined;
    return <It title={p.title} description={p.description} href={p.href} imageSrc={p.imageSrc} imageAlt={p.imageAlt} icon={icon} actions={actions} />;
  }
  if (component === "Card") {
    const { Card: C, Button } = UiReact as any;
    const p = spec.props as any;
    const img = p.__image ? <img src="https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80" alt="Product photo" /> : undefined;
    const action = p.__action ? <Button icon aria-label="More">⋯</Button> : undefined;
    const footer = p.__footer ? <span style={{ fontSize: "var(--text-xs)", color: "var(--muted-foreground)" }}>Footer</span> : undefined;
    const body = p.__inset ? <div className="card-inset">Nested content.</div> : ((spec as any).children === "__INSET__" ? <div className="card-inset">Nested content.</div> : ((spec as any).children ?? (p.__content ? "Card content." : null)));
    return <C cover={Boolean(p.cover)} interactive={Boolean(p.interactive)} size={p.size} image={img} title={p.title} description={p.description} action={action} footer={footer} footerSeparated={Boolean(p.footerSeparated)} style={p.__portrait ? { width: "calc(var(--u) * 48)", minBlockSize: "calc(var(--u) * 72)" } : undefined}>{body}</C>;
  }
  if (component === "MetricCard" && (spec.props as any).__icon) {
    const { MetricCard: MC } = UiReact as any;
    return (
      <MC
        title="Revenue"
        value="$12,400"
        icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 2v20"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>}
        change="12%"
        trend="up"
      />
    );
  }
  if (component === "MetricCard" && ((spec.props as any).__full || (((spec.props as any).icon === "$" || (spec.props as any).__dot) && (spec.props as any).actions))) {
    const { MetricCard: MC, Button, Tooltip } = UiReact as any;
    return (
      <MC
        title="Revenue"
        value="$12,400"
        icon={<span className="metric-card-dot" style={{ color: "var(--accent-green)" }} aria-hidden="true" />}
        actions={
          <>
            <Button icon aria-label="More">⋯</Button>
            <Tooltip content="Refresh" trigger={<Button icon aria-label="Refresh">↻</Button>} />
            <Button icon aria-label="Open">↗</Button>
          </>
        }
        change="12%"
        changeLabel="vs last month"
        trend="up"
        footer="Updated just now"
      />
    );
  }
  if (component === "Slider") {
    const { Slider: Sl } = UiReact;
    const p = spec.props as any;
    const vertical = p.orientation === "vertical";
    function SliderDemo() {
      const [val, setVal] = useState<number | number[]>(p.defaultValue ?? 35);
      const label = Array.isArray(val) ? val.join(", ") : String(val);
      return (
        <div className="stack" style={{ gap: "var(--spacing-2)", width: "100%" } as any}>
          <div className="cluster" style={{ justifyContent: "space-between" } as any}>
            <span className="caption">Value</span>
            <span className="caption">{label}</span>
          </div>
          <Sl {...p} value={val} onValueChange={(d: any) => setVal(Array.isArray(d.values) ? [...d.values] : d.values)} style={vertical ? { height: "calc(var(--u) * 40)" } : undefined} />
        </div>
      );
    }
    return <SliderDemo />;
  }
  if (component === "Switch") {
    const { Switch: Sw } = UiReact;
    return (
      <label className="label">
        <Sw {...(spec.props as any)} />
        {" Airplane mode"}
      </label>
    );
  }
  if (component === "Radio") {
    const { Radio: R } = UiReact;
    return (
      <label className="label">
        <R {...(spec.props as any)} />
        {" Option"}
      </label>
    );
  }
  if (component === "Checkbox") {
    const { Checkbox: Cb } = UiReact;
    return (
      <label className="label">
        <Cb {...(spec.props as any)} />
        {" Accept terms"}
      </label>
    );
  }
  if (component === "Field") {
    const { Field: F, FieldGroup } = UiReact as any;
    const p = spec.props as any;
    const id = p.htmlFor || "field-demo";
    const horizontal = Boolean(p.horizontal);
    const err = p.error as string | undefined;
    const isBase = !horizontal && !err && !p.description;
    if (isBase) {
      return createElement(
        FieldGroup || "div",
        { className: "field-group" },
        createElement(F as never, { title: "Name", htmlFor: "field-name" },
          createElement("input", { id: "field-name", className: "input", type: "text", placeholder: "Jane Doe" })
        ),
        createElement(F as never, { title: "Email", htmlFor: "field-email", description: "We will never share your email." },
          createElement("input", { id: "field-email", className: "input", type: "email", placeholder: "you@example.com" })
        ),
      );
    }
    const input = horizontal
      ? createElement("input", { id, className: "checkbox", type: "checkbox" })
      : createElement("input", { id, className: "input", type: "email", placeholder: "you@example.com", "aria-invalid": err ? "true" : "false" });
    return createElement(F as never, { ...p, htmlFor: id }, input);
  }
  if (component === "Label") {
    const { Label: Lbl } = UiReact;
    const p = spec.props as UiReact.LabelProps & { htmlFor?: string; for?: string };
    const id = (p.htmlFor as string) || (p.required ? "label-demo-name" : "label-demo-email");
    const label = (spec.children as string) || (p.required ? "Name" : "Email");
    return (
      <div className="stack" style={{ gap: "var(--spacing-2)" } as any}>
        <Lbl {...p} htmlFor={id}>{label}</Lbl>
        <input className="input" id={id} type={p.required ? "text" : "email"} placeholder={p.required ? "Your name" : "you@example.com"} required={Boolean(p.required)} />
      </div>
    );
  }
  if (component === "Empty") {
    const { Empty: EmptyComp, Button: Btn } = UiReact;
    const icon = spec.props.icon ? (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="11" cy="11" r="8" />
        <path d="m21 21-4.35-4.35" />
      </svg>
    ) : undefined;
    return (
      <EmptyComp {...(spec.props as UiReact.EmptyProps)} icon={icon}>
        {spec.children ? (
          <>
            <Btn>{spec.children}</Btn>
            <Btn variant="secondary">Learn more</Btn>
          </>
        ) : undefined}
      </EmptyComp>
    );
  }
  if (component === "ScrollArea") {
    const orientation = (spec.props.orientation as "horizontal" | "vertical" | undefined) ?? "vertical";
    const horizontal = orientation === "horizontal";
    return (
      <UiReact.ScrollArea
        orientation={orientation}
        style={horizontal ? { maxWidth: "calc(var(--u) * 72)" } : { maxHeight: "calc(var(--u) * 24)" }}
      >
        {horizontal ? (
          <div className="cluster" style={{ flexWrap: "nowrap", width: "max-content" }}>
            {["One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight"].map((n) => (
              <UiReact.Badge key={n}>{n}</UiReact.Badge>
            ))}
          </div>
        ) : (
          <div className="stack">
            {["Line 1", "Line 2", "Line 3", "Line 4", "Line 5", "Line 6", "Line 7", "Line 8"].map((n) => (
              <p key={n}>{n}</p>
            ))}
          </div>
        )}
      </UiReact.ScrollArea>
    );
  }
  if (component === "Resizable") {
    const vertical = Boolean((spec.props as any)?.vertical);
    return (
      <UiReact.ResizableGroup {...(spec.props as UiReact.ResizableGroupProps)} style={vertical ? ({ height: 240 } as any) : undefined}>
        <UiReact.ResizablePanel defaultSize={50}><div className="card" style={{ height: "100%", padding: "var(--spacing-4)" }}>Panel A</div></UiReact.ResizablePanel>
        <UiReact.ResizableHandle />
        <UiReact.ResizablePanel defaultSize={50}><div className="card" style={{ height: "100%", padding: "var(--spacing-4)" }}>Panel B</div></UiReact.ResizablePanel>
      </UiReact.ResizableGroup>
    );
  }
  if (component === "Modal") {
    return <ModalSpecimen />;
  }
  if (component === "Dialog") {
    return <DialogSpecimen props={spec.props} />;
  }
  if (component === "Sheet") {
    return <SheetSpecimen props={spec.props} />;
  }
  if (component === "Tooltip") {
    const C = (UiReact as unknown as Record<string, unknown>)[component];
    if (!C) return null;
    return createElement(C as never, {
      ...spec.props,
      trigger: <Button variant="secondary">Hover me</Button>,
      content: "Tooltip content",
    } as never);
  }
  if (component === "Popover") {
    const C = (UiReact as unknown as Record<string, unknown>)[component];
    if (!C) return null;
    return createElement(C as never, {
      ...spec.props,
      trigger: <Button variant="secondary">Open popover</Button>,
      content: "Popover content",
    } as never);
  }
  if (component === "HoverCard") {
    const C = (UiReact as unknown as Record<string, unknown>)[component];
    if (!C) return null;
    return createElement(C as never, {
      ...spec.props,
      trigger: <a className="link" href="#">@nahuel</a>,
      content: <><strong>Nahuel</strong><p className="muted">Building UI components.</p></>,
    } as never);
  }
  if (component === "Carousel") {
    const { Carousel: C, CarouselItem: CI } = UiReact as any;
    return (
      <C>
        <CI><div className="card" style={{ padding: "var(--spacing-8)", textAlign: "center" }}>Slide 1</div></CI>
        <CI><div className="card" style={{ padding: "var(--spacing-8)", textAlign: "center" }}>Slide 2</div></CI>
        <CI><div className="card" style={{ padding: "var(--spacing-8)", textAlign: "center" }}>Slide 3</div></CI>
      </C>
    );
  }
  if (component === "ContextMenu") {
    const { ContextMenu: CM, ContextMenuItem: CMI, ContextMenuSeparator: CMS, ContextMenuShortcut: CMSC } = UiReact as any;
    return (
      <CM trigger={<div style={{ padding: "var(--spacing-8)", border: "1px dashed var(--border)", borderRadius: "var(--radius)", textAlign: "center", color: "var(--muted-foreground)" }}>Right click here</div>}>
        <CMI value="edit">Edit <CMSC>⌘E</CMSC></CMI>
        <CMI value="duplicate">Duplicate</CMI>
        <CMS />
        <CMI destructive value="delete">Delete</CMI>
      </CM>
    );
  }
  if (component === "DropdownMenu") {
    const { DropdownMenu: DM, DropdownMenuItem: DMI, DropdownMenuLabel: DML, DropdownMenuSeparator: DMS, DropdownMenuShortcut: DMSC } = UiReact as any;
    return (
      <DM trigger={<Button variant="secondary">Open menu</Button>}>
        <DML>Actions</DML>
        <DMI value="edit">Edit <DMSC>⌘E</DMSC></DMI>
        <DMI value="duplicate">Duplicate</DMI>
        <DMS />
        <DMI destructive value="delete">Delete</DMI>
      </DM>
    );
  }
  if (component === "NavigationMenu") {
    const { NavigationMenu: NM, NavigationMenuItem: NMI, NavigationMenuTrigger: NMT, NavigationMenuContent: NMC, NavigationMenuLink: NML } = UiReact as any;
    return (
      <NM style={{ minHeight: "calc(var(--u) * 28)", alignItems: "flex-start" } as any}>
        <ul className="navigation-menu-list">
          <NMI>
            <NMT>Getting started</NMT>
            <NMC>
              <NML href="#">Introduction</NML>
              <NML href="#">Installation</NML>
            </NMC>
          </NMI>
          <NMI>
            <NMT>Components</NMT>
            <NMC>
              <NML href="#">Button</NML>
              <NML href="#">Dialog</NML>
            </NMC>
          </NMI>
          <li className="navigation-menu-item"><NML href="#">Docs</NML></li>
        </ul>
      </NM>
    );
  }
  if (component === "Sidebar") {
    const { Sidebar: S, SidebarGroup: SG, SidebarLink: SL } = UiReact as any;
    return (
      <S title="Docs" footer={<span className="muted">v1.0</span>} style={{ position: "static", height: "auto", minHeight: "calc(var(--u) * 40)" } as any}>
        <div className="sidebar-actions">
          <SL href="#"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><path d="M9 22V12h6v10" /></svg><span>Home</span></SL>
          <SL href="#"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" /></svg><span>Docs</span></SL>
        </div>
        <SG label="Getting started" defaultExpanded>
          <SL href="#" current>Introduction</SL>
          <SL href="#">Installation</SL>
        </SG>
        <SG label="Components">
          <SL href="#">Button</SL>
          <SL href="#">Card</SL>
        </SG>
      </S>
    );
  }
  if (component === "Pagination") {
    const { Pagination: P, PaginationContent: PC, PaginationItem: PI, PaginationLink: PL, PaginationPrevious: PP, PaginationNext: PN, PaginationEllipsis: PE } = UiReact as any;
    const simple = (spec.props as any).__case === "simple";
    return (
      <P>
        <PC>
          <PI><PP /></PI>
          {!simple ? <><PI><PL href="#">1</PL></PI><PI><PL href="#" current>2</PL></PI><PI><PE /></PI><PI><PL href="#">9</PL></PI></> : null}
          <PI><PN /></PI>
        </PC>
      </P>
    );
  }
  if (component === "Tabs") {
    const { Tabs: T } = UiReact as any;
    const p = spec.props as any;
    const items = (p.items ?? [
      { value: "alpha", label: "Alpha", content: "First panel" },
      { value: "beta", label: "Beta", content: "Second panel" },
    ]).map((it: any) => ({ ...it, content: it.content ?? (it.value === "alpha" ? "First panel" : "Second panel") }));
    return <T {...p} items={items} className={p.className} />;
  }
  if (component === "Attachment") {
    const { Attachment: A, Button } = UiReact as any;
    const p = spec.props as any;
    const icon = <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15.5 3H5a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2V8.5L15.5 3Z"/><path d="M15 3v6h6"/></svg>;
    return <A title={p.title} description={p.description} state={p.state} icon={icon} actions={p.__actions ? <Button icon aria-label="Remove">✕</Button> : undefined} triggerLabel={p.triggerLabel} triggerHref={p.triggerHref} />;
  }
  if (component === "DataTable") {
    const { DataTable: DT, DataTableScroll: DTS, DataTableSortButton: DTSB } = UiReact as any;
    const variant = (spec.props as any).__case || "base";
    if (variant === "truncate") {
      return (
        <DT style={{ ["--width" as any]: "calc(var(--u) * 100)" } as any}>
          <DTS>
            <table className="table">
              <thead><tr className="table-row"><th className="table-head">Name</th><th className="table-head">Email</th><th className="table-head">Role</th></tr></thead>
              <tbody>
                <tr className="table-row">
                  <td className="table-cell">Ada Lovelace</td>
                  <td className="table-cell"><span className="data-table-truncate">ada.lovelace.with.a.very.long.email.address@example.com</span></td>
                  <td className="table-cell">Administrator with a very long role name that should truncate</td>
                </tr>
                <tr className="table-row"><td className="table-cell">Lin</td><td className="table-cell"><span className="data-table-truncate">lin@example.com</span></td><td className="table-cell">Editor</td></tr>
              </tbody>
            </table>
          </DTS>
        </DT>
      );
    }
    if (variant === "numeric") {
      return (
        <DT><DTS><table className="table"><thead><tr className="table-row"><th className="table-head">Item</th><th className="table-head" data-numeric>Qty</th><th className="table-head" data-numeric>Price</th></tr></thead><tbody><tr className="table-row"><td className="table-cell">Apples</td><td className="table-cell" data-numeric>12</td><td className="table-cell" data-numeric>$9.00</td></tr><tr className="table-row"><td className="table-cell">Oranges</td><td className="table-cell" data-numeric>6</td><td className="table-cell" data-numeric>$4.50</td></tr></tbody></table></DTS></DT>
      );
    }
    if (variant === "actions") {
      return (
        <DT><DTS><table className="table"><thead><tr className="table-row"><th className="table-head">Name</th><th className="table-head">Role</th><th className="table-head" data-options aria-label="Options" /></tr></thead><tbody><tr className="table-row" data-id="1"><td className="table-cell">Ada</td><td className="table-cell">Admin</td><td className="table-cell" data-options><div className="data-table-actions"><button className="btn btn-icon" type="button" aria-label="Edit" data-action="edit">✎</button><button className="btn btn-icon" type="button" aria-label="Delete" data-action="delete">✕</button></div></td></tr></tbody></table></DTS></DT>
      );
    }
    if (variant === "empty") {
      return (
        <DT><DTS><table className="table"><thead><tr className="table-row"><th className="table-head">Name</th><th className="table-head">Role</th></tr></thead><tbody><tr className="table-row data-table-empty"><td className="table-cell" colSpan={2}>No results.</td></tr></tbody></table></DTS></DT>
      );
    }
    return (
      <DT>
        <DTS>
          <table className="table">
            <thead>
              <tr className="table-row">
                <th className="table-head" data-check><input className="checkbox" type="checkbox" aria-label="Select all rows" /></th>
                <th className="table-head" data-sort-key="name"><DTSB>Name</DTSB></th>
                <th className="table-head" data-sort-key="role"><DTSB>Role</DTSB></th>
              </tr>
            </thead>
            <tbody>
              <tr className="table-row" data-id="1"><td className="table-cell" data-check><input className="checkbox" type="checkbox" aria-label="Select row" /></td><td className="table-cell">Ada</td><td className="table-cell">Admin</td></tr>
              <tr className="table-row" data-id="2"><td className="table-cell" data-check><input className="checkbox" type="checkbox" aria-label="Select row" /></td><td className="table-cell">Lin</td><td className="table-cell">Editor</td></tr>
            </tbody>
          </table>
        </DTS>
      </DT>
    );
  }
  if (component === "Table") {
    return (
      <UiReact.Table {...(spec.props as UiReact.TableProps)}>
        <UiReact.TableHeader>
          <UiReact.TableRow>
            <UiReact.TableHead>Name</UiReact.TableHead>
            <UiReact.TableHead>Role</UiReact.TableHead>
          </UiReact.TableRow>
        </UiReact.TableHeader>
        <UiReact.TableBody>
          <UiReact.TableRow>
            <UiReact.TableCell>Ada</UiReact.TableCell>
            <UiReact.TableCell>Engineer</UiReact.TableCell>
          </UiReact.TableRow>
        </UiReact.TableBody>
      </UiReact.Table>
    );
  }
  if (component === "Carousel") {
    const { Carousel: C, CarouselItem: CI } = UiReact as any;
    return (
      <C>
        <CI><div className="card" style={{ padding: "var(--spacing-8)", textAlign: "center" }}>Slide 1</div></CI>
        <CI><div className="card" style={{ padding: "var(--spacing-8)", textAlign: "center" }}>Slide 2</div></CI>
        <CI><div className="card" style={{ padding: "var(--spacing-8)", textAlign: "center" }}>Slide 3</div></CI>
      </C>
    );
  }
  if (component === "ContextMenu") {
    const { ContextMenu: CM, ContextMenuItem: CMI, ContextMenuSeparator: CMS, ContextMenuShortcut: CMSC } = UiReact as any;
    return (
      <CM trigger={<div style={{ padding: "var(--spacing-8)", border: "1px dashed var(--border)", borderRadius: "var(--radius)", textAlign: "center", color: "var(--muted-foreground)" }}>Right click here</div>}>
        <CMI value="edit">Edit <CMSC>⌘E</CMSC></CMI>
        <CMI value="duplicate">Duplicate</CMI>
        <CMS />
        <CMI destructive value="delete">Delete</CMI>
      </CM>
    );
  }
  if (component === "DropdownMenu") {
    const { DropdownMenu: DM, DropdownMenuItem: DMI, DropdownMenuLabel: DML, DropdownMenuSeparator: DMS, DropdownMenuShortcut: DMSC } = UiReact as any;
    return (
      <DM trigger={<Button variant="secondary">Open menu</Button>}>
        <DML>Actions</DML>
        <DMI value="edit">Edit <DMSC>⌘E</DMSC></DMI>
        <DMI value="duplicate">Duplicate</DMI>
        <DMS />
        <DMI destructive value="delete">Delete</DMI>
      </DM>
    );
  }
  if (component === "NavigationMenu") {
    const { NavigationMenu: NM, NavigationMenuItem: NMI, NavigationMenuTrigger: NMT, NavigationMenuContent: NMC, NavigationMenuLink: NML } = UiReact as any;
    return (
      <NM style={{ minHeight: "calc(var(--u) * 28)", alignItems: "flex-start" } as any}>
        <ul className="navigation-menu-list">
          <NMI>
            <NMT>Getting started</NMT>
            <NMC>
              <NML href="#">Introduction</NML>
              <NML href="#">Installation</NML>
            </NMC>
          </NMI>
          <NMI>
            <NMT>Components</NMT>
            <NMC>
              <NML href="#">Button</NML>
              <NML href="#">Dialog</NML>
            </NMC>
          </NMI>
          <li className="navigation-menu-item"><NML href="#">Docs</NML></li>
        </ul>
      </NM>
    );
  }
  if (component === "Sidebar") {
    const { Sidebar: S, SidebarGroup: SG, SidebarLink: SL } = UiReact as any;
    return (
      <S title="Docs" footer={<span className="muted">v1.0</span>} style={{ position: "static", height: "auto", minHeight: "calc(var(--u) * 40)" } as any}>
        <div className="sidebar-actions">
          <SL href="#"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><path d="M9 22V12h6v10" /></svg><span>Home</span></SL>
          <SL href="#"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" /></svg><span>Docs</span></SL>
        </div>
        <SG label="Getting started" defaultExpanded>
          <SL href="#" current>Introduction</SL>
          <SL href="#">Installation</SL>
        </SG>
        <SG label="Components">
          <SL href="#">Button</SL>
          <SL href="#">Card</SL>
        </SG>
      </S>
    );
  }
  if (component === "Pagination") {
    const { Pagination: P, PaginationContent: PC, PaginationItem: PI, PaginationLink: PL, PaginationPrevious: PP, PaginationNext: PN, PaginationEllipsis: PE } = UiReact as any;
    const simple = (spec.props as any).__case === "simple";
    return (
      <P>
        <PC>
          <PI><PP /></PI>
          {!simple ? <><PI><PL href="#">1</PL></PI><PI><PL href="#" current>2</PL></PI><PI><PE /></PI><PI><PL href="#">9</PL></PI></> : null}
          <PI><PN /></PI>
        </PC>
      </P>
    );
  }
  if (component === "Tabs") {
    const { Tabs: T } = UiReact as any;
    const p = spec.props as any;
    const items = (p.items ?? [
      { value: "alpha", label: "Alpha", content: "First panel" },
      { value: "beta", label: "Beta", content: "Second panel" },
    ]).map((it: any) => ({ ...it, content: it.content ?? (it.value === "alpha" ? "First panel" : "Second panel") }));
    return <T {...p} items={items} className={p.className} />;
  }
  if (component === "Attachment") {
    const { Attachment: A, Button } = UiReact as any;
    const p = spec.props as any;
    const icon = <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15.5 3H5a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2V8.5L15.5 3Z"/><path d="M15 3v6h6"/></svg>;
    return <A title={p.title} description={p.description} state={p.state} icon={icon} actions={p.__actions ? <Button icon aria-label="Remove">✕</Button> : undefined} triggerLabel={p.triggerLabel} triggerHref={p.triggerHref} />;
  }
  if (component === "DataTable") {
    return (
      <UiReact.DataTable {...(spec.props as UiReact.DataTableProps)}>
        <UiReact.DataTableScroll>
          <UiReact.Table>
            <UiReact.TableHeader>
              <UiReact.TableRow>
                <UiReact.TableHead data-sort-key="name">
                  <UiReact.DataTableSortButton>Name</UiReact.DataTableSortButton>
                </UiReact.TableHead>
                <UiReact.TableHead>Role</UiReact.TableHead>
              </UiReact.TableRow>
            </UiReact.TableHeader>
            <UiReact.TableBody>
              <UiReact.TableRow data-id="1">
                <UiReact.TableCell>Ada</UiReact.TableCell>
                <UiReact.TableCell>Engineer</UiReact.TableCell>
              </UiReact.TableRow>
            </UiReact.TableBody>
          </UiReact.Table>
        </UiReact.DataTableScroll>
      </UiReact.DataTable>
    );
  }
  if (component === "Carousel") {
    return (
      <UiReact.Carousel {...(spec.props as UiReact.CarouselProps)}>
        <UiReact.CarouselItem>Slide 1</UiReact.CarouselItem>
        <UiReact.CarouselItem>Slide 2</UiReact.CarouselItem>
      </UiReact.Carousel>
    );
  }
  if (component === "Carousel") {
    const { Carousel: C, CarouselItem: CI } = UiReact as any;
    return (
      <C>
        <CI><div className="card" style={{ padding: "var(--spacing-8)", textAlign: "center" }}>Slide 1</div></CI>
        <CI><div className="card" style={{ padding: "var(--spacing-8)", textAlign: "center" }}>Slide 2</div></CI>
        <CI><div className="card" style={{ padding: "var(--spacing-8)", textAlign: "center" }}>Slide 3</div></CI>
      </C>
    );
  }
  if (component === "ContextMenu") {
    const { ContextMenu: CM, ContextMenuItem: CMI, ContextMenuSeparator: CMS, ContextMenuShortcut: CMSC } = UiReact as any;
    return (
      <CM trigger={<div style={{ padding: "var(--spacing-8)", border: "1px dashed var(--border)", borderRadius: "var(--radius)", textAlign: "center", color: "var(--muted-foreground)" }}>Right click here</div>}>
        <CMI value="edit">Edit <CMSC>⌘E</CMSC></CMI>
        <CMI value="duplicate">Duplicate</CMI>
        <CMS />
        <CMI destructive value="delete">Delete</CMI>
      </CM>
    );
  }
  if (component === "DropdownMenu") {
    const { DropdownMenu: DM, DropdownMenuItem: DMI, DropdownMenuLabel: DML, DropdownMenuSeparator: DMS, DropdownMenuShortcut: DMSC } = UiReact as any;
    return (
      <DM trigger={<Button variant="secondary">Open menu</Button>}>
        <DML>Actions</DML>
        <DMI value="edit">Edit <DMSC>⌘E</DMSC></DMI>
        <DMI value="duplicate">Duplicate</DMI>
        <DMS />
        <DMI destructive value="delete">Delete</DMI>
      </DM>
    );
  }
  if (component === "NavigationMenu") {
    const { NavigationMenu: NM, NavigationMenuItem: NMI, NavigationMenuTrigger: NMT, NavigationMenuContent: NMC, NavigationMenuLink: NML } = UiReact as any;
    return (
      <NM style={{ minHeight: "calc(var(--u) * 28)", alignItems: "flex-start" } as any}>
        <ul className="navigation-menu-list">
          <NMI>
            <NMT>Getting started</NMT>
            <NMC>
              <NML href="#">Introduction</NML>
              <NML href="#">Installation</NML>
            </NMC>
          </NMI>
          <NMI>
            <NMT>Components</NMT>
            <NMC>
              <NML href="#">Button</NML>
              <NML href="#">Dialog</NML>
            </NMC>
          </NMI>
          <li className="navigation-menu-item"><NML href="#">Docs</NML></li>
        </ul>
      </NM>
    );
  }
  if (component === "Sidebar") {
    const { Sidebar: S, SidebarGroup: SG, SidebarLink: SL } = UiReact as any;
    return (
      <S title="Docs" footer={<span className="muted">v1.0</span>} style={{ position: "static", height: "auto", minHeight: "calc(var(--u) * 40)" } as any}>
        <div className="sidebar-actions">
          <SL href="#"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><path d="M9 22V12h6v10" /></svg><span>Home</span></SL>
          <SL href="#"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" /></svg><span>Docs</span></SL>
        </div>
        <SG label="Getting started" defaultExpanded>
          <SL href="#" current>Introduction</SL>
          <SL href="#">Installation</SL>
        </SG>
        <SG label="Components">
          <SL href="#">Button</SL>
          <SL href="#">Card</SL>
        </SG>
      </S>
    );
  }
  if (component === "Pagination") {
    return (
      <UiReact.Pagination {...(spec.props as UiReact.PaginationProps)}>
        <UiReact.PaginationContent>
          <UiReact.PaginationItem>
            <UiReact.PaginationLink href="#">1</UiReact.PaginationLink>
          </UiReact.PaginationItem>
          <UiReact.PaginationItem>
            <UiReact.PaginationLink href="#" active>
              2
            </UiReact.PaginationLink>
          </UiReact.PaginationItem>
        </UiReact.PaginationContent>
      </UiReact.Pagination>
    );
  }
  if (component === "Carousel") {
    const { Carousel: C, CarouselItem: CI } = UiReact as any;
    return (
      <C>
        <CI><div className="card" style={{ padding: "var(--spacing-8)", textAlign: "center" }}>Slide 1</div></CI>
        <CI><div className="card" style={{ padding: "var(--spacing-8)", textAlign: "center" }}>Slide 2</div></CI>
        <CI><div className="card" style={{ padding: "var(--spacing-8)", textAlign: "center" }}>Slide 3</div></CI>
      </C>
    );
  }
  if (component === "ContextMenu") {
    const { ContextMenu: CM, ContextMenuItem: CMI, ContextMenuSeparator: CMS, ContextMenuShortcut: CMSC } = UiReact as any;
    return (
      <CM trigger={<div style={{ padding: "var(--spacing-8)", border: "1px dashed var(--border)", borderRadius: "var(--radius)", textAlign: "center", color: "var(--muted-foreground)" }}>Right click here</div>}>
        <CMI value="edit">Edit <CMSC>⌘E</CMSC></CMI>
        <CMI value="duplicate">Duplicate</CMI>
        <CMS />
        <CMI destructive value="delete">Delete</CMI>
      </CM>
    );
  }
  if (component === "DropdownMenu") {
    return (
      <UiReact.DropdownMenu {...(spec.props as UiReact.DropdownMenuProps)}>
        <UiReact.DropdownMenuTrigger>
          <Button>Menu</Button>
        </UiReact.DropdownMenuTrigger>
        <UiReact.DropdownMenuItem>Action</UiReact.DropdownMenuItem>
      </UiReact.DropdownMenu>
    );
  }
  if (component === "Carousel") {
    const { Carousel: C, CarouselItem: CI } = UiReact as any;
    return (
      <C>
        <CI><div className="card" style={{ padding: "var(--spacing-8)", textAlign: "center" }}>Slide 1</div></CI>
        <CI><div className="card" style={{ padding: "var(--spacing-8)", textAlign: "center" }}>Slide 2</div></CI>
        <CI><div className="card" style={{ padding: "var(--spacing-8)", textAlign: "center" }}>Slide 3</div></CI>
      </C>
    );
  }
  if (component === "ContextMenu") {
    return (
      <UiReact.ContextMenu {...(spec.props as UiReact.ContextMenuProps)} target={<Button>Right click</Button>}>
        <UiReact.ContextMenuItem>Action</UiReact.ContextMenuItem>
      </UiReact.ContextMenu>
    );
  }
  if (component === "Carousel") {
    const { Carousel: C, CarouselItem: CI } = UiReact as any;
    return (
      <C>
        <CI><div className="card" style={{ padding: "var(--spacing-8)", textAlign: "center" }}>Slide 1</div></CI>
        <CI><div className="card" style={{ padding: "var(--spacing-8)", textAlign: "center" }}>Slide 2</div></CI>
        <CI><div className="card" style={{ padding: "var(--spacing-8)", textAlign: "center" }}>Slide 3</div></CI>
      </C>
    );
  }
  if (component === "ContextMenu") {
    const { ContextMenu: CM, ContextMenuItem: CMI, ContextMenuSeparator: CMS, ContextMenuShortcut: CMSC } = UiReact as any;
    return (
      <CM trigger={<div style={{ padding: "var(--spacing-8)", border: "1px dashed var(--border)", borderRadius: "var(--radius)", textAlign: "center", color: "var(--muted-foreground)" }}>Right click here</div>}>
        <CMI value="edit">Edit <CMSC>⌘E</CMSC></CMI>
        <CMI value="duplicate">Duplicate</CMI>
        <CMS />
        <CMI destructive value="delete">Delete</CMI>
      </CM>
    );
  }
  if (component === "DropdownMenu") {
    const { DropdownMenu: DM, DropdownMenuItem: DMI, DropdownMenuLabel: DML, DropdownMenuSeparator: DMS, DropdownMenuShortcut: DMSC } = UiReact as any;
    return (
      <DM trigger={<Button variant="secondary">Open menu</Button>}>
        <DML>Actions</DML>
        <DMI value="edit">Edit <DMSC>⌘E</DMSC></DMI>
        <DMI value="duplicate">Duplicate</DMI>
        <DMS />
        <DMI destructive value="delete">Delete</DMI>
      </DM>
    );
  }
  if (component === "NavigationMenu") {
    return (
      <UiReact.NavigationMenu {...(spec.props as UiReact.NavigationMenuProps)}>
        <UiReact.NavigationMenuItem>
          <UiReact.NavigationMenuLink href="#">Docs</UiReact.NavigationMenuLink>
        </UiReact.NavigationMenuItem>
      </UiReact.NavigationMenu>
    );
  }
  if (component === "Carousel") {
    const { Carousel: C, CarouselItem: CI } = UiReact as any;
    return (
      <C>
        <CI><div className="card" style={{ padding: "var(--spacing-8)", textAlign: "center" }}>Slide 1</div></CI>
        <CI><div className="card" style={{ padding: "var(--spacing-8)", textAlign: "center" }}>Slide 2</div></CI>
        <CI><div className="card" style={{ padding: "var(--spacing-8)", textAlign: "center" }}>Slide 3</div></CI>
      </C>
    );
  }
  if (component === "ContextMenu") {
    const { ContextMenu: CM, ContextMenuItem: CMI, ContextMenuSeparator: CMS, ContextMenuShortcut: CMSC } = UiReact as any;
    return (
      <CM trigger={<div style={{ padding: "var(--spacing-8)", border: "1px dashed var(--border)", borderRadius: "var(--radius)", textAlign: "center", color: "var(--muted-foreground)" }}>Right click here</div>}>
        <CMI value="edit">Edit <CMSC>⌘E</CMSC></CMI>
        <CMI value="duplicate">Duplicate</CMI>
        <CMS />
        <CMI destructive value="delete">Delete</CMI>
      </CM>
    );
  }
  if (component === "DropdownMenu") {
    const { DropdownMenu: DM, DropdownMenuItem: DMI, DropdownMenuLabel: DML, DropdownMenuSeparator: DMS, DropdownMenuShortcut: DMSC } = UiReact as any;
    return (
      <DM trigger={<Button variant="secondary">Open menu</Button>}>
        <DML>Actions</DML>
        <DMI value="edit">Edit <DMSC>⌘E</DMSC></DMI>
        <DMI value="duplicate">Duplicate</DMI>
        <DMS />
        <DMI destructive value="delete">Delete</DMI>
      </DM>
    );
  }
  if (component === "NavigationMenu") {
    const { NavigationMenu: NM, NavigationMenuItem: NMI, NavigationMenuTrigger: NMT, NavigationMenuContent: NMC, NavigationMenuLink: NML } = UiReact as any;
    return (
      <NM style={{ minHeight: "calc(var(--u) * 28)", alignItems: "flex-start" } as any}>
        <ul className="navigation-menu-list">
          <NMI>
            <NMT>Getting started</NMT>
            <NMC>
              <NML href="#">Introduction</NML>
              <NML href="#">Installation</NML>
            </NMC>
          </NMI>
          <NMI>
            <NMT>Components</NMT>
            <NMC>
              <NML href="#">Button</NML>
              <NML href="#">Dialog</NML>
            </NMC>
          </NMI>
          <li className="navigation-menu-item"><NML href="#">Docs</NML></li>
        </ul>
      </NM>
    );
  }
  if (component === "Sidebar") {
    return (
      <UiReact.Sidebar {...(spec.props as UiReact.SidebarProps)}>
        <UiReact.SidebarGroup label="Menu">
          <UiReact.SidebarLink href="#">Dashboard</UiReact.SidebarLink>
        </UiReact.SidebarGroup>
      </UiReact.Sidebar>
    );
  }
  if (component === "Combobox") {
    return (
      <UiReact.Combobox {...(spec.props as UiReact.ComboboxProps)}>
        <UiReact.ComboboxItem value="apple">Apple</UiReact.ComboboxItem>
        <UiReact.ComboboxItem value="banana">Banana</UiReact.ComboboxItem>
      </UiReact.Combobox>
    );
  }
  if (component === "Command") {
    return (
      <UiReact.Command {...(spec.props as UiReact.CommandProps)}>
        <UiReact.CommandGroup heading="Suggestions">
          <UiReact.CommandEntry value="one">Option one</UiReact.CommandEntry>
        </UiReact.CommandGroup>
      </UiReact.Command>
    );
  }
  if (component === "NativeSelect") {
    return (
      <UiReact.NativeSelect {...(spec.props as UiReact.NativeSelectProps)} aria-label="Fruit">
        <option value="apple">Apple</option>
        <option value="banana">Banana</option>
      </UiReact.NativeSelect>
    );
  }
  if (
    component === "Stack" ||
    component === "Center" ||
    component === "Grid" ||
    component === "Cluster" ||
    component === "Container"
  ) {
    const C = (UiReact as unknown as Record<string, unknown>)[target];
    if (!C) return null;
    if (component === "Center") {
      return createElement(
        C as never,
        spec.props,
        <UiReact.Badge key="1">Centered</UiReact.Badge>,
      );
    }
    return createElement(
      C as never,
      spec.props,
      <UiReact.Badge key="1">One</UiReact.Badge>,
      <UiReact.Badge key="2">Two</UiReact.Badge>,
    );
  }
  const C = (UiReact as unknown as Record<string, unknown>)[target];
  if (!C) return null;
  return createElement(C as never, spec.props, spec.children ?? undefined);
}
