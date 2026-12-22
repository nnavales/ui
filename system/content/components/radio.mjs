export default {
  slug: "radio",
  when: [
    `Use Radio to let users choose one option from a small visible set.`,
    `Group radios with a shared name and wrap each one in a label.`,
  ],
  avoid: [
    `Do not use Radio for a single yes or no setting. Use Switch or Checkbox instead.`,
    `Do not use Radio for more than seven options. Use Select instead.`,
  ],
  minimal: {
    vanilla: `<label class="label"><input class="radio" type="radio" name="plan" checked> Basic</label>
<label class="label"><input class="radio" type="radio" name="plan"> Pro</label>`,
    react: `import { Label, Radio } from "@nnavales/ui/react";

<Label><Radio name="plan" defaultChecked /> Basic</Label>
<Label><Radio name="plan" /> Pro</Label>`,
    svelte: `<script>
  import { Label, Radio } from "@nnavales/ui/svelte";
</script>

<Label><Radio name="plan" defaultChecked /> Basic</Label>
<Label><Radio name="plan" /> Pro</Label>`,
  },
  examples: {
    vanilla: [
      [`Fieldset group`, `<fieldset class="field">
  <legend class="field-title">Billing period</legend>
  <p class="field-description">Choose how often you pay.</p>
  <label class="label"><input class="radio" type="radio" name="period" checked> Monthly</label>
  <label class="label"><input class="radio" type="radio" name="period"> Yearly</label>
</fieldset>`],
      [`Disabled option`, `<label class="label"><input class="radio" type="radio" name="seat" checked> Standard seat</label>
<label class="label"><input class="radio" type="radio" name="seat" disabled> Enterprise seat</label>`],
    ],
    react: [
      [`Fieldset group`, `import { Field, Label, Radio } from "@nnavales/ui/react";

<Field title="Billing period" description="Choose how often you pay.">
  <Label><Radio name="period" defaultChecked /> Monthly</Label>
  <Label><Radio name="period" /> Yearly</Label>
</Field>`],
      [`Disabled option`, `import { Label, Radio } from "@nnavales/ui/react";

<Label><Radio name="seat" defaultChecked /> Standard seat</Label>
<Label><Radio name="seat" disabled /> Enterprise seat</Label>`],
    ],
    svelte: [
      [`Fieldset group`, `<script>
  import { Field, Label, Radio } from "@nnavales/ui/svelte";
</script>

<Field title="Billing period" description="Choose how often you pay.">
  <Label><Radio name="period" defaultChecked /> Monthly</Label>
  <Label><Radio name="period" /> Yearly</Label>
</Field>`],
      [`Disabled option`, `<script>
  import { Label, Radio } from "@nnavales/ui/svelte";
</script>

<Label><Radio name="seat" defaultChecked /> Standard seat</Label>
<Label><Radio name="seat" disabled /> Enterprise seat</Label>`],
    ],
  },
};
