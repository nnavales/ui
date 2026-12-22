export default {
  slug: "tooltip",
  when: [
    `Use Tooltip to explain an icon button or a short label on hover and focus.`,
    `Keep the text to one short sentence.`,
  ],
  avoid: [
    `Do not put interactive elements inside a Tooltip. Use Popover instead.`,
    `Do not repeat visible text in a Tooltip unless the control has no visible label.`,
  ],
  minimal: {
    vanilla: `<span class="tooltip">
  <button class="btn btn-icon btn-ghost" type="button" aria-label="Search">?</button>
  <span class="tooltip-content" role="tooltip">Search projects</span>
</span>
<script type="module">
  import { Popover } from "@nnavales/ui";
  Popover.init(document);
</script>`,
    react: `import { Button, Tooltip } from "@nnavales/ui/react";

<Tooltip
  trigger={<Button variant="ghost" icon aria-label="Search">?</Button>}
  content="Search projects"
/>`,
    svelte: `<script>
  import { Button, Tooltip } from "@nnavales/ui/svelte";
</script>

<Tooltip content="Search projects">
  {#snippet trigger()}<Button variant="ghost" icon aria-label="Search">?</Button>{/snippet}
</Tooltip>`,
  },
  examples: {
    vanilla: [
      [`Bottom tooltip`, `<span class="tooltip" data-side="bottom">
  <button class="btn btn-ghost" type="button">Copy link</button>
  <span class="tooltip-content" role="tooltip">Copy the share link</span>
</span>
<script type="module">
  import { Popover } from "@nnavales/ui";
  Popover.init(document);
</script>`],
      [`Aligned start`, `<span class="tooltip" data-align="start">
  <button class="btn btn-icon btn-ghost" type="button" aria-label="Information">i</button>
  <span class="tooltip-content" role="tooltip">Billing starts on the first day</span>
</span>
<script type="module">
  import { Popover } from "@nnavales/ui";
  Popover.init(document);
</script>`],
    ],
    react: [
      [`Bottom tooltip`, `import { Button, Tooltip } from "@nnavales/ui/react";

<Tooltip
  side="bottom"
  trigger={<Button variant="ghost">Copy link</Button>}
  content="Copy the share link"
/>`],
      [`Aligned start`, `import { Button, Tooltip } from "@nnavales/ui/react";

<Tooltip
  align="start"
  trigger={<Button variant="ghost" icon aria-label="Information">i</Button>}
  content="Billing starts on the first day"
/>`],
    ],
    svelte: [
      [`Bottom tooltip`, `<script>
  import { Button, Tooltip } from "@nnavales/ui/svelte";
</script>

<Tooltip side="bottom" content="Copy the share link">
  {#snippet trigger()}<Button variant="ghost">Copy link</Button>{/snippet}
</Tooltip>`],
      [`Aligned start`, `<script>
  import { Button, Tooltip } from "@nnavales/ui/svelte";
</script>

<Tooltip align="start" content="Billing starts on the first day">
  {#snippet trigger()}<Button variant="ghost" icon aria-label="Information">i</Button>{/snippet}
</Tooltip>`],
    ],
  },
};
