# Tabs

Tabs with engine-owned roving tabindex and panel visibility.

## When to use

- Use Tabs to switch between related panels in the same view.
- Keep tab labels short and give the list an accessible label.

## When not to use

- Do not use Tabs for sequential steps. Use a form or a stepper instead.
- Do not hide critical page navigation in Tabs.

## Minimal usage

### Vanilla

```html
<div class="tabs">
  <div class="tabs-list" role="tablist" aria-label="Account sections">
    <button class="tabs-trigger" type="button" role="tab" data-value="overview" aria-selected="true">Overview</button>
    <button class="tabs-trigger" type="button" role="tab" data-value="details" aria-selected="false">Details</button>
  </div>
  <div class="tabs-content" role="tabpanel" data-value="overview"><p>Overview content.</p></div>
  <div class="tabs-content" role="tabpanel" data-value="details"><p>Details content.</p></div>
</div>
<script type="module">
  import { Tabs } from "@nnavales/ui";
  Tabs.init(document);
</script>
```

### React

```tsx
import { Tabs } from "@nnavales/ui/react";

<Tabs
  listLabel="Account sections"
  items={[
    { value: "overview", label: "Overview", content: <p>Overview content.</p> },
    { value: "details", label: "Details", content: <p>Details content.</p> },
  ]}
/>
```

### Svelte

```svelte
<script>
  import { Tabs } from "@nnavales/ui/svelte";
</script>

{#snippet overview()}<p>Overview content.</p>{/snippet}
{#snippet details()}<p>Details content.</p>{/snippet}

<Tabs
  listLabel="Account sections"
  items={[
    { value: "overview", label: "Overview", content: overview },
    { value: "details", label: "Details", content: details },
  ]}
/>
```

## API

### Vanilla

#### Methods

| Method | Signature | Description |
| --- | --- | --- |
| `init` | `(root?: ParentNode) => ElementController<TController, TElement>[]` | Initializes component instances inside a root. |
| `of` | `(element: Element \| null \| undefined) => ElementController<TController, TElement> \| undefined` | Returns the controller attached to an element. |
| `destroy` | `(root?: ParentNode) => void` | Destroys component instances inside a root. |
| `create` | `(options?: TabsOptions) => HTMLElement` | Creates a detached element from options. |
| `mount` | `(container: HTMLElement \| null, options?: TabsOptions) => ElementController<TabsController> \| null` | Mounts a component into a container. |

#### Events

| Event | Description |
| --- | --- |
| `tabschange` | Custom event dispatched from the component element. |

### React

#### Props and events

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `items` (required) | Prop | `readonly TabsItem[]` | - | Tabs to render. Each item: { value, label, content?, count?, disabled? }. |
| `value` | Prop | `string` | - | Controlled active tab value. |
| `defaultValue` | Prop | `string` | - | Initial active tab when uncontrolled. |
| `onValueChange` | Event | `(detail: TabsChangeDetail) => void` | - | Fires when the active tab changes. |
| `listLabel` | Prop | `string` | - | Accessible label for the tab list. |
| `className` | Prop | `string` | - | Additional CSS classes. |

### Svelte

#### Props and events

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `items` (required) | Prop | `readonly TabsItem[]` | - | Tabs to render. Each item: { value, label, content?, count?, disabled? }. |
| `value` | Prop | `string` | - | Controlled active tab value. |
| `defaultValue` | Prop | `string` | - | Initial active tab when uncontrolled. |
| `onValueChange` | Event | `(detail: TabsChangeDetail) => void` | - | Fires when the active tab changes. |
| `listLabel` | Prop | `string` | - | Accessible label for the tab list. |
| `class` | Prop | `string` | - | Additional CSS classes. |

### CSS classes

| Class | Kind | Description |
| --- | --- | --- |
| `.tabs` | Base | Tabs with engine-owned roving tabindex and panel visibility. |
| `.tabs-sm` | Size | Small size. |
| `.tabs-lg` | Size | Large size. |
| `.tabs-content` | Part | Content part of Tabs. |
| `.tabs-count` | Part | Count part of Tabs. |
| `.tabs-indicator` | Part | Indicator part of Tabs. |
| `.tabs-line` | Part | Line part of Tabs. |
| `.tabs-list` | Part | List part of Tabs. |
| `.tabs-trigger` | Part | Trigger part of Tabs. |

### Data attributes

| Attribute | Values | Default |
| --- | --- | --- |
| `data-value` | - | - |

### CSS variables

| Variable | Value |
| --- | --- |
| `--control-h` | `var(--control-height-sm) \| calc(var(--u) * 9)` |

## Examples

### Vanilla

#### Tabs with counts

```html
<div class="tabs tabs-lg">
  <div class="tabs-list tabs-line" role="tablist" aria-label="Inbox">
    <button class="tabs-trigger" type="button" role="tab" data-value="open" aria-selected="true">Open <span class="tabs-count">12</span></button>
    <button class="tabs-trigger" type="button" role="tab" data-value="done" aria-selected="false">Done <span class="tabs-count">84</span></button>
  </div>
  <div class="tabs-content" role="tabpanel" data-value="open"><p>Open conversations.</p></div>
  <div class="tabs-content" role="tabpanel" data-value="done"><p>Closed conversations.</p></div>
</div>
<script type="module">
  import { Tabs } from "@nnavales/ui";
  Tabs.init(document);
</script>
```

#### Disabled tab

```html
<div class="tabs tabs-sm">
  <div class="tabs-list" role="tablist" aria-label="Plan">
    <button class="tabs-trigger" type="button" role="tab" data-value="monthly" aria-selected="true">Monthly</button>
    <button class="tabs-trigger" type="button" role="tab" data-value="yearly" aria-selected="false" disabled>Yearly</button>
  </div>
  <div class="tabs-content" role="tabpanel" data-value="monthly"><p>Monthly billing.</p></div>
  <div class="tabs-content" role="tabpanel" data-value="yearly"><p>Yearly billing.</p></div>
</div>
<script type="module">
  import { Tabs } from "@nnavales/ui";
  Tabs.init(document);
</script>
```

### React

#### Tabs with counts

```tsx
import { Tabs } from "@nnavales/ui/react";

<Tabs
  listLabel="Inbox"
  size="lg"
  items={[
    { value: "open", label: "Open", count: 12, content: <p>Open conversations.</p> },
    { value: "done", label: "Done", count: 84, content: <p>Closed conversations.</p> },
  ]}
/>
```

#### Controlled tabs

```tsx
import { useState } from "react";
import { Tabs } from "@nnavales/ui/react";

export function PlanTabs() {
  const [value, setValue] = useState("monthly");
  return (
    <Tabs
      value={value}
      onValueChange={(detail) => setValue(detail.value)}
      listLabel="Plan"
      items={[
        { value: "monthly", label: "Monthly", content: <p>Monthly billing.</p> },
        { value: "yearly", label: "Yearly", content: <p>Yearly billing.</p> },
      ]}
    />
  );
}
```

### Svelte

#### Tabs with counts

```svelte
<script>
  import { Tabs } from "@nnavales/ui/svelte";
</script>

{#snippet open()}<p>Open conversations.</p>{/snippet}
{#snippet done()}<p>Closed conversations.</p>{/snippet}

<Tabs
  listLabel="Inbox"
  items={[
    { value: "open", label: "Open", count: 12, content: open },
    { value: "done", label: "Done", count: 84, content: done },
  ]}
/>
```

#### Disabled tab

```svelte
<script>
  import { Tabs } from "@nnavales/ui/svelte";
</script>

{#snippet monthly()}<p>Monthly billing.</p>{/snippet}
{#snippet yearly()}<p>Yearly billing.</p>{/snippet}

<Tabs
  listLabel="Plan"
  items={[
    { value: "monthly", label: "Monthly", content: monthly },
    { value: "yearly", label: "Yearly", content: yearly, disabled: true },
  ]}
/>
```
