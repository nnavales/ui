# DatePicker

Date picker whose trigger, popover and calendar are built by the engine inside an empty container. Structural prop changes rebuild the picker from scratch.

## When to use

- Use DatePicker to let users choose one date or a date range from a calendar popover.
- Use the range mode for reports, bookings, and filters.

## When not to use

- Do not use DatePicker for a free-form date string. Use Input with a date pattern instead.
- Do not use DatePicker when the user only needs a year. Use Select instead.

## Minimal usage

### Vanilla

```html
<div class="field">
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
</script>
```

### React

```tsx
import { DatePicker } from "@nnavales/ui/react";

<DatePicker label="Date" defaultValue="2026-03-12" />
```

### Svelte

```svelte
<script>
  import { DatePicker } from "@nnavales/ui/svelte";
</script>

<DatePicker label="Date" defaultValue="2026-03-12" />
```

## API

### Vanilla

#### Methods

| Method | Signature | Description |
| --- | --- | --- |
| `init` | `(root?: ParentNode) => ComponentController[]` | Initializes component instances inside a root. |
| `of` | `(element: Element \| null \| undefined) => ComponentController \| undefined` | Returns the controller attached to an element. |
| `destroy` | `(root?: ParentNode) => void` | Destroys component instances inside a root. |
| `format` | `(value: Date \| null \| undefined, pattern: string, locale: Language) => string` | Formats a date with the given pattern and locale. |
| `create` | `(options?: DatePickerOptions) => HTMLElement` | Creates a detached element from options. |
| `mount` | `(container: HTMLElement \| null, options?: DatePickerOptions) => DatePickerController \| null` | Mounts a component into a container. |

#### Events

| Event | Description |
| --- | --- |
| `datepickerchange` | Custom event dispatched from the component element. |

### React

#### Props and events

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | Prop | `ValueInput` | - | Controlled value. |
| `defaultValue` | Prop | `ValueInput` | - | Initial value when uncontrolled. |
| `label` | Prop | `string` | - | Accessible label or visible label text. |
| `onValueChange` | Event | `(detail: PickerValue) => void` | - | Fires when the value changes. |
| `mode` | Prop | `"single" \| "range"` | - | Selection mode. Values: single, range. |
| `format` | Prop | `string` | - | Display format for the selected value. |
| `min` | Prop | `string \| Date \| null` | - | Minimum allowed value. |
| `max` | Prop | `string \| Date \| null` | - | Maximum allowed value. |
| `locale` | Prop | `"en" \| "es"` | - | Locale used for labels and dates. Values: en, es. |
| `presets` | Prop | `boolean` | `true` | Preset choices shown in the picker. |
| `className` | Prop | `string` | - | Additional CSS classes. |

### Svelte

#### Props and events

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | Prop | `ValueInput` | - | Controlled value. |
| `defaultValue` | Prop | `ValueInput` | - | Initial value when uncontrolled. |
| `label` | Prop | `string` | - | Accessible label or visible label text. |
| `onValueChange` | Event | `(detail: PickerValue) => void` | - | Fires when the value changes. |
| `mode` | Prop | `"single" \| "range"` | - | Selection mode. Values: single, range. |
| `format` | Prop | `string` | - | Display format for the selected value. |
| `min` | Prop | `string \| Date \| null` | - | Minimum allowed value. |
| `max` | Prop | `string \| Date \| null` | - | Maximum allowed value. |
| `locale` | Prop | `"en" \| "es"` | - | Locale used for labels and dates. Values: en, es. |
| `presets` | Prop | `boolean` | `true` | Preset choices shown in the picker. |
| `class` | Prop | `string` | - | Additional CSS classes. |

### CSS classes

| Class | Kind | Description |
| --- | --- | --- |
| `.date-picker` | Base | Date picker whose trigger, popover and calendar are built by the engine inside an empty container. |
| `.date-picker-chevron` | Part | Chevron part of DatePicker. |
| `.date-picker-content` | Part | Content part of DatePicker. |
| `.date-picker-layout` | Part | Layout part of DatePicker. |
| `.date-picker-main` | Part | Main part of DatePicker. |
| `.date-picker-preset` | Part | Preset part of DatePicker. |
| `.date-picker-presets` | Part | Presets part of DatePicker. |
| `.date-picker-trigger` | Part | Trigger part of DatePicker. |
| `.date-picker-value` | Part | Value part of DatePicker. |

### Data attributes

| Attribute | Values | Default |
| --- | --- | --- |
| `data-format` | - | `PPP` |
| `data-max` | - | - |
| `data-min` | - | - |
| `data-mode` | `range`, `single` | - |
| `data-value` | - | - |

## Examples

### Vanilla

#### Date range with presets

```html
<div class="field">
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
</script>
```

#### With limits

```html
<div class="field">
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
</script>
```

### React

#### Date range with presets

```tsx
import { DatePicker } from "@nnavales/ui/react";

<DatePicker
  label="Report period"
  mode="range"
  presets
  defaultValue={{ start: "2026-03-01", end: "2026-03-15" }}
/>
```

#### With limits

```tsx
import { DatePicker } from "@nnavales/ui/react";

<DatePicker
  label="Start date"
  min="2026-01-01"
  max="2026-12-31"
  format="dd/MM/yyyy"
  onValueChange={(detail) => console.log(detail.value)}
/>
```

### Svelte

#### Date range with presets

```svelte
<script>
  import { DatePicker } from "@nnavales/ui/svelte";
</script>

<DatePicker
  label="Report period"
  mode="range"
  presets
  defaultValue={{ start: "2026-03-01", end: "2026-03-15" }}
/>
```

#### With limits

```svelte
<script>
  import { DatePicker } from "@nnavales/ui/svelte";
</script>

<DatePicker
  label="Start date"
  min="2026-01-01"
  max="2026-12-31"
  format="dd/MM/yyyy"
  onValueChange={(detail) => console.log(detail.value)}
/>
```
