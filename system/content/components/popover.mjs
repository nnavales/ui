export default {
  slug: "popover",
  when: [
    `Use Popover to show interactive content anchored to a trigger on click.`,
    `Use it for filters, quick forms, and contextual settings.`,
  ],
  avoid: [
    `Do not use Popover for a short hint on hover. Use Tooltip instead.`,
    `Do not place primary page actions only inside a Popover.`,
  ],
  minimal: {
    vanilla: `<div class="popover">
  <button class="btn" type="button">Options</button>
  <div class="popover-content">
    <p>Popover content.</p>
  </div>
</div>
<script type="module">
  import { Popover } from "@nnavales/ui";
  Popover.init(document);
</script>`,
    react: `import { Button, Popover } from "@nnavales/ui/react";

<Popover
  trigger={<Button>Options</Button>}
  content={<p>Popover content.</p>}
/>`,
    svelte: `<script>
  import { Button, Popover } from "@nnavales/ui/svelte";
</script>

<Popover content="Popover content.">
  {#snippet trigger()}<Button>Options</Button>{/snippet}
</Popover>`,
  },
  examples: {
    vanilla: [
      [`Filter form`, `<div class="popover" data-side="bottom" data-align="end">
  <button class="btn" type="button">Filters</button>
  <div class="popover-content">
    <div class="stack">
      <label class="label" for="filter-status">Status</label>
      <select class="native-select" id="filter-status">
        <option>Active</option>
        <option>Archived</option>
      </select>
      <button class="btn btn-action btn-sm" type="button">Apply</button>
    </div>
  </div>
</div>
<script type="module">
  import { Popover } from "@nnavales/ui";
  Popover.init(document);
</script>`],
      [`Controlled open`, `<div class="popover" id="settings-popover" data-side="left">
  <button class="btn" id="open-popover" type="button">Settings</button>
  <div class="popover-content">
    <p>Quick settings.</p>
    <button class="btn btn-sm" id="close-popover" type="button">Done</button>
  </div>
</div>
<script type="module">
  import { Popover } from "@nnavales/ui";
  Popover.init(document);
  const host = document.getElementById("settings-popover");
  const controller = Popover.of(host);
  document.getElementById("open-popover").addEventListener("click", () => controller?.open());
  document.getElementById("close-popover").addEventListener("click", () => controller?.close());
</script>`],
    ],
    react: [
      [`Filter form`, `import { Button, Popover } from "@nnavales/ui/react";

<Popover
  side="bottom"
  align="end"
  trigger={<Button>Filters</Button>}
  content={
    <div className="stack">
      <label className="label" htmlFor="filter-status">Status</label>
      <select className="native-select" id="filter-status">
        <option>Active</option>
        <option>Archived</option>
      </select>
      <Button size="sm" variant="action">Apply</Button>
    </div>
  }
/>`],
      [`Controlled open`, `import { useState } from "react";
import { Button, Popover } from "@nnavales/ui/react";

export function SettingsPopover() {
  const [open, setOpen] = useState(false);
  return (
    <Popover
      open={open}
      side="left"
      onOpenChange={(detail) => setOpen(detail.open)}
      trigger={<Button onClick={() => setOpen(true)}>Settings</Button>}
      content={<Button size="sm" onClick={() => setOpen(false)}>Done</Button>}
    />
  );
}`],
    ],
    svelte: [
      [`Filter form`, `<script>
  import { Button, Popover } from "@nnavales/ui/svelte";
</script>

{#snippet filters()}
  <div class="stack">
    <label class="label" for="filter-status">Status</label>
    <select class="native-select" id="filter-status">
      <option>Active</option>
      <option>Archived</option>
    </select>
    <Button size="sm" variant="action">Apply</Button>
  </div>
{/snippet}

<Popover side="bottom" align="end" content={filters}>
  {#snippet trigger()}<Button>Filters</Button>{/snippet}
</Popover>`],
      [`Controlled open`, `<script>
  import { Button, Popover } from "@nnavales/ui/svelte";
  let open = $state(false);
</script>

<Popover side="left" {open} onOpenChange={(detail) => (open = detail.open)} content="Quick settings.">
  {#snippet trigger()}<Button onclick={() => (open = true)}>Settings</Button>{/snippet}
</Popover>`],
    ],
  },
};
