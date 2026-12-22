export default {
  slug: "sheet",
  when: [
    `Use Sheet for a side panel with filters, details, or a short form.`,
    `Use it when content should stay in context while the main view remains visible.`,
  ],
  avoid: [
    `Do not use Sheet for a blocking confirmation. Use Dialog instead.`,
    `Do not place multi-level navigation inside a Sheet.`,
  ],
  minimal: {
    vanilla: `<button class="btn modal-open" type="button" data-modal-target="filters-sheet">Filters</button>
<aside class="sheet sheet-right modal" id="filters-sheet" role="dialog" aria-modal="true" aria-labelledby="filters-title">
  <div class="sheet-header">
    <h2 class="sheet-title" id="filters-title">Filters</h2>
    <p class="sheet-description">Refine the results.</p>
  </div>
  <div class="sheet-content"><p>Sheet content.</p></div>
  <div class="sheet-footer">
    <button class="btn modal-close" type="button">Cancel</button>
    <button class="btn btn-action modal-close" type="button">Apply</button>
  </div>
</aside>
<script type="module">
  import { Modal } from "@nnavales/ui";
  Modal.init(document);
</script>`,
    react: `import { useState } from "react";
import { Button, Sheet } from "@nnavales/ui/react";

export function FiltersSheet() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Filters</Button>
      <Sheet
        open={open}
        onOpenChange={(detail) => setOpen(detail.open)}
        title="Filters"
        description="Refine the results."
        footer={<Button variant="action" onClick={() => setOpen(false)}>Apply</Button>}
      >
        <p>Sheet content.</p>
      </Sheet>
    </>
  );
}`,
    svelte: `<script>
  import { Button, Sheet } from "@nnavales/ui/svelte";
  let open = $state(false);
</script>

<Button onclick={() => (open = true)}>Filters</Button>
<Sheet
  {open}
  onOpenChange={(detail) => (open = detail.open)}
  title="Filters"
  description="Refine the results."
>
  <p>Sheet content.</p>
  {#snippet footer()}
    <Button variant="action" onclick={() => (open = false)}>Apply</Button>
  {/snippet}
</Sheet>`,
  },
  examples: {
    vanilla: [
      [`Left sheet`, `<button class="btn modal-open" type="button" data-modal-target="nav-sheet">Open</button>
<aside class="sheet sheet-left modal" id="nav-sheet" role="dialog" aria-modal="true" aria-labelledby="nav-title">
  <div class="sheet-header">
    <h2 class="sheet-title" id="nav-title">Workspace</h2>
  </div>
  <div class="sheet-content"><p>Panel content.</p></div>
</aside>
<script type="module">
  import { Modal } from "@nnavales/ui";
  Modal.init(document);
</script>`],
      [`Floating sheet`, `<button class="btn modal-open" type="button" data-modal-target="detail-sheet">Open</button>
<aside class="sheet sheet-right sheet-floating modal" id="detail-sheet" role="dialog" aria-modal="true" aria-labelledby="detail-title">
  <div class="sheet-header">
    <h2 class="sheet-title" id="detail-title">Details</h2>
  </div>
  <div class="sheet-content"><p>Floating panel content.</p></div>
</aside>
<script type="module">
  import { Modal } from "@nnavales/ui";
  Modal.init(document);
</script>`],
    ],
    react: [
      [`Left sheet`, `import { useState } from "react";
import { Button, Sheet } from "@nnavales/ui/react";

export function NavSheet() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open</Button>
      <Sheet side="left" open={open} onOpenChange={(detail) => setOpen(detail.open)} title="Workspace">
        <p>Panel content.</p>
      </Sheet>
    </>
  );
}`],
      [`Floating sheet`, `import { useState } from "react";
import { Button, Sheet } from "@nnavales/ui/react";

export function DetailSheet() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open</Button>
      <Sheet floating open={open} onOpenChange={(detail) => setOpen(detail.open)} title="Details">
        <p>Floating panel content.</p>
      </Sheet>
    </>
  );
}`],
    ],
    svelte: [
      [`Left sheet`, `<script>
  import { Button, Sheet } from "@nnavales/ui/svelte";
  let open = $state(false);
</script>

<Button onclick={() => (open = true)}>Open</Button>
<Sheet side="left" {open} onOpenChange={(detail) => (open = detail.open)} title="Workspace">
  <p>Panel content.</p>
</Sheet>`],
      [`Floating sheet`, `<script>
  import { Button, Sheet } from "@nnavales/ui/svelte";
  let open = $state(false);
</script>

<Button onclick={() => (open = true)}>Open</Button>
<Sheet floating {open} onOpenChange={(detail) => (open = detail.open)} title="Details">
  <p>Floating panel content.</p>
</Sheet>`],
    ],
  },
};
