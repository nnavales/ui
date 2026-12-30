<script lang="ts">
  import * as UiSvelte from "@nnavales/ui/svelte";

  export interface SpecimenHostProps {
    componentName: string;
    targetComponent: string | null;
    props: Record<string, unknown>;
    children?: string | null;
    html?: string | null;
  }

  let { componentName, targetComponent, props, children = null, html = null }: SpecimenHostProps = $props();
  let overlayOpen = $state(false);
  let modalOpen = $state(false);
  let sheetOpen = $state(false);
  let sliderValue = $state<number | number[]>(35);
  $effect(() => {
    sliderValue = ((props as any).defaultValue as number | number[]) ?? 35;
  });

  const Resolved = $derived(
    targetComponent ? ((UiSvelte as Record<string, unknown>)[targetComponent] as never) : null,
  );
</script>

{#snippet triggerBtn()}
  <UiSvelte.Button>Trigger</UiSvelte.Button>
{/snippet}

{#snippet popoverContent()}
  <span>{componentName} content</span>
{/snippet}

{#snippet textChild()}
  {children}
{/snippet}

{#snippet accOne()}
  Content one
{/snippet}

{#snippet accTwo()}
  Content two
{/snippet}

{#snippet accThree()}
  Content three
{/snippet}

{#snippet tabOne()}
  First panel
{/snippet}

{#snippet tabTwo()}
  Second panel
{/snippet}

{#snippet metricIcon()}
  <span class="metric-card-dot" style="color: var(--accent-green)" aria-hidden="true"></span>
{/snippet}

{#snippet metricRefreshTrigger()}
  <UiSvelte.Button icon aria-label="Refresh">↻</UiSvelte.Button>
{/snippet}

{#snippet metricActions()}
  <UiSvelte.Button icon aria-label="More">⋯</UiSvelte.Button>
  <UiSvelte.Tooltip content="Refresh" trigger={metricRefreshTrigger} />
  <UiSvelte.Button icon aria-label="Open">↗</UiSvelte.Button>
{/snippet}

{#snippet metricSvgIcon()}
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2v20"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
{/snippet}

{#snippet cardImage()}
  <img src="https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80" alt="Product photo" />
{/snippet}
{#snippet cardHeader()}
  <div style="font-size: var(--text-sm); font-weight: var(--font-semibold);">Card title</div>
  <div style="font-size: var(--text-xs); color: var(--muted-foreground);">Short description.</div>
{/snippet}
{#snippet cardFooter()}
  <span style="font-size: var(--text-xs); color: var(--muted-foreground);">Footer</span>
{/snippet}
{#snippet cardAction()}
  <UiSvelte.Button icon aria-label="More">⋯</UiSvelte.Button>
{/snippet}

{#snippet itemIcon()}
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15.5 3H5a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2V8.5L15.5 3Z"/><path d="M15 3v6h6"/></svg>
{/snippet}
{#snippet itemActions()}
  <UiSvelte.Button icon aria-label="More">⋯</UiSvelte.Button>
{/snippet}

{#if targetComponent === null || html}
  <div>
    {@html html ?? ""}
  </div>
{:else if componentName === "Header"}
  <UiSvelte.Header>
    {#snippet start()}
      <UiSvelte.HeaderLogo href="/" aria-label="Home" />
    {/snippet}

    <UiSvelte.HeaderNav aria-label="Primary">
      <UiSvelte.HeaderLink href="#">Products</UiSvelte.HeaderLink>
      <UiSvelte.HeaderLink href="#">Solutions</UiSvelte.HeaderLink>
      <UiSvelte.HeaderLink href="#">Pricing</UiSvelte.HeaderLink>
    </UiSvelte.HeaderNav>
    <UiSvelte.HeaderSeparator />
    <UiSvelte.HeaderNav aria-label="Secondary">
      <UiSvelte.HeaderLink href="#" external>GitHub</UiSvelte.HeaderLink>
      <UiSvelte.HeaderLink href="#" external>Contact</UiSvelte.HeaderLink>
    </UiSvelte.HeaderNav>

    {#snippet end()}
      <UiSvelte.HeaderIconButton aria-label="Open menu">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
      </UiSvelte.HeaderIconButton>
    {/snippet}
  </UiSvelte.Header>
{:else if componentName === "Stack" || componentName === "Center" || componentName === "Grid" || componentName === "Cluster" || componentName === "Container"}
  {@const LayoutComp = Resolved as any}
  <LayoutComp {...props}>
    {#if componentName === "Center"}
      <UiSvelte.Badge>Centered</UiSvelte.Badge>
    {:else}
      <UiSvelte.Badge>One</UiSvelte.Badge><UiSvelte.Badge>Two</UiSvelte.Badge>
    {/if}
  </LayoutComp>
{:else if componentName === "ScrollArea"}
  {@const orientation = (props.orientation as "horizontal" | "vertical" | undefined) ?? "vertical"}
  {@const horizontal = orientation === "horizontal"}
  <UiSvelte.ScrollArea
    orientation={orientation}
    style={horizontal ? "max-width: calc(var(--u) * 72);" : "max-height: calc(var(--u) * 24);"}
  >
    {#if horizontal}
      <div class="cluster" style="flex-wrap: nowrap; width: max-content;">
        <UiSvelte.Badge>One</UiSvelte.Badge><UiSvelte.Badge>Two</UiSvelte.Badge><UiSvelte.Badge>Three</UiSvelte.Badge><UiSvelte.Badge>Four</UiSvelte.Badge><UiSvelte.Badge>Five</UiSvelte.Badge><UiSvelte.Badge>Six</UiSvelte.Badge><UiSvelte.Badge>Seven</UiSvelte.Badge><UiSvelte.Badge>Eight</UiSvelte.Badge>
      </div>
    {:else}
      <div class="stack">
        <p>Line 1</p><p>Line 2</p><p>Line 3</p><p>Line 4</p><p>Line 5</p><p>Line 6</p><p>Line 7</p><p>Line 8</p>
      </div>
    {/if}
  </UiSvelte.ScrollArea>
{:else if componentName === "Button"}
  <UiSvelte.Button {...props}>
    {#if props.icon}
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <circle cx="11" cy="11" r="8" />
        <path d="m21 21-4.35-4.35" />
      </svg>
    {:else if props.between}
      <span>Label</span><span aria-hidden="true">→</span>
    {:else if props.start}
      <span aria-hidden="true">←</span><span>Back</span>
    {:else}
      {children ?? "Save changes"}
    {/if}
  </UiSvelte.Button>
{:else if componentName === "Avatar" && (props as any).__group}
  <UiSvelte.AvatarGroup>
    <UiSvelte.Avatar>A</UiSvelte.Avatar>
    <UiSvelte.Avatar>B</UiSvelte.Avatar>
    <UiSvelte.Avatar>C</UiSvelte.Avatar>
    <UiSvelte.AvatarMore>+2</UiSvelte.AvatarMore>
  </UiSvelte.AvatarGroup>

{:else if componentName === "Attachment"}
  {#snippet attachmentIcon()}
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15.5 3H5a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2V8.5L15.5 3Z"/><path d="M15 3v6h6"/></svg>
  {/snippet}
  {#snippet attachmentActions()}
    <UiSvelte.Button icon aria-label="Remove">✕</UiSvelte.Button>
  {/snippet}
  <UiSvelte.Attachment title={(props as any).title} description={(props as any).description} state={(props as any).state} icon={attachmentIcon} actions={(props as any).__actions ? attachmentActions : undefined} triggerLabel={(props as any).triggerLabel} triggerHref={(props as any).triggerHref} />
{:else if componentName === "DataTable"}
  {#if (props as any).__case === "truncate"}
    <UiSvelte.DataTable style="--width: calc(var(--u) * 100)">
      <UiSvelte.DataTableScroll>
        <table class="table">
          <thead><tr class="table-row"><th class="table-head">Name</th><th class="table-head">Email</th><th class="table-head">Role</th></tr></thead>
          <tbody>
            <tr class="table-row">
              <td class="table-cell">Ada Lovelace</td>
              <td class="table-cell"><span class="data-table-truncate">ada.lovelace.with.a.very.long.email.address@example.com</span></td>
              <td class="table-cell">Administrator with a very long role name that should truncate</td>
            </tr>
            <tr class="table-row"><td class="table-cell">Lin</td><td class="table-cell"><span class="data-table-truncate">lin@example.com</span></td><td class="table-cell">Editor</td></tr>
          </tbody>
        </table>
      </UiSvelte.DataTableScroll>
    </UiSvelte.DataTable>
  {:else if (props as any).__case === "numeric"}
    <UiSvelte.DataTable>
      <UiSvelte.DataTableScroll>
        <table class="table">
          <thead><tr class="table-row"><th class="table-head">Item</th><th class="table-head" data-numeric>Qty</th><th class="table-head" data-numeric>Price</th></tr></thead>
          <tbody><tr class="table-row"><td class="table-cell">Apples</td><td class="table-cell" data-numeric>12</td><td class="table-cell" data-numeric>$9.00</td></tr><tr class="table-row"><td class="table-cell">Oranges</td><td class="table-cell" data-numeric>6</td><td class="table-cell" data-numeric>$4.50</td></tr></tbody>
        </table>
      </UiSvelte.DataTableScroll>
    </UiSvelte.DataTable>
  {:else if (props as any).__case === "actions"}
    <UiSvelte.DataTable>
      <UiSvelte.DataTableScroll>
        <table class="table">
          <thead><tr class="table-row"><th class="table-head">Name</th><th class="table-head">Role</th><th class="table-head" data-options aria-label="Options"></th></tr></thead>
          <tbody><tr class="table-row" data-id="1"><td class="table-cell">Ada</td><td class="table-cell">Admin</td><td class="table-cell" data-options><div class="data-table-actions"><button class="btn btn-icon" type="button" aria-label="Edit" data-action="edit">✎</button><button class="btn btn-icon" type="button" aria-label="Delete" data-action="delete">✕</button></div></td></tr></tbody>
        </table>
      </UiSvelte.DataTableScroll>
    </UiSvelte.DataTable>
  {:else if (props as any).__case === "empty"}
    <UiSvelte.DataTable>
      <UiSvelte.DataTableScroll>
        <table class="table">
          <thead><tr class="table-row"><th class="table-head">Name</th><th class="table-head">Role</th></tr></thead>
          <tbody><tr class="table-row data-table-empty"><td class="table-cell" colspan="2">No results.</td></tr></tbody>
        </table>
      </UiSvelte.DataTableScroll>
    </UiSvelte.DataTable>
  {:else}
    <UiSvelte.DataTable>
      <UiSvelte.DataTableScroll>
        <table class="table">
          <thead>
            <tr class="table-row">
              <th class="table-head" data-check><input class="checkbox" type="checkbox" aria-label="Select all rows" /></th>
              <th class="table-head" data-sort-key="name"><UiSvelte.DataTableSortButton>Name</UiSvelte.DataTableSortButton></th>
              <th class="table-head" data-sort-key="role"><UiSvelte.DataTableSortButton>Role</UiSvelte.DataTableSortButton></th>
            </tr>
          </thead>
          <tbody>
            <tr class="table-row" data-id="1"><td class="table-cell" data-check><input class="checkbox" type="checkbox" aria-label="Select row" /></td><td class="table-cell">Ada</td><td class="table-cell">Admin</td></tr>
            <tr class="table-row" data-id="2"><td class="table-cell" data-check><input class="checkbox" type="checkbox" aria-label="Select row" /></td><td class="table-cell">Lin</td><td class="table-cell">Editor</td></tr>
          </tbody>
        </table>
      </UiSvelte.DataTableScroll>
    </UiSvelte.DataTable>
  {/if}
{:else if componentName === "Table"}
  <UiSvelte.Table>
    <UiSvelte.TableHeader>
      <UiSvelte.TableRow>
        <UiSvelte.TableHead>Name</UiSvelte.TableHead>
        <UiSvelte.TableHead>Status</UiSvelte.TableHead>
        <UiSvelte.TableHead>Role</UiSvelte.TableHead>
      </UiSvelte.TableRow>
    </UiSvelte.TableHeader>
    <UiSvelte.TableBody>
      <UiSvelte.TableRow><UiSvelte.TableCell>Ada</UiSvelte.TableCell><UiSvelte.TableCell>Active</UiSvelte.TableCell><UiSvelte.TableCell>Admin</UiSvelte.TableCell></UiSvelte.TableRow>
      <UiSvelte.TableRow><UiSvelte.TableCell>Lin</UiSvelte.TableCell><UiSvelte.TableCell>Pending</UiSvelte.TableCell><UiSvelte.TableCell>Editor</UiSvelte.TableCell></UiSvelte.TableRow>
    </UiSvelte.TableBody>
    {#if (props as any).__footer}
      <UiSvelte.TableFooter>
        <UiSvelte.TableRow><UiSvelte.TableCell colspan={2}>Total</UiSvelte.TableCell><UiSvelte.TableCell>2</UiSvelte.TableCell></UiSvelte.TableRow>
      </UiSvelte.TableFooter>
    {/if}
  </UiSvelte.Table>
{:else if componentName === "Item"}
  <UiSvelte.Item
    title={(props as any).title}
    description={(props as any).description}
    href={(props as any).href}
    imageSrc={(props as any).imageSrc}
    imageAlt={(props as any).imageAlt}
    icon={(props as any).__icon ? itemIcon : undefined}
    actions={(props as any).__actions ? itemActions : undefined}
  />
{:else if componentName === "Card"}
  <UiSvelte.Card
    cover={Boolean((props as any).cover)}
    interactive={Boolean((props as any).interactive)}
    size={(props as any).size}
    image={(props as any).__image ? cardImage : undefined}
    title={(props as any).title}
    description={(props as any).description}
    action={(props as any).__action ? cardAction : undefined}
    footer={(props as any).__footer ? cardFooter : undefined}
    footerSeparated={Boolean((props as any).footerSeparated)}
    style={(props as any).__portrait ? "width: calc(var(--u) * 48); min-block-size: calc(var(--u) * 72);" : undefined}
  >
    {#if (props as any).__inset || children === "__INSET__"}
      <div class="card-inset">Nested content.</div>
    {:else}
      {children ?? ((props as any).__content ? "Card content." : "")}
    {/if}
  </UiSvelte.Card>

{:else if componentName === "MetricCard" && (props as any).__icon}
  <UiSvelte.MetricCard title="Revenue" value="$12,400" icon={metricSvgIcon} change="12%" trend="up" />
{:else if componentName === "MetricCard" && ((props as any).__full || (((props as any).icon === "$" || (props as any).__dot) && (props as any).actions))}
  <UiSvelte.MetricCard
    title="Revenue"
    value="$12,400"
    icon={metricIcon}
    actions={metricActions}
    change="12%"
    changeLabel="vs last month"
    trend="up"
    footer="Updated just now"
  />

{:else if componentName === "Combobox"}
  <UiSvelte.Combobox {...props}>
    <UiSvelte.ComboboxItem value="next">Next.js</UiSvelte.ComboboxItem>
    <UiSvelte.ComboboxItem value="svelte">SvelteKit</UiSvelte.ComboboxItem>
    <UiSvelte.ComboboxItem value="astro">Astro</UiSvelte.ComboboxItem>
  </UiSvelte.Combobox>
{:else if componentName === "Slider"}
  <div class="stack" style="gap: var(--spacing-2); width: 100%">
    <div class="cluster" style="justify-content: space-between">
      <span class="caption">Value</span>
      <span class="caption">{Array.isArray(sliderValue) ? sliderValue.join(", ") : String(sliderValue)}</span>
    </div>
    <UiSvelte.Slider {...props} value={sliderValue} onValueChange={(d: any) => (sliderValue = Array.isArray(d.values) ? [...d.values] : d.values)} style={props.orientation === "vertical" ? "height: calc(var(--u) * 40)" : undefined} />
  </div>
{:else if componentName === "Switch"}
  <label class="label">
    <UiSvelte.Switch {...props} />
    Airplane mode
  </label>
{:else if componentName === "Radio"}
  <label class="label">
    <UiSvelte.Radio {...props} />
    Option
  </label>
{:else if componentName === "Checkbox"}
  <label class="label">
    <UiSvelte.Checkbox {...props} />
    Accept terms
  </label>
{:else if componentName === "Field"}
  {#if !props.horizontal && !props.error && !props.description}
    <UiSvelte.FieldGroup>
      <UiSvelte.Field title="Name" htmlFor="field-name">
        <input id="field-name" class="input" type="text" placeholder="Jane Doe" />
      </UiSvelte.Field>
      <UiSvelte.Field title="Email" htmlFor="field-email" description="We will never share your email.">
        <input id="field-email" class="input" type="email" placeholder="you@example.com" />
      </UiSvelte.Field>
    </UiSvelte.FieldGroup>
  {:else}
    <UiSvelte.Field {...props} htmlFor={(props as any).htmlFor || (props as any).for || "field-demo"}>
      {#if props.horizontal}
        <input id={(props as any).htmlFor || (props as any).for || "field-demo"} class="checkbox" type="checkbox" />
      {:else}
        <input id={(props as any).htmlFor || (props as any).for || "field-demo"} class="input" type="email" placeholder="you@example.com" aria-invalid={props.error ? "true" : "false"} />
      {/if}
    </UiSvelte.Field>
  {/if}
{:else if componentName === "Label"}
  <div class="stack" style="gap: var(--spacing-2)">
    <UiSvelte.Label {...props} for={(props as any).for || (props.required ? "label-demo-name" : "label-demo-email")}>{children ?? (props.required ? "Name" : "Email")}</UiSvelte.Label>
    <input class="input" id={(props as any).for || (props.required ? "label-demo-name" : "label-demo-email")} type={props.required ? "text" : "email"} placeholder={props.required ? "Your name" : "you@example.com"} required={Boolean(props.required)} />
  </div>
{:else if componentName === "Empty"}
  {#snippet emptyIcon()}
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.35-4.35" />
    </svg>
  {/snippet}
  {#if children}
    <UiSvelte.Empty {...props} icon={props.icon ? emptyIcon : undefined}>
      <UiSvelte.Button>{children}</UiSvelte.Button>
      <UiSvelte.Button variant="secondary">Learn more</UiSvelte.Button>
    </UiSvelte.Empty>
  {:else}
    <UiSvelte.Empty {...props} icon={props.icon ? emptyIcon : undefined} />
  {/if}
{:else if componentName === "Toast"}
  <UiSvelte.Button
    onclick={() =>
      UiSvelte.Toast.show({
        title: "Saved",
        ...(props.type ? { type: props.type as UiSvelte.ToastType } : {}),
      })}
  >
    Show toast
  </UiSvelte.Button>
{:else if componentName === "Resizable"}
  <UiSvelte.ResizableGroup {...props} style={(props as any)?.vertical ? "height:240px;" : undefined}>
    <UiSvelte.ResizablePanel defaultSize={50}><div class="card" style="height:100%;padding:var(--spacing-4);">Panel A</div></UiSvelte.ResizablePanel>
    <UiSvelte.ResizableHandle />
    <UiSvelte.ResizablePanel defaultSize={50}><div class="card" style="height:100%;padding:var(--spacing-4);">Panel B</div></UiSvelte.ResizablePanel>
  </UiSvelte.ResizableGroup>
{:else if componentName === "Modal"}
  <UiSvelte.Button onclick={() => (modalOpen = true)}>Open modal</UiSvelte.Button>
  <UiSvelte.Modal
    label="Modal"
    open={modalOpen}
    onOpenChange={(detail: { open: boolean }) => (modalOpen = detail.open)}
  >
    <div class="card" style="position:fixed;inset:0;z-index:calc(var(--z-floating) + 1);width:min(calc(var(--u) * 96), calc(100vw - var(--spacing-8)));height:max-content;margin:auto;">
      <div class="card-header">
        <h2 class="card-title">Modal title</h2>
        <p class="card-description">Add your content here.</p>
      </div>
      <div class="card-footer">
        <UiSvelte.Button variant="secondary" class="modal-close">Close</UiSvelte.Button>
        <UiSvelte.Button>Continue</UiSvelte.Button>
      </div>
    </div>
  </UiSvelte.Modal>
{:else if componentName === "Dialog"}
  {@const destructive = Boolean((props as any).destructive)}
  {@const centered = Boolean((props as any).centered)}
  <UiSvelte.Button onclick={() => (overlayOpen = true)}>Open dialog</UiSvelte.Button>
  <UiSvelte.Dialog
    open={overlayOpen}
    onOpenChange={(detail: { open: boolean }) => (overlayOpen = detail.open)}
    title={(props as any).title ?? "Dialog"}
    description={(props as any).description}
    {centered}
    {destructive}
  >
    Dialog content goes here.
    {#snippet icon()}
      {#if destructive}
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"></path><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path></svg>
      {:else}
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"></path></svg>
      {/if}
    {/snippet}
    {#snippet footer()}
      <UiSvelte.Button variant="secondary" class="modal-close">Cancel</UiSvelte.Button>
      <UiSvelte.Button variant={destructive ? "destructive" : undefined}>{destructive ? "Delete" : "Continue"}</UiSvelte.Button>
    {/snippet}
  </UiSvelte.Dialog>
{:else if componentName === "Sheet"}
  <UiSvelte.Button onclick={() => (sheetOpen = true)}>Open sheet</UiSvelte.Button>
  <UiSvelte.Sheet
    open={sheetOpen}
    onOpenChange={(detail: { open: boolean }) => (sheetOpen = detail.open)}
    title={(props as any).title ?? "Sheet title"}
    description={(props as any).description}
    side={(props as any).side ?? "right"}
    floating={Boolean((props as any).floating)}
  >
    Sheet content goes here.
    {#snippet footer()}
      <UiSvelte.Button variant="secondary" class="modal-close">Close</UiSvelte.Button>
    {/snippet}
  </UiSvelte.Sheet>
{:else if componentName === "Accordion"}
  {@const rawItems = ((props as any).items ?? [
    { value: "one", trigger: "Section one", open: true },
    { value: "two", trigger: "Section two" },
    { value: "three", trigger: "Section three" },
  ]) as any[]}
  {@const accItems = rawItems.map((it: any) => ({ ...it, content: it.value === "one" ? accOne : it.value === "two" ? accTwo : accThree }))}
  <UiSvelte.Accordion {...props} items={accItems} />
{:else if componentName === "Tooltip"}
  <UiSvelte.Tooltip {...props}>
    {#snippet trigger()}<UiSvelte.Button variant="secondary">Hover me</UiSvelte.Button>{/snippet}
    {#snippet content()}Tooltip content{/snippet}
  </UiSvelte.Tooltip>
{:else if componentName === "Popover"}
  <UiSvelte.Popover {...props}>
    {#snippet trigger()}<UiSvelte.Button variant="secondary">Open popover</UiSvelte.Button>{/snippet}
    {#snippet content()}Popover content{/snippet}
  </UiSvelte.Popover>
{:else if componentName === "HoverCard"}
  <UiSvelte.HoverCard {...props}>
    {#snippet trigger()}<a class="link" href="#">@nahuel</a>{/snippet}
    {#snippet content()}<strong>Nahuel</strong><p class="muted">Building UI components.</p>{/snippet}
  </UiSvelte.HoverCard>
{:else if componentName === "Carousel"}
  <UiSvelte.Carousel>
    <UiSvelte.CarouselItem><div class="card" style="padding:var(--spacing-8);text-align:center;">Slide 1</div></UiSvelte.CarouselItem>
    <UiSvelte.CarouselItem><div class="card" style="padding:var(--spacing-8);text-align:center;">Slide 2</div></UiSvelte.CarouselItem>
    <UiSvelte.CarouselItem><div class="card" style="padding:var(--spacing-8);text-align:center;">Slide 3</div></UiSvelte.CarouselItem>
  </UiSvelte.Carousel>
{:else if componentName === "ContextMenu"}
  <UiSvelte.ContextMenu>
    {#snippet trigger()}<div style="padding:var(--spacing-8);border:1px dashed var(--border);border-radius:var(--radius);text-align:center;color:var(--muted-foreground);">Right click here</div>{/snippet}
    <UiSvelte.ContextMenuItem value="edit">Edit <UiSvelte.ContextMenuShortcut>⌘E</UiSvelte.ContextMenuShortcut></UiSvelte.ContextMenuItem>
    <UiSvelte.ContextMenuItem value="duplicate">Duplicate</UiSvelte.ContextMenuItem>
    <UiSvelte.ContextMenuSeparator />
    <UiSvelte.ContextMenuItem destructive value="delete">Delete</UiSvelte.ContextMenuItem>
  </UiSvelte.ContextMenu>
{:else if componentName === "DropdownMenu"}
  <UiSvelte.DropdownMenu>
    {#snippet trigger()}<UiSvelte.Button variant="secondary">Open menu</UiSvelte.Button>{/snippet}
    <UiSvelte.DropdownMenuLabel>Actions</UiSvelte.DropdownMenuLabel>
    <UiSvelte.DropdownMenuItem value="edit">Edit <UiSvelte.DropdownMenuShortcut>⌘E</UiSvelte.DropdownMenuShortcut></UiSvelte.DropdownMenuItem>
    <UiSvelte.DropdownMenuItem value="duplicate">Duplicate</UiSvelte.DropdownMenuItem>
    <UiSvelte.DropdownMenuSeparator />
    <UiSvelte.DropdownMenuItem destructive value="delete">Delete</UiSvelte.DropdownMenuItem>
  </UiSvelte.DropdownMenu>
{:else if componentName === "NavigationMenu"}
  <UiSvelte.NavigationMenu style="min-height:calc(var(--u) * 28);align-items:flex-start;">
    <ul class="navigation-menu-list">
      <UiSvelte.NavigationMenuItem>
        <UiSvelte.NavigationMenuTrigger>Getting started</UiSvelte.NavigationMenuTrigger>
        <UiSvelte.NavigationMenuContent>
          <UiSvelte.NavigationMenuLink href="#">Introduction</UiSvelte.NavigationMenuLink>
          <UiSvelte.NavigationMenuLink href="#">Installation</UiSvelte.NavigationMenuLink>
        </UiSvelte.NavigationMenuContent>
      </UiSvelte.NavigationMenuItem>
      <UiSvelte.NavigationMenuItem>
        <UiSvelte.NavigationMenuTrigger>Components</UiSvelte.NavigationMenuTrigger>
        <UiSvelte.NavigationMenuContent>
          <UiSvelte.NavigationMenuLink href="#">Button</UiSvelte.NavigationMenuLink>
          <UiSvelte.NavigationMenuLink href="#">Dialog</UiSvelte.NavigationMenuLink>
        </UiSvelte.NavigationMenuContent>
      </UiSvelte.NavigationMenuItem>
      <li class="navigation-menu-item">
        <UiSvelte.NavigationMenuLink href="#">Docs</UiSvelte.NavigationMenuLink>
      </li>
    </ul>
  </UiSvelte.NavigationMenu>
{:else if componentName === "Sidebar"}
  <UiSvelte.Sidebar title="Docs" style="position:static;height:auto;min-height:calc(var(--u) * 40);">
    <div class="sidebar-actions">
      <UiSvelte.SidebarLink href="#"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><path d="M9 22V12h6v10"></path></svg><span>Home</span></UiSvelte.SidebarLink>
      <UiSvelte.SidebarLink href="#"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"></path></svg><span>Docs</span></UiSvelte.SidebarLink>
    </div>
    <UiSvelte.SidebarGroup label="Getting started" defaultExpanded>
      <UiSvelte.SidebarLink href="#" current>Introduction</UiSvelte.SidebarLink>
      <UiSvelte.SidebarLink href="#">Installation</UiSvelte.SidebarLink>
    </UiSvelte.SidebarGroup>
    <UiSvelte.SidebarGroup label="Components">
      <UiSvelte.SidebarLink href="#">Button</UiSvelte.SidebarLink>
      <UiSvelte.SidebarLink href="#">Card</UiSvelte.SidebarLink>
    </UiSvelte.SidebarGroup>
    {#snippet footer()}<span class="muted">v1.0</span>{/snippet}
  </UiSvelte.Sidebar>
{:else if componentName === "Pagination"}
  <UiSvelte.Pagination>
    <UiSvelte.PaginationContent>
      <UiSvelte.PaginationItem><UiSvelte.PaginationPrevious /></UiSvelte.PaginationItem>
      {#if (props as any).__case !== "simple"}
        <UiSvelte.PaginationItem><UiSvelte.PaginationLink href="#">1</UiSvelte.PaginationLink></UiSvelte.PaginationItem>
        <UiSvelte.PaginationItem><UiSvelte.PaginationLink href="#" current>2</UiSvelte.PaginationLink></UiSvelte.PaginationItem>
        <UiSvelte.PaginationItem><UiSvelte.PaginationEllipsis /></UiSvelte.PaginationItem>
        <UiSvelte.PaginationItem><UiSvelte.PaginationLink href="#">9</UiSvelte.PaginationLink></UiSvelte.PaginationItem>
      {/if}
      <UiSvelte.PaginationItem><UiSvelte.PaginationNext /></UiSvelte.PaginationItem>
    </UiSvelte.PaginationContent>
  </UiSvelte.Pagination>
{:else if componentName === "Tabs"}
  {@const rawTabs = ((props as any).items ?? [
    { value: "alpha", label: "Alpha", content: "First panel" },
    { value: "beta", label: "Beta", content: "Second panel" },
  ]) as any[]}
  {@const tabItems = rawTabs.map((it: any) => ({ ...it, content: it.value === "alpha" ? tabOne : tabTwo }))}
  <UiSvelte.Tabs {...props} items={tabItems} />
{:else if componentName === "Popover" || componentName === "Tooltip" || componentName === "HoverCard"}
  {@const Floating = Resolved as any}
  <Floating {...props} trigger={triggerBtn} content={popoverContent} />
{:else if componentName === "Attachment"}
  {#snippet attachmentIcon()}
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15.5 3H5a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2V8.5L15.5 3Z"/><path d="M15 3v6h6"/></svg>
  {/snippet}
  {#snippet attachmentActions()}
    <UiSvelte.Button icon aria-label="Remove">✕</UiSvelte.Button>
  {/snippet}
  <UiSvelte.Attachment title={(props as any).title} description={(props as any).description} state={(props as any).state} icon={attachmentIcon} actions={(props as any).__actions ? attachmentActions : undefined} triggerLabel={(props as any).triggerLabel} triggerHref={(props as any).triggerHref} />
{:else if componentName === "DataTable"}
  {#if (props as any).__case === "truncate"}
    <UiSvelte.DataTable style="--width: calc(var(--u) * 100)">
      <UiSvelte.DataTableScroll>
        <table class="table">
          <thead><tr class="table-row"><th class="table-head">Name</th><th class="table-head">Email</th><th class="table-head">Role</th></tr></thead>
          <tbody>
            <tr class="table-row">
              <td class="table-cell">Ada Lovelace</td>
              <td class="table-cell"><span class="data-table-truncate">ada.lovelace.with.a.very.long.email.address@example.com</span></td>
              <td class="table-cell">Administrator with a very long role name that should truncate</td>
            </tr>
            <tr class="table-row"><td class="table-cell">Lin</td><td class="table-cell"><span class="data-table-truncate">lin@example.com</span></td><td class="table-cell">Editor</td></tr>
          </tbody>
        </table>
      </UiSvelte.DataTableScroll>
    </UiSvelte.DataTable>
  {:else if (props as any).__case === "numeric"}
    <UiSvelte.DataTable>
      <UiSvelte.DataTableScroll>
        <table class="table">
          <thead><tr class="table-row"><th class="table-head">Item</th><th class="table-head" data-numeric>Qty</th><th class="table-head" data-numeric>Price</th></tr></thead>
          <tbody><tr class="table-row"><td class="table-cell">Apples</td><td class="table-cell" data-numeric>12</td><td class="table-cell" data-numeric>$9.00</td></tr><tr class="table-row"><td class="table-cell">Oranges</td><td class="table-cell" data-numeric>6</td><td class="table-cell" data-numeric>$4.50</td></tr></tbody>
        </table>
      </UiSvelte.DataTableScroll>
    </UiSvelte.DataTable>
  {:else if (props as any).__case === "actions"}
    <UiSvelte.DataTable>
      <UiSvelte.DataTableScroll>
        <table class="table">
          <thead><tr class="table-row"><th class="table-head">Name</th><th class="table-head">Role</th><th class="table-head" data-options aria-label="Options"></th></tr></thead>
          <tbody><tr class="table-row" data-id="1"><td class="table-cell">Ada</td><td class="table-cell">Admin</td><td class="table-cell" data-options><div class="data-table-actions"><button class="btn btn-icon" type="button" aria-label="Edit" data-action="edit">✎</button><button class="btn btn-icon" type="button" aria-label="Delete" data-action="delete">✕</button></div></td></tr></tbody>
        </table>
      </UiSvelte.DataTableScroll>
    </UiSvelte.DataTable>
  {:else if (props as any).__case === "empty"}
    <UiSvelte.DataTable>
      <UiSvelte.DataTableScroll>
        <table class="table">
          <thead><tr class="table-row"><th class="table-head">Name</th><th class="table-head">Role</th></tr></thead>
          <tbody><tr class="table-row data-table-empty"><td class="table-cell" colspan="2">No results.</td></tr></tbody>
        </table>
      </UiSvelte.DataTableScroll>
    </UiSvelte.DataTable>
  {:else}
    <UiSvelte.DataTable>
      <UiSvelte.DataTableScroll>
        <table class="table">
          <thead>
            <tr class="table-row">
              <th class="table-head" data-check><input class="checkbox" type="checkbox" aria-label="Select all rows" /></th>
              <th class="table-head" data-sort-key="name"><UiSvelte.DataTableSortButton>Name</UiSvelte.DataTableSortButton></th>
              <th class="table-head" data-sort-key="role"><UiSvelte.DataTableSortButton>Role</UiSvelte.DataTableSortButton></th>
            </tr>
          </thead>
          <tbody>
            <tr class="table-row" data-id="1"><td class="table-cell" data-check><input class="checkbox" type="checkbox" aria-label="Select row" /></td><td class="table-cell">Ada</td><td class="table-cell">Admin</td></tr>
            <tr class="table-row" data-id="2"><td class="table-cell" data-check><input class="checkbox" type="checkbox" aria-label="Select row" /></td><td class="table-cell">Lin</td><td class="table-cell">Editor</td></tr>
          </tbody>
        </table>
      </UiSvelte.DataTableScroll>
    </UiSvelte.DataTable>
  {/if}
{:else if componentName === "Table"}
  <UiSvelte.Table {...props}>
    <UiSvelte.TableHeader>
      <UiSvelte.TableRow>
        <UiSvelte.TableHead>Name</UiSvelte.TableHead>
        <UiSvelte.TableHead>Role</UiSvelte.TableHead>
      </UiSvelte.TableRow>
    </UiSvelte.TableHeader>
    <UiSvelte.TableBody>
      <UiSvelte.TableRow>
        <UiSvelte.TableCell>Ada</UiSvelte.TableCell>
        <UiSvelte.TableCell>Engineer</UiSvelte.TableCell>
      </UiSvelte.TableRow>
    </UiSvelte.TableBody>
  </UiSvelte.Table>
{:else if componentName === "Attachment"}
  {#snippet attachmentIcon()}
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15.5 3H5a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2V8.5L15.5 3Z"/><path d="M15 3v6h6"/></svg>
  {/snippet}
  {#snippet attachmentActions()}
    <UiSvelte.Button icon aria-label="Remove">✕</UiSvelte.Button>
  {/snippet}
  <UiSvelte.Attachment title={(props as any).title} description={(props as any).description} state={(props as any).state} icon={attachmentIcon} actions={(props as any).__actions ? attachmentActions : undefined} triggerLabel={(props as any).triggerLabel} triggerHref={(props as any).triggerHref} />
{:else if componentName === "DataTable"}
  <UiSvelte.DataTable {...props}>
    <UiSvelte.DataTableScroll>
      <UiSvelte.Table>
        <UiSvelte.TableHeader>
          <UiSvelte.TableRow>
            <UiSvelte.TableHead data-sort-key="name">
              <UiSvelte.DataTableSortButton>Name</UiSvelte.DataTableSortButton>
            </UiSvelte.TableHead>
            <UiSvelte.TableHead>Role</UiSvelte.TableHead>
          </UiSvelte.TableRow>
        </UiSvelte.TableHeader>
        <UiSvelte.TableBody>
          <UiSvelte.TableRow data-id="1">
            <UiSvelte.TableCell>Ada</UiSvelte.TableCell>
            <UiSvelte.TableCell>Engineer</UiSvelte.TableCell>
          </UiSvelte.TableRow>
        </UiSvelte.TableBody>
      </UiSvelte.Table>
    </UiSvelte.DataTableScroll>
  </UiSvelte.DataTable>
{:else if componentName === "Carousel"}
  <UiSvelte.Carousel {...props}>
    <UiSvelte.CarouselItem>Slide 1</UiSvelte.CarouselItem>
    <UiSvelte.CarouselItem>Slide 2</UiSvelte.CarouselItem>
  </UiSvelte.Carousel>
{:else if componentName === "Tooltip"}
  <UiSvelte.Tooltip {...props}>
    {#snippet trigger()}<UiSvelte.Button variant="secondary">Hover me</UiSvelte.Button>{/snippet}
    {#snippet content()}Tooltip content{/snippet}
  </UiSvelte.Tooltip>
{:else if componentName === "Popover"}
  <UiSvelte.Popover {...props}>
    {#snippet trigger()}<UiSvelte.Button variant="secondary">Open popover</UiSvelte.Button>{/snippet}
    {#snippet content()}Popover content{/snippet}
  </UiSvelte.Popover>
{:else if componentName === "HoverCard"}
  <UiSvelte.HoverCard {...props}>
    {#snippet trigger()}<a class="link" href="#">@nahuel</a>{/snippet}
    {#snippet content()}<strong>Nahuel</strong><p class="muted">Building UI components.</p>{/snippet}
  </UiSvelte.HoverCard>
{:else if componentName === "Carousel"}
  <UiSvelte.Carousel>
    <UiSvelte.CarouselItem><div class="card" style="padding:var(--spacing-8);text-align:center;">Slide 1</div></UiSvelte.CarouselItem>
    <UiSvelte.CarouselItem><div class="card" style="padding:var(--spacing-8);text-align:center;">Slide 2</div></UiSvelte.CarouselItem>
    <UiSvelte.CarouselItem><div class="card" style="padding:var(--spacing-8);text-align:center;">Slide 3</div></UiSvelte.CarouselItem>
  </UiSvelte.Carousel>
{:else if componentName === "ContextMenu"}
  <UiSvelte.ContextMenu>
    {#snippet trigger()}<div style="padding:var(--spacing-8);border:1px dashed var(--border);border-radius:var(--radius);text-align:center;color:var(--muted-foreground);">Right click here</div>{/snippet}
    <UiSvelte.ContextMenuItem value="edit">Edit <UiSvelte.ContextMenuShortcut>⌘E</UiSvelte.ContextMenuShortcut></UiSvelte.ContextMenuItem>
    <UiSvelte.ContextMenuItem value="duplicate">Duplicate</UiSvelte.ContextMenuItem>
    <UiSvelte.ContextMenuSeparator />
    <UiSvelte.ContextMenuItem destructive value="delete">Delete</UiSvelte.ContextMenuItem>
  </UiSvelte.ContextMenu>
{:else if componentName === "DropdownMenu"}
  <UiSvelte.DropdownMenu>
    {#snippet trigger()}<UiSvelte.Button variant="secondary">Open menu</UiSvelte.Button>{/snippet}
    <UiSvelte.DropdownMenuLabel>Actions</UiSvelte.DropdownMenuLabel>
    <UiSvelte.DropdownMenuItem value="edit">Edit <UiSvelte.DropdownMenuShortcut>⌘E</UiSvelte.DropdownMenuShortcut></UiSvelte.DropdownMenuItem>
    <UiSvelte.DropdownMenuItem value="duplicate">Duplicate</UiSvelte.DropdownMenuItem>
    <UiSvelte.DropdownMenuSeparator />
    <UiSvelte.DropdownMenuItem destructive value="delete">Delete</UiSvelte.DropdownMenuItem>
  </UiSvelte.DropdownMenu>
{:else if componentName === "NavigationMenu"}
  <UiSvelte.NavigationMenu style="min-height:calc(var(--u) * 28);align-items:flex-start;">
    <ul class="navigation-menu-list">
      <UiSvelte.NavigationMenuItem>
        <UiSvelte.NavigationMenuTrigger>Getting started</UiSvelte.NavigationMenuTrigger>
        <UiSvelte.NavigationMenuContent>
          <UiSvelte.NavigationMenuLink href="#">Introduction</UiSvelte.NavigationMenuLink>
          <UiSvelte.NavigationMenuLink href="#">Installation</UiSvelte.NavigationMenuLink>
        </UiSvelte.NavigationMenuContent>
      </UiSvelte.NavigationMenuItem>
      <UiSvelte.NavigationMenuItem>
        <UiSvelte.NavigationMenuTrigger>Components</UiSvelte.NavigationMenuTrigger>
        <UiSvelte.NavigationMenuContent>
          <UiSvelte.NavigationMenuLink href="#">Button</UiSvelte.NavigationMenuLink>
          <UiSvelte.NavigationMenuLink href="#">Dialog</UiSvelte.NavigationMenuLink>
        </UiSvelte.NavigationMenuContent>
      </UiSvelte.NavigationMenuItem>
      <li class="navigation-menu-item">
        <UiSvelte.NavigationMenuLink href="#">Docs</UiSvelte.NavigationMenuLink>
      </li>
    </ul>
  </UiSvelte.NavigationMenu>
{:else if componentName === "Sidebar"}
  <UiSvelte.Sidebar title="Docs" style="position:static;height:auto;min-height:calc(var(--u) * 40);">
    <div class="sidebar-actions">
      <UiSvelte.SidebarLink href="#"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><path d="M9 22V12h6v10"></path></svg><span>Home</span></UiSvelte.SidebarLink>
      <UiSvelte.SidebarLink href="#"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"></path></svg><span>Docs</span></UiSvelte.SidebarLink>
    </div>
    <UiSvelte.SidebarGroup label="Getting started" defaultExpanded>
      <UiSvelte.SidebarLink href="#" current>Introduction</UiSvelte.SidebarLink>
      <UiSvelte.SidebarLink href="#">Installation</UiSvelte.SidebarLink>
    </UiSvelte.SidebarGroup>
    <UiSvelte.SidebarGroup label="Components">
      <UiSvelte.SidebarLink href="#">Button</UiSvelte.SidebarLink>
      <UiSvelte.SidebarLink href="#">Card</UiSvelte.SidebarLink>
    </UiSvelte.SidebarGroup>
    {#snippet footer()}<span class="muted">v1.0</span>{/snippet}
  </UiSvelte.Sidebar>
{:else if componentName === "Pagination"}
  <UiSvelte.Pagination {...props}>
    <UiSvelte.PaginationContent>
      <UiSvelte.PaginationItem>
        <UiSvelte.PaginationLink href="#">1</UiSvelte.PaginationLink>
      </UiSvelte.PaginationItem>
      <UiSvelte.PaginationItem>
        <UiSvelte.PaginationLink href="#" active>2</UiSvelte.PaginationLink>
      </UiSvelte.PaginationItem>
    </UiSvelte.PaginationContent>
  </UiSvelte.Pagination>
{:else if componentName === "Carousel"}
  <UiSvelte.Carousel>
    <UiSvelte.CarouselItem><div class="card" style="padding:var(--spacing-8);text-align:center;">Slide 1</div></UiSvelte.CarouselItem>
    <UiSvelte.CarouselItem><div class="card" style="padding:var(--spacing-8);text-align:center;">Slide 2</div></UiSvelte.CarouselItem>
    <UiSvelte.CarouselItem><div class="card" style="padding:var(--spacing-8);text-align:center;">Slide 3</div></UiSvelte.CarouselItem>
  </UiSvelte.Carousel>
{:else if componentName === "ContextMenu"}
  <UiSvelte.ContextMenu>
    {#snippet trigger()}<div style="padding:var(--spacing-8);border:1px dashed var(--border);border-radius:var(--radius);text-align:center;color:var(--muted-foreground);">Right click here</div>{/snippet}
    <UiSvelte.ContextMenuItem value="edit">Edit <UiSvelte.ContextMenuShortcut>⌘E</UiSvelte.ContextMenuShortcut></UiSvelte.ContextMenuItem>
    <UiSvelte.ContextMenuItem value="duplicate">Duplicate</UiSvelte.ContextMenuItem>
    <UiSvelte.ContextMenuSeparator />
    <UiSvelte.ContextMenuItem destructive value="delete">Delete</UiSvelte.ContextMenuItem>
  </UiSvelte.ContextMenu>
{:else if componentName === "DropdownMenu"}
  <UiSvelte.DropdownMenu {...props}>
    <UiSvelte.DropdownMenuTrigger>
      <UiSvelte.Button>Menu</UiSvelte.Button>
    </UiSvelte.DropdownMenuTrigger>
    <UiSvelte.DropdownMenuItem>Action</UiSvelte.DropdownMenuItem>
  </UiSvelte.DropdownMenu>
{:else if componentName === "Carousel"}
  <UiSvelte.Carousel>
    <UiSvelte.CarouselItem><div class="card" style="padding:var(--spacing-8);text-align:center;">Slide 1</div></UiSvelte.CarouselItem>
    <UiSvelte.CarouselItem><div class="card" style="padding:var(--spacing-8);text-align:center;">Slide 2</div></UiSvelte.CarouselItem>
    <UiSvelte.CarouselItem><div class="card" style="padding:var(--spacing-8);text-align:center;">Slide 3</div></UiSvelte.CarouselItem>
  </UiSvelte.Carousel>
{:else if componentName === "ContextMenu"}
  <UiSvelte.ContextMenu {...props}>
    {#snippet target()}
      <UiSvelte.Button>Right click</UiSvelte.Button>
    {/snippet}
    <UiSvelte.ContextMenuItem>Action</UiSvelte.ContextMenuItem>
  </UiSvelte.ContextMenu>
{:else if componentName === "Tooltip"}
  <UiSvelte.Tooltip {...props}>
    {#snippet trigger()}<UiSvelte.Button variant="secondary">Hover me</UiSvelte.Button>{/snippet}
    {#snippet content()}Tooltip content{/snippet}
  </UiSvelte.Tooltip>
{:else if componentName === "Popover"}
  <UiSvelte.Popover {...props}>
    {#snippet trigger()}<UiSvelte.Button variant="secondary">Open popover</UiSvelte.Button>{/snippet}
    {#snippet content()}Popover content{/snippet}
  </UiSvelte.Popover>
{:else if componentName === "HoverCard"}
  <UiSvelte.HoverCard {...props}>
    {#snippet trigger()}<a class="link" href="#">@nahuel</a>{/snippet}
    {#snippet content()}<strong>Nahuel</strong><p class="muted">Building UI components.</p>{/snippet}
  </UiSvelte.HoverCard>
{:else if componentName === "Carousel"}
  <UiSvelte.Carousel>
    <UiSvelte.CarouselItem><div class="card" style="padding:var(--spacing-8);text-align:center;">Slide 1</div></UiSvelte.CarouselItem>
    <UiSvelte.CarouselItem><div class="card" style="padding:var(--spacing-8);text-align:center;">Slide 2</div></UiSvelte.CarouselItem>
    <UiSvelte.CarouselItem><div class="card" style="padding:var(--spacing-8);text-align:center;">Slide 3</div></UiSvelte.CarouselItem>
  </UiSvelte.Carousel>
{:else if componentName === "ContextMenu"}
  <UiSvelte.ContextMenu>
    {#snippet trigger()}<div style="padding:var(--spacing-8);border:1px dashed var(--border);border-radius:var(--radius);text-align:center;color:var(--muted-foreground);">Right click here</div>{/snippet}
    <UiSvelte.ContextMenuItem value="edit">Edit <UiSvelte.ContextMenuShortcut>⌘E</UiSvelte.ContextMenuShortcut></UiSvelte.ContextMenuItem>
    <UiSvelte.ContextMenuItem value="duplicate">Duplicate</UiSvelte.ContextMenuItem>
    <UiSvelte.ContextMenuSeparator />
    <UiSvelte.ContextMenuItem destructive value="delete">Delete</UiSvelte.ContextMenuItem>
  </UiSvelte.ContextMenu>
{:else if componentName === "DropdownMenu"}
  <UiSvelte.DropdownMenu>
    {#snippet trigger()}<UiSvelte.Button variant="secondary">Open menu</UiSvelte.Button>{/snippet}
    <UiSvelte.DropdownMenuLabel>Actions</UiSvelte.DropdownMenuLabel>
    <UiSvelte.DropdownMenuItem value="edit">Edit <UiSvelte.DropdownMenuShortcut>⌘E</UiSvelte.DropdownMenuShortcut></UiSvelte.DropdownMenuItem>
    <UiSvelte.DropdownMenuItem value="duplicate">Duplicate</UiSvelte.DropdownMenuItem>
    <UiSvelte.DropdownMenuSeparator />
    <UiSvelte.DropdownMenuItem destructive value="delete">Delete</UiSvelte.DropdownMenuItem>
  </UiSvelte.DropdownMenu>
{:else if componentName === "NavigationMenu"}
  <UiSvelte.NavigationMenu {...props}>
    <UiSvelte.NavigationMenuItem>
      <UiSvelte.NavigationMenuLink href="#">Docs</UiSvelte.NavigationMenuLink>
    </UiSvelte.NavigationMenuItem>
  </UiSvelte.NavigationMenu>
{:else if componentName === "Tooltip"}
  <UiSvelte.Tooltip {...props}>
    {#snippet trigger()}<UiSvelte.Button variant="secondary">Hover me</UiSvelte.Button>{/snippet}
    {#snippet content()}Tooltip content{/snippet}
  </UiSvelte.Tooltip>
{:else if componentName === "Popover"}
  <UiSvelte.Popover {...props}>
    {#snippet trigger()}<UiSvelte.Button variant="secondary">Open popover</UiSvelte.Button>{/snippet}
    {#snippet content()}Popover content{/snippet}
  </UiSvelte.Popover>
{:else if componentName === "HoverCard"}
  <UiSvelte.HoverCard {...props}>
    {#snippet trigger()}<a class="link" href="#">@nahuel</a>{/snippet}
    {#snippet content()}<strong>Nahuel</strong><p class="muted">Building UI components.</p>{/snippet}
  </UiSvelte.HoverCard>
{:else if componentName === "Carousel"}
  <UiSvelte.Carousel>
    <UiSvelte.CarouselItem><div class="card" style="padding:var(--spacing-8);text-align:center;">Slide 1</div></UiSvelte.CarouselItem>
    <UiSvelte.CarouselItem><div class="card" style="padding:var(--spacing-8);text-align:center;">Slide 2</div></UiSvelte.CarouselItem>
    <UiSvelte.CarouselItem><div class="card" style="padding:var(--spacing-8);text-align:center;">Slide 3</div></UiSvelte.CarouselItem>
  </UiSvelte.Carousel>
{:else if componentName === "ContextMenu"}
  <UiSvelte.ContextMenu>
    {#snippet trigger()}<div style="padding:var(--spacing-8);border:1px dashed var(--border);border-radius:var(--radius);text-align:center;color:var(--muted-foreground);">Right click here</div>{/snippet}
    <UiSvelte.ContextMenuItem value="edit">Edit <UiSvelte.ContextMenuShortcut>⌘E</UiSvelte.ContextMenuShortcut></UiSvelte.ContextMenuItem>
    <UiSvelte.ContextMenuItem value="duplicate">Duplicate</UiSvelte.ContextMenuItem>
    <UiSvelte.ContextMenuSeparator />
    <UiSvelte.ContextMenuItem destructive value="delete">Delete</UiSvelte.ContextMenuItem>
  </UiSvelte.ContextMenu>
{:else if componentName === "DropdownMenu"}
  <UiSvelte.DropdownMenu>
    {#snippet trigger()}<UiSvelte.Button variant="secondary">Open menu</UiSvelte.Button>{/snippet}
    <UiSvelte.DropdownMenuLabel>Actions</UiSvelte.DropdownMenuLabel>
    <UiSvelte.DropdownMenuItem value="edit">Edit <UiSvelte.DropdownMenuShortcut>⌘E</UiSvelte.DropdownMenuShortcut></UiSvelte.DropdownMenuItem>
    <UiSvelte.DropdownMenuItem value="duplicate">Duplicate</UiSvelte.DropdownMenuItem>
    <UiSvelte.DropdownMenuSeparator />
    <UiSvelte.DropdownMenuItem destructive value="delete">Delete</UiSvelte.DropdownMenuItem>
  </UiSvelte.DropdownMenu>
{:else if componentName === "NavigationMenu"}
  <UiSvelte.NavigationMenu style="min-height:calc(var(--u) * 28);align-items:flex-start;">
    <ul class="navigation-menu-list">
      <UiSvelte.NavigationMenuItem>
        <UiSvelte.NavigationMenuTrigger>Getting started</UiSvelte.NavigationMenuTrigger>
        <UiSvelte.NavigationMenuContent>
          <UiSvelte.NavigationMenuLink href="#">Introduction</UiSvelte.NavigationMenuLink>
          <UiSvelte.NavigationMenuLink href="#">Installation</UiSvelte.NavigationMenuLink>
        </UiSvelte.NavigationMenuContent>
      </UiSvelte.NavigationMenuItem>
      <UiSvelte.NavigationMenuItem>
        <UiSvelte.NavigationMenuTrigger>Components</UiSvelte.NavigationMenuTrigger>
        <UiSvelte.NavigationMenuContent>
          <UiSvelte.NavigationMenuLink href="#">Button</UiSvelte.NavigationMenuLink>
          <UiSvelte.NavigationMenuLink href="#">Dialog</UiSvelte.NavigationMenuLink>
        </UiSvelte.NavigationMenuContent>
      </UiSvelte.NavigationMenuItem>
      <li class="navigation-menu-item">
        <UiSvelte.NavigationMenuLink href="#">Docs</UiSvelte.NavigationMenuLink>
      </li>
    </ul>
  </UiSvelte.NavigationMenu>
{:else if componentName === "Sidebar"}
  <UiSvelte.Sidebar {...props}>
    <UiSvelte.SidebarGroup label="Menu">
      <UiSvelte.SidebarLink href="#">Dashboard</UiSvelte.SidebarLink>
    </UiSvelte.SidebarGroup>
  </UiSvelte.Sidebar>
{:else if componentName === "Combobox"}
  <UiSvelte.Combobox {...props}>
    <UiSvelte.ComboboxItem value="apple">Apple</UiSvelte.ComboboxItem>
    <UiSvelte.ComboboxItem value="banana">Banana</UiSvelte.ComboboxItem>
  </UiSvelte.Combobox>
{:else if componentName === "Command"}
  <UiSvelte.Command {...props}>
    <UiSvelte.CommandGroup heading="Suggestions">
      <UiSvelte.CommandEntry value="one">Option one</UiSvelte.CommandEntry>
    </UiSvelte.CommandGroup>
  </UiSvelte.Command>
{:else if componentName === "NativeSelect"}
  <UiSvelte.NativeSelect {...props} aria-label="Fruit">
    <option value="apple">Apple</option>
    <option value="banana">Banana</option>
  </UiSvelte.NativeSelect>
{:else if Resolved}
  {@const Comp = Resolved as any}
  {#if children}
    <Comp {...props} children={textChild} />
  {:else}
    <Comp {...props} />
  {/if}
{/if}
