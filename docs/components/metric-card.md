# MetricCard

Metric summary card. Click handling is delegated by the engine, so
dynamically rendered action buttons keep working.

## When to use

- Use MetricCard to show one key number with a label, trend, and optional actions.
- Use it on dashboards and overview pages.

## When not to use

- Do not use MetricCard as a generic content card. Use Card instead.
- Do not show a trend without a period or context label.

## Minimal usage

### Vanilla

```html
<div class="metric-card">
  <div class="metric-card-header">
    <span class="metric-card-title">Revenue</span>
  </div>
  <div class="metric-card-value">$12,400</div>
  <div class="metric-card-change"><span>+12%</span><span class="metric-card-change-label">this month</span></div>
  <div class="metric-card-footer"><span class="caption">Updated 2 minutes ago</span></div>
</div>
```

### React

```tsx
import { MetricCard } from "@nnavales/ui/react";

<MetricCard
  title="Revenue"
  value="$12,400"
  change="+12%"
  changeLabel="this month"
  trend="up"
  footer="Updated 2 minutes ago"
/>
```

### Svelte

```svelte
<script>
  import { MetricCard } from "@nnavales/ui/svelte";
</script>

<MetricCard
  title="Revenue"
  value="$12,400"
  change="+12%"
  changeLabel="this month"
  trend="up"
  footer="Updated 2 minutes ago"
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

### React

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `title` (required) | Slot | `ReactNode` | - | Card title. |
| `value` (required) | Slot | `ReactNode` | - | Main metric value. |
| `trend` | Prop | `"up" \| "down"` | - | Visual trend for the change. Values: up, down. |
| `footerSeparated` | Prop | `boolean` | `false` | Shows a separator line above the footer. |
| `inverse` | Prop | `boolean` | `false` | Inverts trend colors. |
| `size` | Prop | `"sm"` | - | Compact size. Values: sm. |
| `actions` | Slot | `ReactNode` | - | Header action controls. |
| `change` | Slot | `ReactNode` | - | Delta value shown in the trend badge. |
| `changeLabel` | Slot | `ReactNode` | - | Context text next to the change badge. |
| `footer` | Slot | `ReactNode` | - | Footer content. |
| `icon` | Slot | `ReactNode` | - | Optional icon shown in the header. |
| `className` | Prop | `string` | - | Additional CSS classes. |

### Svelte

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `title` (required) | Slot | `Snippet` | - | Card title. |
| `value` (required) | Slot | `Snippet` | - | Main metric value. |
| `trend` | Prop | `"up" \| "down"` | - | Visual trend for the change. Values: up, down. |
| `inverse` | Prop | `boolean` | `false` | Inverts trend colors. |
| `size` | Prop | `"sm"` | - | Compact size. Values: sm. |
| `actions` | Slot | `Snippet` | - | Header action controls. |
| `change` | Slot | `Snippet` | - | Delta value shown in the trend badge. |
| `changeLabel` | Slot | `Snippet` | - | Context text next to the change badge. |
| `footer` | Slot | `Snippet` | - | Footer content. |
| `icon` | Slot | `Snippet` | - | Optional icon shown in the header. |
| `class` | Prop | `string` | - | Additional CSS classes. |

### CSS classes

| Class | Kind | Description |
| --- | --- | --- |
| `.metric-card` | Base | Metric summary card. |
| `.metric-card-sm` | Size | Small size. |
| `.metric-card-actions` | Part | Actions part of MetricCard. |
| `.metric-card-change` | Part | Change part of MetricCard. |
| `.metric-card-change-label` | Part | Change label part of MetricCard. |
| `.metric-card-dot` | Part | Dot part of MetricCard. |
| `.metric-card-footer` | Part | Footer part of MetricCard. |
| `.metric-card-header` | Part | Header part of MetricCard. |
| `.metric-card-icon` | Part | Icon element. |
| `.metric-card-title` | Part | Title part of MetricCard. |
| `.metric-card-value` | Part | Value part of MetricCard. |

## Examples

### Vanilla

#### Downward trend with action

```html
<div class="metric-card">
  <div class="metric-card-header">
    <span class="metric-card-title">Churn</span>
    <span class="metric-card-actions"><button class="btn btn-icon" type="button" data-action="info" aria-label="Info">i</button></span>
  </div>
  <div class="metric-card-value">2.4%</div>
  <div class="metric-card-change"><span>-0.6%</span><span class="metric-card-change-label">vs last month</span></div>
</div>
```

#### Clickable card

```html
<div class="metric-card metric-card-sm" data-action="open">
  <div class="metric-card-header">
    <span class="metric-card-dot" aria-hidden="true"></span>
    <span class="metric-card-title">Open tickets</span>
  </div>
  <div class="metric-card-value">38</div>
</div>
```

### React

#### Downward trend with action

```tsx
import { Button, MetricCard } from "@nnavales/ui/react";

<MetricCard
  title="Churn"
  value="2.4%"
  change="-0.6%"
  changeLabel="vs last month"
  trend="down"
  inverse
  actions={<Button variant="ghost" icon aria-label="Info">i</Button>}
/>
```

#### Small card

```tsx
import { MetricCard } from "@nnavales/ui/react";

<MetricCard size="sm" title="Open tickets" value="38" footerSeparated footer="Assigned to you" />
```

### Svelte

#### Downward trend with action

```svelte
<script>
  import { Button, MetricCard } from "@nnavales/ui/svelte";
</script>

<MetricCard
  title="Churn"
  value="2.4%"
  change="-0.6%"
  changeLabel="vs last month"
  trend="down"
  inverse
>
  {#snippet actions()}
    <Button variant="ghost" icon aria-label="Info">i</Button>
  {/snippet}
</MetricCard>
```

#### Small card

```svelte
<script>
  import { MetricCard } from "@nnavales/ui/svelte";
</script>

<MetricCard size="sm" title="Open tickets" value="38" footerSeparated footer="Assigned to you" />
```
