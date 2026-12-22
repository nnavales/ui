export default {
  slug: "input",
  when: [
    `Use Input for a single line of text, email, number, or search.`,
    `Pair it with Label or Field for a visible name and help text.`,
  ],
  avoid: [
    `Do not use Input for multi-line text. Use Textarea instead.`,
    `Do not use a placeholder as the only label.`,
  ],
  minimal: {
    vanilla: `<label class="label" for="name">Name</label>
<input class="input" id="name" type="text" placeholder="Your name">`,
    react: `import { Input, Label } from "@nnavales/ui/react";

<Label htmlFor="name">Name</Label>
<Input id="name" placeholder="Your name" />`,
    svelte: `<script>
  import { Input, Label } from "@nnavales/ui/svelte";
</script>

<Label htmlFor="name">Name</Label>
<Input id="name" placeholder="Your name" />`,
  },
  examples: {
    vanilla: [
      [`Invalid input`, `<label class="label" for="email">Email</label>
<input class="input" id="email" type="email" aria-invalid="true" value="not-an-email">`],
      [`Small search input`, `<input class="input input-sm" type="search" placeholder="Search projects" aria-label="Search projects">`],
    ],
    react: [
      [`Invalid input`, `import { Input, Label } from "@nnavales/ui/react";

<Label htmlFor="email">Email</Label>
<Input id="email" type="email" aria-invalid="true" defaultValue="not-an-email" />`],
      [`Small search input`, `import { Input } from "@nnavales/ui/react";

<Input size="sm" type="search" placeholder="Search projects" aria-label="Search projects" />`],
    ],
    svelte: [
      [`Invalid input`, `<script>
  import { Input, Label } from "@nnavales/ui/svelte";
</script>

<Label htmlFor="email">Email</Label>
<Input id="email" type="email" aria-invalid="true" defaultValue="not-an-email" />`],
      [`Small search input`, `<script>
  import { Input } from "@nnavales/ui/svelte";
</script>

<Input size="sm" type="search" placeholder="Search projects" aria-label="Search projects" />`],
    ],
  },
};
