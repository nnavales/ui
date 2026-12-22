export default {
  slug: "native-select",
  when: [
    `Use NativeSelect for a short list of fixed options where the browser control is enough.`,
    `Use it in forms and filters when custom option styling is not needed.`,
  ],
  avoid: [
    `Do not use NativeSelect for searchable or grouped options. Use Select or Combobox instead.`,
    `Do not use NativeSelect for more than a few dozen options.`,
  ],
  minimal: {
    vanilla: `<label class="label" for="city">City</label>
<select class="native-select" id="city">
  <option value="caba">CABA</option>
  <option value="gba">Buenos Aires</option>
</select>
<script type="module">
  import { NativeSelect } from "@nnavales/ui";
  NativeSelect.init(document);
</script>`,
    react: `import { Label, NativeSelect } from "@nnavales/ui/react";

<Label htmlFor="city">City</Label>
<NativeSelect
  id="city"
  options={[
    { value: "caba", label: "CABA" },
    { value: "gba", label: "Buenos Aires" },
  ]}
/>`,
    svelte: `<script>
  import { Label, NativeSelect } from "@nnavales/ui/svelte";
</script>

<Label htmlFor="city">City</Label>
<NativeSelect
  id="city"
  options={[
    { value: "caba", label: "CABA" },
    { value: "gba", label: "Buenos Aires" },
  ]}
/>`,
  },
  examples: {
    vanilla: [
      [`Invalid select`, `<label class="label" for="plan">Plan</label>
<select class="native-select" id="plan" aria-invalid="true">
  <option value="">Choose a plan</option>
  <option value="pro">Pro</option>
</select>
<script type="module">
  import { NativeSelect } from "@nnavales/ui";
  NativeSelect.init(document);
</script>`],
      [`Small select with children`, `<select class="native-select native-select-sm" aria-label="Sort order">
  <option value="new">Newest</option>
  <option value="old">Oldest</option>
</select>
<script type="module">
  import { NativeSelect } from "@nnavales/ui";
  NativeSelect.init(document);
</script>`],
    ],
    react: [
      [`Invalid select`, `import { Label, NativeSelect } from "@nnavales/ui/react";

<Label htmlFor="plan">Plan</Label>
<NativeSelect
  id="plan"
  aria-invalid="true"
  placeholder="Choose a plan"
  options={[
    { value: "pro", label: "Pro" },
    { value: "team", label: "Team" },
  ]}
/>`],
      [`Small select with children`, `import { NativeSelect } from "@nnavales/ui/react";

<NativeSelect size="sm" aria-label="Sort order" defaultValue="new">
  <option value="new">Newest</option>
  <option value="old">Oldest</option>
</NativeSelect>`],
    ],
    svelte: [
      [`Invalid select`, `<script>
  import { Label, NativeSelect } from "@nnavales/ui/svelte";
</script>

<Label htmlFor="plan">Plan</Label>
<NativeSelect
  id="plan"
  aria-invalid="true"
  placeholder="Choose a plan"
  options={[
    { value: "pro", label: "Pro" },
    { value: "team", label: "Team" },
  ]}
/>`],
      [`Small select with children`, `<script>
  import { NativeSelect } from "@nnavales/ui/svelte";
</script>

<NativeSelect size="sm" aria-label="Sort order" defaultValue="new">
  <option value="new">Newest</option>
  <option value="old">Oldest</option>
</NativeSelect>`],
    ],
  },
};
