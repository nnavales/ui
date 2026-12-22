export default {
  slug: "toggle-group",
  when: [
    `Use ToggleGroup to pick one option from a small set of modes, such as alignment.`,
    `Use the vertical orientation when options sit in a narrow column.`,
  ],
  avoid: [
    `Do not use ToggleGroup for applying or removing independent flags. Use Checkbox instead.`,
    `Do not use ToggleGroup for navigation between pages. Use Tabs or links instead.`,
  ],
  minimal: {
    vanilla: `<div class="toggle-group" role="group" aria-label="Alignment">
  <button class="toggle-group-item" type="button" data-value="left" aria-pressed="false">Left</button>
  <button class="toggle-group-item" type="button" data-value="center" aria-pressed="true">Center</button>
  <button class="toggle-group-item" type="button" data-value="right" aria-pressed="false">Right</button>
</div>
<script type="module">
  import { ToggleGroup } from "@nnavales/ui";
  ToggleGroup.init(document);
</script>`,
    react: `import { ToggleGroup } from "@nnavales/ui/react";

<ToggleGroup
  aria-label="Alignment"
  defaultValue="center"
  items={[
    { value: "left", label: "Left" },
    { value: "center", label: "Center" },
    { value: "right", label: "Right" },
  ]}
/>`,
    svelte: `<script>
  import { ToggleGroup } from "@nnavales/ui/svelte";
</script>

<ToggleGroup
  aria-label="Alignment"
  defaultValue="center"
  items={[
    { value: "left", label: "Left" },
    { value: "center", label: "Center" },
    { value: "right", label: "Right" },
  ]}
/>`,
  },
  examples: {
    vanilla: [
      [`Vertical group`, `<div class="toggle-group toggle-group-vertical toggle-group-sm" role="group" aria-label="Density">
  <button class="toggle-group-item" type="button" data-value="compact" aria-pressed="true">Compact</button>
  <button class="toggle-group-item" type="button" data-value="comfortable" aria-pressed="false">Comfortable</button>
</div>
<script type="module">
  import { ToggleGroup } from "@nnavales/ui";
  ToggleGroup.init(document);
</script>`],
      [`No default selection`, `<div class="toggle-group" role="group" aria-label="View">
  <button class="toggle-group-item" type="button" data-value="list" aria-pressed="false">List</button>
  <button class="toggle-group-item" type="button" data-value="grid" aria-pressed="false">Grid</button>
</div>
<script type="module">
  import { ToggleGroup } from "@nnavales/ui";
  ToggleGroup.init(document);
</script>`],
    ],
    react: [
      [`Vertical group`, `import { ToggleGroup } from "@nnavales/ui/react";

<ToggleGroup
  aria-label="Density"
  orientation="vertical"
  size="sm"
  defaultValue="compact"
  items={[
    { value: "compact", label: "Compact" },
    { value: "comfortable", label: "Comfortable" },
  ]}
/>`],
      [`Controlled value`, `import { useState } from "react";
import { ToggleGroup } from "@nnavales/ui/react";

export function ViewToggle() {
  const [view, setView] = useState<string | null>(null);
  return (
    <ToggleGroup
      aria-label="View"
      value={view}
      onValueChange={(detail) => setView(detail.value)}
      items={[
        { value: "list", label: "List" },
        { value: "grid", label: "Grid" },
      ]}
    />
  );
}`],
    ],
    svelte: [
      [`Vertical group`, `<script>
  import { ToggleGroup } from "@nnavales/ui/svelte";
</script>

<ToggleGroup
  aria-label="Density"
  orientation="vertical"
  size="sm"
  defaultValue="compact"
  items={[
    { value: "compact", label: "Compact" },
    { value: "comfortable", label: "Comfortable" },
  ]}
/>`],
      [`No default selection`, `<script>
  import { ToggleGroup } from "@nnavales/ui/svelte";
</script>

<ToggleGroup
  aria-label="View"
  items={[
    { value: "list", label: "List" },
    { value: "grid", label: "Grid" },
  ]}
/>`],
    ],
  },
};
