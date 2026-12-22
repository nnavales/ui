# Calendar

Calendar fully rendered by the engine inside an empty host. Mount and teardown are owned here rather than through the generic
hook: the engine appends its grid element to the host and its
destroy does not remove it, so cleanup removes it explicitly. That keeps StrictMode remounts from stacking duplicate grids.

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
| `init` | `(root?: ParentNode) => ElementController<TController, TElement>[]` | Initializes component instances inside a root. |
| `of` | `(element: Element \| null \| undefined) => ElementController<TController, TElement> \| undefined` | Returns the controller attached to an element. |
| `destroy` | `(root?: ParentNode) => void` | Destroys component instances inside a root. |
| `date` | `typeof date` | Date helpers exposed by Calendar. |
| `mount` | `typeof mount` | Mounts a component into a container. |
| `months` | `typeof MONTHS` | Month names used by Calendar. |
| `weekdays` | `typeof WEEKDAYS` | Weekday names used by Calendar. |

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
| `value` | Prop | `string \| null` | - | Controlled selected date key (`YYYY-MM-DD`). Synced through the engine when changed. |
| `defaultValue` | Prop | `string \| null` | - | Initial value when uncontrolled. |
| `label` | Prop | `string` | - | Accessible name for the calendar. |
| `onChange` | Event | `(detail: { value: Date \| null }) => void` | - | Fires when the selected date changes. |
| `min` | Prop | `CalendarDateValue` | - | Minimum selectable date. |
| `max` | Prop | `CalendarDateValue` | - | Maximum selectable date. |
| `locale` | Prop | `CalendarLocale` | - | Locale for month/day labels. Defaults to document/browser locale. Values: en, es. |
| `className` | Prop | `string` | - | Additional CSS classes. |

### Svelte

#### Props and events

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | Prop | `string \| null` | - | Controlled selected date key (`YYYY-MM-DD`). Synced through the engine when changed. |
| `defaultValue` | Prop | `string \| null` | - | Initial value when uncontrolled. |
| `label` | Prop | `string` | - | Accessible name for the calendar. |
| `onChange` | Event | `(detail: { value: Date \| null }) => void` | - | Fires when the selected date changes. |
| `min` | Prop | `CalendarDateValue` | - | Minimum selectable date. |
| `max` | Prop | `CalendarDateValue` | - | Maximum selectable date. |
| `locale` | Prop | `CalendarLocale` | - | Locale for month/day labels. Defaults to document/browser locale. Values: en, es. |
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
