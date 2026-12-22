export default {
  slug: "accordion",
  when: [
    `Use Accordion to show several collapsible sections in a vertical stack.`,
    `Use it when users need one or two sections open at a time, such as settings or FAQs.`,
  ],
  avoid: [
    `Do not use Accordion for page navigation. Use Tabs or Sidebar instead.`,
    `Do not hide primary actions inside a collapsed section.`,
  ],
  minimal: {
    vanilla: `<div class="accordion" data-multiple>
  <div class="accordion-item" data-value="one">
    <button class="accordion-trigger" type="button" aria-expanded="true"><span>Section one</span></button>
    <div class="accordion-content"><p>First content</p></div>
  </div>
  <div class="accordion-item" data-value="two">
    <button class="accordion-trigger" type="button" aria-expanded="false"><span>Section two</span></button>
    <div class="accordion-content"><p>Second content</p></div>
  </div>
</div>
<script type="module">
  import { Accordion } from "@nnavales/ui";
  Accordion.init(document);
</script>`,
    react: `import { Accordion } from "@nnavales/ui/react";

<Accordion
  items={[
    { value: "one", trigger: "Section one", content: <p>First content</p> },
    { value: "two", trigger: "Section two", content: <p>Second content</p> },
  ]}
/>`,
    svelte: `<script>
  import { Accordion } from "@nnavales/ui/svelte";
</script>

{#snippet one()}<p>First content</p>{/snippet}
{#snippet two()}<p>Second content</p>{/snippet}

<Accordion items={[
  { value: "one", trigger: "Section one", content: one },
  { value: "two", trigger: "Section two", content: two },
]} />`,
  },
  examples: {
    vanilla: [
      [`Multiple open sections`, `<div class="accordion" data-multiple>
  <div class="accordion-item" data-value="billing">
    <button class="accordion-trigger" type="button" aria-expanded="true"><span>Billing</span></button>
    <div class="accordion-content"><p>Manage invoices and payment methods.</p></div>
  </div>
  <div class="accordion-item" data-value="security">
    <button class="accordion-trigger" type="button" aria-expanded="true"><span>Security</span></button>
    <div class="accordion-content"><p>Change your password and sessions.</p></div>
  </div>
</div>
<script type="module">
  import { Accordion } from "@nnavales/ui";
  Accordion.init(document);
</script>`],
      [`Disabled item`, `<div class="accordion">
  <div class="accordion-item" data-value="active">
    <button class="accordion-trigger" type="button" aria-expanded="true"><span>Active plan</span></button>
    <div class="accordion-content"><p>Pro plan, billed yearly.</p></div>
  </div>
  <div class="accordion-item" data-value="legacy">
    <button class="accordion-trigger" type="button" aria-expanded="false" disabled><span>Legacy add-ons</span></button>
    <div class="accordion-content"><p>Not available on this plan.</p></div>
  </div>
</div>
<script type="module">
  import { Accordion } from "@nnavales/ui";
  Accordion.init(document);
</script>`],
    ],
    react: [
      [`Controlled open item`, `import { useState } from "react";
import { Accordion } from "@nnavales/ui/react";

export function SettingsAccordion() {
  const [open, setOpen] = useState<string | null>("billing");
  return (
    <Accordion
      openValue={open}
      onChange={(detail) => setOpen(detail.openValues[0] ?? null)}
      items={[
        { value: "billing", trigger: "Billing", content: <p>Manage invoices.</p> },
        { value: "security", trigger: "Security", content: <p>Change your password.</p> },
      ]}
    />
  );
}`],
      [`Multiple open sections`, `import { Accordion } from "@nnavales/ui/react";

<Accordion
  multiple
  defaultOpenValue={["billing", "security"]}
  items={[
    { value: "billing", trigger: "Billing", content: <p>Manage invoices and payment methods.</p> },
    { value: "security", trigger: "Security", content: <p>Change your password and sessions.</p> },
  ]}
/>`],
    ],
    svelte: [
      [`Multiple open sections`, `<script>
  import { Accordion } from "@nnavales/ui/svelte";
</script>

{#snippet billing()}<p>Manage invoices and payment methods.</p>{/snippet}
{#snippet security()}<p>Change your password and sessions.</p>{/snippet}

<Accordion
  multiple
  defaultOpenValue={["billing", "security"]}
  items={[
    { value: "billing", trigger: "Billing", content: billing },
    { value: "security", trigger: "Security", content: security },
  ]}
/>`],
      [`Disabled item`, `<script>
  import { Accordion } from "@nnavales/ui/svelte";
</script>

{#snippet active()}<p>Pro plan, billed yearly.</p>{/snippet}
{#snippet legacy()}<p>Not available on this plan.</p>{/snippet}

<Accordion items={[
  { value: "active", trigger: "Active plan", content: active },
  { value: "legacy", trigger: "Legacy add-ons", content: legacy, disabled: true },
]} />`],
    ],
  },
};
