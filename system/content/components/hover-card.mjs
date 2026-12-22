export default {
  slug: "hover-card",
  when: [
    `Use HoverCard to show a small preview when the pointer or focus rests on a link or name.`,
    `Use it for user profiles, project summaries, and glossary terms.`,
  ],
  avoid: [
    `Do not put actions inside HoverCard. Use Popover for interactive content.`,
    `Do not hide required information in HoverCard.`,
  ],
  minimal: {
    vanilla: `<span class="hover-card">
  <button class="btn btn-ghost" type="button">Ada Lovelace</button>
  <div class="hover-card-content">
    <strong>Ada Lovelace</strong>
    <p>Engineer and writer.</p>
  </div>
</span>
<script type="module">
  import { Popover } from "@nnavales/ui";
  Popover.init(document);
</script>`,
    react: `import { Button, HoverCard } from "@nnavales/ui/react";

<HoverCard
  trigger={<Button variant="ghost">Ada Lovelace</Button>}
  content={<div><strong>Ada Lovelace</strong><p>Engineer and writer.</p></div>}
/>`,
    svelte: `<script>
  import { Button, HoverCard } from "@nnavales/ui/svelte";
</script>

<HoverCard content="Engineer and writer.">
  {#snippet trigger()}<Button variant="ghost">Ada Lovelace</Button>{/snippet}
</HoverCard>`,
  },
  examples: {
    vanilla: [
      [`Rich preview`, `<span class="hover-card" data-side="right">
  <a class="btn btn-link" href="/people/ada">Ada Lovelace</a>
  <div class="hover-card-content">
    <div class="stack">
      <strong>Ada Lovelace</strong>
      <span class="caption">Product designer, joined 2024</span>
      <p>Worked on the design system and component library.</p>
    </div>
  </div>
</span>
<script type="module">
  import { Popover } from "@nnavales/ui";
  Popover.init(document);
</script>`],
      [`Project preview`, `<span class="hover-card" data-align="start">
  <a class="btn btn-link" href="/projects/alpha">alpha</a>
  <div class="hover-card-content">
    <strong>Project Alpha</strong>
    <p>Deployment dashboard for two environments.</p>
  </div>
</span>
<script type="module">
  import { Popover } from "@nnavales/ui";
  Popover.init(document);
</script>`],
    ],
    react: [
      [`Rich preview`, `import { HoverCard } from "@nnavales/ui/react";

<HoverCard
  side="right"
  trigger={<a className="btn btn-link" href="/people/ada">Ada Lovelace</a>}
  content={
    <div className="stack">
      <strong>Ada Lovelace</strong>
      <span className="caption">Product designer, joined 2024</span>
      <p>Worked on the design system and component library.</p>
    </div>
  }
/>`],
      [`Project preview`, `import { HoverCard } from "@nnavales/ui/react";

<HoverCard
  align="start"
  trigger={<a className="btn btn-link" href="/projects/alpha">alpha</a>}
  content={<div><strong>Project Alpha</strong><p>Deployment dashboard for two environments.</p></div>}
/>`],
    ],
    svelte: [
      [`Rich preview`, `<script>
  import { HoverCard } from "@nnavales/ui/svelte";
</script>

<HoverCard side="right" content="Product designer. Worked on the design system.">
  {#snippet trigger()}<a class="btn btn-link" href="/people/ada">Ada Lovelace</a>{/snippet}
</HoverCard>`],
      [`Project preview`, `<script>
  import { HoverCard } from "@nnavales/ui/svelte";
</script>

<HoverCard align="start" content="Deployment dashboard for two environments.">
  {#snippet trigger()}<a class="btn btn-link" href="/projects/alpha">alpha</a>{/snippet}
</HoverCard>`],
    ],
  },
};
