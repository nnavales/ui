export default {
  slug: "date-picker",
  when: [
    `Use DatePicker to let users choose one date or a date range from a calendar popover.`,
    `Use the range mode for reports, bookings, and filters.`,
  ],
  avoid: [
    `Do not use DatePicker for a free-form date string. Use Input with a date pattern instead.`,
    `Do not use DatePicker when the user only needs a year. Use Select instead.`,
  ],
  minimal: {
    vanilla: `<div class="field">
  <label class="field-title" for="date-trigger">Date</label>
  <div class="date-picker popover" data-mode="single" aria-label="Choose a date">
    <button class="btn date-picker-trigger" id="date-trigger" type="button" aria-expanded="false">
      <span class="date-picker-value"></span>
    </button>
    <div class="popover-content date-picker-content">
      <div class="date-picker-layout">
        <div class="date-picker-main"><div class="calendar-basic date-picker-calendar"></div></div>
      </div>
    </div>
  </div>
</div>
<script type="module">
  import { Popover, DatePicker } from "@nnavales/ui";
  Popover.init(document);
  DatePicker.init(document);
</script>`,
    react: `import { DatePicker } from "@nnavales/ui/react";

<DatePicker label="Date" defaultValue="2026-03-12" />`,
    svelte: `<script>
  import { DatePicker } from "@nnavales/ui/svelte";
</script>

<DatePicker label="Date" defaultValue="2026-03-12" />`,
  },
  examples: {
    vanilla: [
      [`Date range with presets`, `<div class="field">
  <p class="field-title">Report period</p>
  <div class="date-picker popover" data-mode="range" data-value="2026-03-01/2026-03-15" aria-label="Choose a date range">
    <button class="btn date-picker-trigger" type="button" aria-expanded="false">
      <span class="date-picker-value"></span>
    </button>
    <div class="popover-content date-picker-content">
      <div class="date-picker-layout">
        <div class="date-picker-presets"></div>
        <div class="date-picker-main"><div class="calendar-basic date-picker-calendar"></div></div>
      </div>
    </div>
  </div>
</div>
<script type="module">
  import { Popover, DatePicker } from "@nnavales/ui";
  Popover.init(document);
  DatePicker.init(document);
</script>`],
      [`With limits`, `<div class="field">
  <p class="field-title">Start date</p>
  <div class="date-picker popover" data-mode="single" data-min="2026-01-01" data-max="2026-12-31" data-format="dd/MM/yyyy" aria-label="Choose a start date">
    <button class="btn date-picker-trigger" type="button" aria-expanded="false">
      <span class="date-picker-value"></span>
    </button>
    <div class="popover-content date-picker-content">
      <div class="date-picker-layout">
        <div class="date-picker-main"><div class="calendar-basic date-picker-calendar"></div></div>
      </div>
    </div>
  </div>
</div>
<script type="module">
  import { Popover, DatePicker } from "@nnavales/ui";
  Popover.init(document);
  DatePicker.init(document);
</script>`],
    ],
    react: [
      [`Date range with presets`, `import { DatePicker } from "@nnavales/ui/react";

<DatePicker
  label="Report period"
  mode="range"
  presets
  defaultValue={{ start: "2026-03-01", end: "2026-03-15" }}
/>`],
      [`With limits`, `import { DatePicker } from "@nnavales/ui/react";

<DatePicker
  label="Start date"
  min="2026-01-01"
  max="2026-12-31"
  format="dd/MM/yyyy"
  onValueChange={(detail) => console.log(detail.value)}
/>`],
    ],
    svelte: [
      [`Date range with presets`, `<script>
  import { DatePicker } from "@nnavales/ui/svelte";
</script>

<DatePicker
  label="Report period"
  mode="range"
  presets
  defaultValue={{ start: "2026-03-01", end: "2026-03-15" }}
/>`],
      [`With limits`, `<script>
  import { DatePicker } from "@nnavales/ui/svelte";
</script>

<DatePicker
  label="Start date"
  min="2026-01-01"
  max="2026-12-31"
  format="dd/MM/yyyy"
  onValueChange={(detail) => console.log(detail.value)}
/>`],
    ],
  },
};
