export default {
  slug: "tabs",
  when: [
    `Use Tabs to switch between related panels in the same view.`,
    `Keep tab labels short and give the list an accessible label.`,
  ],
  avoid: [
    `Do not use Tabs for sequential steps. Use a form or a stepper instead.`,
    `Do not hide critical page navigation in Tabs.`,
  ],
  minimal: {
    vanilla: `<div class="tabs">
  <div class="tabs-list" role="tablist" aria-label="Account sections">
    <button class="tabs-trigger" type="button" role="tab" data-value="overview" aria-selected="true">Overview</button>
    <button class="tabs-trigger" type="button" role="tab" data-value="details" aria-selected="false">Details</button>
  </div>
  <div class="tabs-content" role="tabpanel" data-value="overview"><p>Overview content.</p></div>
  <div class="tabs-content" role="tabpanel" data-value="details"><p>Details content.</p></div>
</div>
<script type="module">
  import { Tabs } from "@nnavales/ui";
  Tabs.init(document);
</script>`,
    react: `import { Tabs } from "@nnavales/ui/react";

<Tabs
  listLabel="Account sections"
  items={[
    { value: "overview", label: "Overview", content: <p>Overview content.</p> },
    { value: "details", label: "Details", content: <p>Details content.</p> },
  ]}
/>`,
    svelte: `<script>
  import { Tabs } from "@nnavales/ui/svelte";
</script>

{#snippet overview()}<p>Overview content.</p>{/snippet}
{#snippet details()}<p>Details content.</p>{/snippet}

<Tabs
  listLabel="Account sections"
  items={[
    { value: "overview", label: "Overview", content: overview },
    { value: "details", label: "Details", content: details },
  ]}
/>`,
  },
  examples: {
    vanilla: [
      [`Tabs with counts`, `<div class="tabs tabs-lg">
  <div class="tabs-list tabs-line" role="tablist" aria-label="Inbox">
    <button class="tabs-trigger" type="button" role="tab" data-value="open" aria-selected="true">Open <span class="tabs-count">12</span></button>
    <button class="tabs-trigger" type="button" role="tab" data-value="done" aria-selected="false">Done <span class="tabs-count">84</span></button>
  </div>
  <div class="tabs-content" role="tabpanel" data-value="open"><p>Open conversations.</p></div>
  <div class="tabs-content" role="tabpanel" data-value="done"><p>Closed conversations.</p></div>
</div>
<script type="module">
  import { Tabs } from "@nnavales/ui";
  Tabs.init(document);
</script>`],
      [`Disabled tab`, `<div class="tabs tabs-sm">
  <div class="tabs-list" role="tablist" aria-label="Plan">
    <button class="tabs-trigger" type="button" role="tab" data-value="monthly" aria-selected="true">Monthly</button>
    <button class="tabs-trigger" type="button" role="tab" data-value="yearly" aria-selected="false" disabled>Yearly</button>
  </div>
  <div class="tabs-content" role="tabpanel" data-value="monthly"><p>Monthly billing.</p></div>
  <div class="tabs-content" role="tabpanel" data-value="yearly"><p>Yearly billing.</p></div>
</div>
<script type="module">
  import { Tabs } from "@nnavales/ui";
  Tabs.init(document);
</script>`],
    ],
    react: [
      [`Tabs with counts`, `import { Tabs } from "@nnavales/ui/react";

<Tabs
  listLabel="Inbox"
  size="lg"
  items={[
    { value: "open", label: "Open", count: 12, content: <p>Open conversations.</p> },
    { value: "done", label: "Done", count: 84, content: <p>Closed conversations.</p> },
  ]}
/>`],
      [`Controlled tabs`, `import { useState } from "react";
import { Tabs } from "@nnavales/ui/react";

export function PlanTabs() {
  const [value, setValue] = useState("monthly");
  return (
    <Tabs
      value={value}
      onValueChange={(detail) => setValue(detail.value)}
      listLabel="Plan"
      items={[
        { value: "monthly", label: "Monthly", content: <p>Monthly billing.</p> },
        { value: "yearly", label: "Yearly", content: <p>Yearly billing.</p> },
      ]}
    />
  );
}`],
    ],
    svelte: [
      [`Tabs with counts`, `<script>
  import { Tabs } from "@nnavales/ui/svelte";
</script>

{#snippet open()}<p>Open conversations.</p>{/snippet}
{#snippet done()}<p>Closed conversations.</p>{/snippet}

<Tabs
  listLabel="Inbox"
  items={[
    { value: "open", label: "Open", count: 12, content: open },
    { value: "done", label: "Done", count: 84, content: done },
  ]}
/>`],
      [`Disabled tab`, `<script>
  import { Tabs } from "@nnavales/ui/svelte";
</script>

{#snippet monthly()}<p>Monthly billing.</p>{/snippet}
{#snippet yearly()}<p>Yearly billing.</p>{/snippet}

<Tabs
  listLabel="Plan"
  items={[
    { value: "monthly", label: "Monthly", content: monthly },
    { value: "yearly", label: "Yearly", content: yearly, disabled: true },
  ]}
/>`],
    ],
  },
};
