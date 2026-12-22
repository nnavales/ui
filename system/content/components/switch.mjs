export default {
  slug: "switch",
  when: [
    `Use Switch to turn a setting on or off and apply it at once.`,
    `Pair it with a Label that names the setting.`,
  ],
  avoid: [
    `Do not use Switch for a form value that applies only on submit. Use Checkbox instead.`,
    `Do not use Switch for a choice between two named modes. Use Radio or ToggleGroup instead.`,
  ],
  minimal: {
    vanilla: `<label class="label"><input class="switch" type="checkbox" role="switch"> Notifications</label>`,
    react: `import { Label, Switch } from "@nnavales/ui/react";

<Label><Switch role="switch" /> Notifications</Label>`,
    svelte: `<script>
  import { Label, Switch } from "@nnavales/ui/svelte";
</script>

<Label><Switch role="switch" /> Notifications</Label>`,
  },
  examples: {
    vanilla: [
      [`Checked and disabled`, `<label class="label"><input class="switch" type="checkbox" role="switch" checked> Dark mode</label>
<label class="label"><input class="switch" type="checkbox" role="switch" disabled> Managed by your team</label>`],
      [`Setting row`, `<div class="field field-horizontal">
  <div class="field-content">
    <label class="field-title" for="updates">Product updates</label>
    <p class="field-description">Receive a weekly summary.</p>
  </div>
  <input class="switch" id="updates" type="checkbox" role="switch" checked>
</div>`],
    ],
    react: [
      [`Checked and disabled`, `import { Label, Switch } from "@nnavales/ui/react";

<Label><Switch role="switch" defaultChecked /> Dark mode</Label>
<Label><Switch role="switch" disabled /> Managed by your team</Label>`],
      [`Setting row`, `import { Field, Switch } from "@nnavales/ui/react";

<Field title="Product updates" htmlFor="updates" description="Receive a weekly summary." horizontal>
  <Switch id="updates" role="switch" defaultChecked />
</Field>`],
    ],
    svelte: [
      [`Checked and disabled`, `<script>
  import { Label, Switch } from "@nnavales/ui/svelte";
</script>

<Label><Switch role="switch" defaultChecked /> Dark mode</Label>
<Label><Switch role="switch" disabled /> Managed by your team</Label>`],
      [`Setting row`, `<script>
  import { Field, Switch } from "@nnavales/ui/svelte";
</script>

<Field title="Product updates" htmlFor="updates" description="Receive a weekly summary." horizontal>
  <Switch id="updates" role="switch" defaultChecked />
</Field>`],
    ],
  },
};
