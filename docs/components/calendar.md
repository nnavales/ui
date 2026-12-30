# Calendar

Calendar fully rendered by the engine inside an empty host. Mount and teardown are owned here rather than through the generic hook: the engine appends its grid element to the host and its destroy does not remove it, so cleanup removes it explicitly.

## When to use

- Use Calendar to select one date from a month grid.
- Use DatePicker when the date field should open in a popover or needs a range.

## When not to use

- Do not use Calendar for a full scheduling grid with events. Build a custom view instead.
- Do not place many Calendars on one page.

## Minimal usage

### Vanilla

```html
<div class="calendar-basic" data-calendar data-value="2026-01-15" aria-label="Choose a date"></div>
<script type="module">
  import { Calendar } from "@nnavales/ui";
  Calendar.init(document);
</script>
```

### React

```tsx
import { Calendar } from "@nnavales/ui/react";

<Calendar defaultValue="2026-01-15" label="Choose a date" />
```

### Svelte

```svelte
<script>
  import { Calendar } from "@nnavales/ui/svelte";
</script>

<Calendar defaultValue="2026-01-15" label="Choose a date" />
```

## API

### Vanilla

#### Methods

| Method | Signature | Description |
| --- | --- | --- |
| `init` | `(root?: ParentNode) => ComponentController[]` | Initializes component instances inside a root. |
| `of` | `(element: Element \| null \| undefined) => ComponentController \| undefined` | Returns the controller attached to an element. |
| `destroy` | `(root?: ParentNode) => void` | Destroys component instances inside a root. |
| `date` | `CalendarDateHelpers` | Date helpers exposed by Calendar. |
| `mount` | `(container: HTMLElement \| null, options?: CalendarSettings) => CalendarController \| null` | Mounts a component into a container. |
| `months` | `Record<Language, string[]>` | Month names used by Calendar. |
| `weekdays` | `Record<Language, string[]>` | Weekday names used by Calendar. |

#### Events

| Event | Description |
| --- | --- |
| `calendarchange` | Custom event dispatched from the component element. |
| `calendarfocusmove` | Custom event dispatched from the component element. |
| `calendarhover` | Custom event dispatched from the component element. |
| `calendarnavigate` | Custom event dispatched from the component element. |

### React

#### Props and events

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | Prop | `string \| null` | - | Controlled selected date key (`YYYY-MM-DD`). |
| `defaultValue` | Prop | `string \| null` | - | Initial value when uncontrolled. |
| `label` | Prop | `string` | - | Accessible label or visible label text. |
| `onChange` | Event | `(detail: CalendarChangeDetail) => void` | - | Fires when the value changes. |
| `min` | Prop | `CalendarDateValue` | - | Minimum allowed value. |
| `max` | Prop | `CalendarDateValue` | - | Maximum allowed value. |
| `locale` | Prop | `CalendarLocale` | - | Locale used for labels and dates. Values: en, es. |
| `className` | Prop | `string` | - | Additional CSS classes. |

### Svelte

#### Props and events

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | Prop | `string \| null` | - | Controlled selected date key (`YYYY-MM-DD`). |
| `defaultValue` | Prop | `string \| null` | - | Initial value when uncontrolled. |
| `label` | Prop | `string` | - | Accessible label or visible label text. |
| `onChange` | Event | `(detail: CalendarChangeDetail) => void` | - | Fires when the value changes. |
| `min` | Prop | `CalendarDateValue` | - | Minimum allowed value. |
| `max` | Prop | `CalendarDateValue` | - | Maximum allowed value. |
| `locale` | Prop | `CalendarLocale` | - | Locale used for labels and dates. Values: en, es. |
| `class` | Prop | `string` | - | Additional CSS classes. |

### CSS classes

| Class | Kind | Description |
| --- | --- | --- |
| `.calendar-basic` | Variant | Basic calendar host variant. |

### Data attributes

| Attribute | Values | Default |
| --- | --- | --- |
| `data-calendar` | `true` | - |
| `data-max` | `YYYY-MM-DD` | - |
| `data-min` | `YYYY-MM-DD` | - |
| `data-value` | `YYYY-MM-DD` | - |

## Examples

### Vanilla

#### Date range limits

```html
<div class="calendar-basic" data-calendar data-min="2026-01-01" data-max="2026-12-31" aria-label="Choose a date"></div>
<script type="module">
  import { Calendar } from "@nnavales/ui";
  Calendar.init(document);
</script>
```

#### Spanish locale

```html
<div class="calendar-basic" data-calendar lang="es" aria-label="Elegir una fecha"></div>
<script type="module">
  import { Calendar } from "@nnavales/ui";
  Calendar.init(document);
</script>
```

### React

#### Date range limits

```tsx
import { Calendar } from "@nnavales/ui/react";

<Calendar min="2026-01-01" max="2026-12-31" label="Choose a date" />
```

#### Spanish locale

```tsx
import { Calendar } from "@nnavales/ui/react";

<Calendar locale="es" label="Elegir una fecha" />
```

### Svelte

#### Date range limits

```svelte
<script>
  import { Calendar } from "@nnavales/ui/svelte";
</script>

<Calendar min="2026-01-01" max="2026-12-31" label="Choose a date" />
```

#### Spanish locale

```svelte
<script>
  import { Calendar } from "@nnavales/ui/svelte";
</script>

<Calendar locale="es" label="Elegir una fecha" />
```
