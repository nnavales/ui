# ScrollArea

Scrollable region. The engine fills in the localized accessible name on mount when none is provided.

## When to use

- Use ScrollArea to contain long content in a bounded region with its own scrollbar.
- Use it for logs, side panels, code lists, and long menus that must not grow the page.

## When not to use

- Do not use ScrollArea on the page root. Use normal document scrolling.
- Do not set both orientations to scroll unless the content really overflows in both axes.

## Minimal usage

### Vanilla

```html
<div class="scroll-area" style="max-height: calc(var(--u) * 40)">
  <p>Scrollable content</p>
</div>
<script type="module">
  import { ScrollArea } from "@nnavales/ui";
  ScrollArea.init(document);
</script>
```

### React

```tsx
import { ScrollArea } from "@nnavales/ui/react";

<ScrollArea style={{ maxHeight: "calc(var(--u) * 40)" }}>
  <p>Scrollable content</p>
</ScrollArea>
```

### Svelte

```svelte
<script>
  import { ScrollArea } from "@nnavales/ui/svelte";
</script>

<ScrollArea style="max-height: calc(var(--u) * 40)">
  <p>Scrollable content</p>
</ScrollArea>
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
| `orientation` | Prop | `"vertical" \| "horizontal"` | `"vertical"` | Layout orientation. Values: vertical, horizontal. |
| `children` | Slot | `ReactNode` | - | Content rendered inside the component. |
| `className` | Prop | `string` | - | Additional CSS classes. |

### Svelte

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `orientation` | Prop | `"vertical" \| "horizontal"` | `"vertical"` | Layout orientation. Values: vertical, horizontal. |
| `children` | Slot | `Snippet` | - | Content rendered inside the component. |
| `class` | Prop | `string` | - | Additional CSS classes. |

### CSS classes

| Class | Kind | Description |
| --- | --- | --- |
| `.scroll-area` | Base | Scrollable region. |

### Data attributes

| Attribute | Values | Default |
| --- | --- | --- |
| `aria-orientation` | `horizontal` | - |

## Examples

### Vanilla

#### Vertical list

```html
<div class="scroll-area" style="max-height: calc(var(--u) * 32)">
  <ul>
    <li>First entry</li>
    <li>Second entry</li>
    <li>Third entry</li>
    <li>Fourth entry</li>
  </ul>
</div>
<script type="module">
  import { ScrollArea } from "@nnavales/ui";
  ScrollArea.init(document);
</script>
```

#### Horizontal row

```html
<div class="scroll-area" aria-orientation="horizontal" style="max-width: calc(var(--u) * 80)">
  <div class="cluster">
    <span class="badge">Alpha</span>
    <span class="badge">Beta</span>
    <span class="badge">Gamma</span>
    <span class="badge">Delta</span>
  </div>
</div>
<script type="module">
  import { ScrollArea } from "@nnavales/ui";
  ScrollArea.init(document);
</script>
```

### React

#### Vertical list

```tsx
import { ScrollArea } from "@nnavales/ui/react";

<ScrollArea style={{ maxHeight: "calc(var(--u) * 32)" }}>
  <ul>
    <li>First entry</li>
    <li>Second entry</li>
    <li>Third entry</li>
    <li>Fourth entry</li>
  </ul>
</ScrollArea>
```

#### Horizontal row

```tsx
import { Badge, Cluster, ScrollArea } from "@nnavales/ui/react";

<ScrollArea orientation="horizontal" style={{ maxWidth: "calc(var(--u) * 80)" }}>
  <Cluster>
    <Badge>Alpha</Badge>
    <Badge>Beta</Badge>
    <Badge>Gamma</Badge>
    <Badge>Delta</Badge>
  </Cluster>
</ScrollArea>
```

### Svelte

#### Vertical list

```svelte
<script>
  import { ScrollArea } from "@nnavales/ui/svelte";
</script>

<ScrollArea style="max-height: calc(var(--u) * 32)">
  <ul>
    <li>First entry</li>
    <li>Second entry</li>
    <li>Third entry</li>
    <li>Fourth entry</li>
  </ul>
</ScrollArea>
```

#### Horizontal row

```svelte
<script>
  import { Badge, Cluster, ScrollArea } from "@nnavales/ui/svelte";
</script>

<ScrollArea orientation="horizontal" style="max-width: calc(var(--u) * 80)">
  <Cluster>
    <Badge>Alpha</Badge>
    <Badge>Beta</Badge>
    <Badge>Gamma</Badge>
    <Badge>Delta</Badge>
  </Cluster>
</ScrollArea>
```
