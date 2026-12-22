export default {
  slug: "badge",
  when: [
    `Use Badge to mark a status, category, or count in a compact label.`,
    `Use the custom variant for a neutral, theme-independent label.`,
  ],
  avoid: [
    `Do not use Badge for a primary action. Use Button or a link instead.`,
    `Do not use Badge for long messages. Use Callout or Toast instead.`,
  ],
  minimal: {
    vanilla: `<span class="badge">Active</span>`,
    react: `import { Badge } from "@nnavales/ui/react";

<Badge>Active</Badge>`,
    svelte: `<script>
  import { Badge } from "@nnavales/ui/svelte";
</script>

<Badge>Active</Badge>`,
  },
  examples: {
    vanilla: [
      [`Link badge`, `<a class="badge" href="/releases">New release</a>`],
      [`Custom badge`, `<span class="badge badge-custom">Beta</span>`],
    ],
    react: [
      [`Custom badge`, `import { Badge } from "@nnavales/ui/react";

<Badge custom>Beta</Badge>`],
      [`Link badge`, `<a className="badge" href="/releases">New release</a>`],
    ],
    svelte: [
      [`Custom badge`, `<script>
  import { Badge } from "@nnavales/ui/svelte";
</script>

<Badge custom>Beta</Badge>`],
      [`Link badge`, `<a class="badge" href="/releases">New release</a>`],
    ],
  },
};
