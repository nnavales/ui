export default {
  slug: "label",
  when: [
    `Use Label to name a form control.`,
    `Use the required modifier for a required field and keep the native required attribute on the control.`,
  ],
  avoid: [
    `Do not use Label for a heading or a paragraph.`,
    `Do not use Label as a button.`,
  ],
  minimal: {
    vanilla: `<label class="label" for="email">Email</label>
<input class="input" id="email" type="email">`,
    react: `import { Input, Label } from "@nnavales/ui/react";

<Label htmlFor="email">Email</Label>
<Input id="email" type="email" />`,
    svelte: `<script>
  import { Input, Label } from "@nnavales/ui/svelte";
</script>

<Label htmlFor="email">Email</Label>
<Input id="email" type="email" />`,
  },
  examples: {
    vanilla: [
      [`Required label`, `<label class="label label-required" for="email">Email</label>
<input class="input" id="email" type="email" required>`],
      [`Wrapped checkbox`, `<label class="label"><input class="checkbox" type="checkbox" checked> Accept terms</label>`],
    ],
    react: [
      [`Required label`, `import { Input, Label } from "@nnavales/ui/react";

<Label htmlFor="email" required>Email</Label>
<Input id="email" type="email" required />`],
      [`Wrapped checkbox`, `import { Checkbox, Label } from "@nnavales/ui/react";

<Label><Checkbox defaultChecked /> Accept terms</Label>`],
    ],
    svelte: [
      [`Required label`, `<script>
  import { Input, Label } from "@nnavales/ui/svelte";
</script>

<Label htmlFor="email" required>Email</Label>
<Input id="email" type="email" required />`],
      [`Wrapped checkbox`, `<script>
  import { Checkbox, Label } from "@nnavales/ui/svelte";
</script>

<Label><Checkbox defaultChecked /> Accept terms</Label>`],
    ],
  },
};
