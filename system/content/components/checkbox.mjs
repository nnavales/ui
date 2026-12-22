export default {
  slug: "checkbox",
  when: [
    `Use Checkbox to let users select one or more independent options.`,
    `Pair it with Label so the clickable area includes the option text.`,
  ],
  avoid: [
    `Do not use Checkbox for a single on or off setting that applies at once. Use Switch instead.`,
    `Do not use Checkbox for mutually exclusive options. Use Radio instead.`,
  ],
  minimal: {
    vanilla: `<label class="label"><input class="checkbox" type="checkbox"> Accept terms</label>`,
    react: `import { Checkbox, Label } from "@nnavales/ui/react";

<Label><Checkbox /> Accept terms</Label>`,
    svelte: `<script>
  import { Checkbox, Label } from "@nnavales/ui/svelte";
</script>

<Label><Checkbox /> Accept terms</Label>`,
  },
  examples: {
    vanilla: [
      [`Checked and disabled`, `<label class="label"><input class="checkbox" type="checkbox" checked> Weekly summary</label>
<label class="label"><input class="checkbox" type="checkbox" disabled> Managed by your team</label>`],
      [`Group of options`, `<fieldset class="field">
  <legend class="field-title">Notifications</legend>
  <label class="label"><input class="checkbox" type="checkbox" checked> Product updates</label>
  <label class="label"><input class="checkbox" type="checkbox"> Security alerts</label>
</fieldset>`],
    ],
    react: [
      [`Checked and disabled`, `import { Checkbox, Label } from "@nnavales/ui/react";

<Label><Checkbox defaultChecked /> Weekly summary</Label>
<Label><Checkbox disabled /> Managed by your team</Label>`],
      [`Group of options`, `import { Checkbox, Field, Label } from "@nnavales/ui/react";

<Field title="Notifications">
  <Label><Checkbox defaultChecked /> Product updates</Label>
  <Label><Checkbox /> Security alerts</Label>
</Field>`],
    ],
    svelte: [
      [`Checked and disabled`, `<script>
  import { Checkbox, Label } from "@nnavales/ui/svelte";
</script>

<Label><Checkbox defaultChecked /> Weekly summary</Label>
<Label><Checkbox disabled /> Managed by your team</Label>`],
      [`Group of options`, `<script>
  import { Checkbox, Field, Label } from "@nnavales/ui/svelte";
</script>

<Field title="Notifications">
  <Label><Checkbox defaultChecked /> Product updates</Label>
  <Label><Checkbox /> Security alerts</Label>
</Field>`],
    ],
  },
};
