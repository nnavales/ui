export default {
  slug: "field",
  when: [
    `Use Field to wrap a label, control, description, and error message.`,
    `Use the horizontal form for switches and single-line settings in a list.`,
  ],
  avoid: [
    `Do not build a form with only Label and error text when Field provides the layout.`,
    `Do not use Field for a group of independent cards.`,
  ],
  minimal: {
    vanilla: `<div class="field">
  <div class="field-content">
    <label class="field-title" for="email">Email</label>
    <p class="field-description">We never share your address.</p>
  </div>
  <input class="input" id="email" type="email" placeholder="you@example.com">
</div>`,
    react: `import { Field, Input } from "@nnavales/ui/react";

<Field title="Email" htmlFor="email" description="We never share your address.">
  <Input id="email" type="email" placeholder="you@example.com" />
</Field>`,
    svelte: `<script>
  import { Field, Input } from "@nnavales/ui/svelte";
</script>

<Field title="Email" htmlFor="email" description="We never share your address.">
  <Input id="email" type="email" placeholder="you@example.com" />
</Field>`,
  },
  examples: {
    vanilla: [
      [`With error message`, `<div class="field">
  <div class="field-content">
    <label class="field-title" for="work-email">Work email</label>
  </div>
  <input class="input" id="work-email" type="email" aria-invalid="true" aria-describedby="work-email-error" value="not-an-email">
  <p class="field-error" id="work-email-error">Enter a valid email address.</p>
</div>`],
      [`Horizontal switch`, `<div class="field field-horizontal">
  <div class="field-content">
    <label class="field-title" for="notifications">Notifications</label>
    <p class="field-description">Receive product updates.</p>
  </div>
  <input class="switch" id="notifications" type="checkbox" role="switch" checked>
</div>`],
    ],
    react: [
      [`With error message`, `import { Field, Input } from "@nnavales/ui/react";

<Field title="Work email" htmlFor="work-email" error="Enter a valid email address.">
  <Input id="work-email" type="email" aria-invalid="true" aria-describedby="work-email-error" defaultValue="not-an-email" />
</Field>`],
      [`Horizontal switch`, `import { Field, Switch } from "@nnavales/ui/react";

<Field title="Notifications" htmlFor="notifications" description="Receive product updates." horizontal>
  <Switch id="notifications" defaultChecked role="switch" />
</Field>`],
    ],
    svelte: [
      [`With error message`, `<script>
  import { Field, Input } from "@nnavales/ui/svelte";
</script>

<Field title="Work email" htmlFor="work-email" error="Enter a valid email address.">
  <Input id="work-email" type="email" aria-invalid="true" aria-describedby="work-email-error" defaultValue="not-an-email" />
</Field>`],
      [`Horizontal switch`, `<script>
  import { Field, Switch } from "@nnavales/ui/svelte";
</script>

<Field title="Notifications" htmlFor="notifications" description="Receive product updates." horizontal>
  <Switch id="notifications" defaultChecked role="switch" />
</Field>`],
    ],
  },
};
