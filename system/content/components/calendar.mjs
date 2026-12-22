export default {
  slug: "calendar",
  when: [
    `Use Calendar to select one date from a month grid.`,
    `Use DatePicker when the date field should open in a popover or needs a range.`,
  ],
  avoid: [
    `Do not use Calendar for a full scheduling grid with events. Build a custom view instead.`,
    `Do not place many Calendars on one page.`,
  ],
  minimal: {
    vanilla: `<div class="calendar-basic" data-calendar data-value="2026-01-15" aria-label="Choose a date"></div>
<script type="module">
  import { Calendar } from "@nnavales/ui";
  Calendar.init(document);
</script>`,
    react: `import { Calendar } from "@nnavales/ui/react";

<Calendar defaultValue="2026-01-15" label="Choose a date" />`,
    svelte: `<script>
  import { Calendar } from "@nnavales/ui/svelte";
</script>

<Calendar defaultValue="2026-01-15" label="Choose a date" />`,
  },
  examples: {
    vanilla: [
      [`Date range limits`, `<div class="calendar-basic" data-calendar data-min="2026-01-01" data-max="2026-12-31" aria-label="Choose a date"></div>
<script type="module">
  import { Calendar } from "@nnavales/ui";
  Calendar.init(document);
</script>`],
      [`Spanish locale`, `<div class="calendar-basic" data-calendar lang="es" aria-label="Elegir una fecha"></div>
<script type="module">
  import { Calendar } from "@nnavales/ui";
  Calendar.init(document);
</script>`],
    ],
    react: [
      [`Date range limits`, `import { Calendar } from "@nnavales/ui/react";

<Calendar min="2026-01-01" max="2026-12-31" label="Choose a date" />`],
      [`Spanish locale`, `import { Calendar } from "@nnavales/ui/react";

<Calendar locale="es" label="Elegir una fecha" />`],
    ],
    svelte: [
      [`Date range limits`, `<script>
  import { Calendar } from "@nnavales/ui/svelte";
</script>

<Calendar min="2026-01-01" max="2026-12-31" label="Choose a date" />`],
      [`Spanish locale`, `<script>
  import { Calendar } from "@nnavales/ui/svelte";
</script>

<Calendar locale="es" label="Elegir una fecha" />`],
    ],
  },
};
