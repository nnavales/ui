# Mermaid

Diagram rendered lazily by the engine's bundled renderer. The source text stays visible until the diagram replaces it,
and also on the server and on failure. Changing `source`
re-renders through the engine controller.

## When to use

- Use Mermaid to render a diagram from Mermaid source text in documentation.
- Use it for flow charts, sequence diagrams, and architecture sketches.

## When not to use

- Do not use Mermaid for an interactive diagram. Render an SVG or canvas component instead.
- Do not use Mermaid for a simple icon or illustration.

## Minimal usage

### Vanilla

```html
<div class="mermaid" aria-label="Deploy flow">
  <pre class="mermaid-source">graph TD; A--Build--&gt;B; B--Deploy--&gt;C;</pre>
  <div class="mermaid-render"></div>
</div>
<script type="module">
  import { Mermaid } from "@nnavales/ui";
  Mermaid.init(document);
</script>
```

### React

```tsx
import { Mermaid } from "@nnavales/ui/react";

<Mermaid source="graph TD; A-->B; B-->C;" />
```

### Svelte

```svelte
<script>
  import { Mermaid } from "@nnavales/ui/svelte";
</script>

<Mermaid source="graph TD; A-->B; B-->C;" />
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
| `source` (required) | Prop | `string` | - | Mermaid diagram source. |
| `className` | Prop | `string` | - | Additional CSS classes. |

### Svelte

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `source` (required) | Prop | `string` | - | Mermaid diagram source. |
| `class` | Prop | `string` | - | Additional CSS classes. |

### CSS classes

| Class | Kind | Description |
| --- | --- | --- |
| `.mermaid` | Base | Diagram rendered lazily by the engine's bundled renderer. |
| `.mermaid-render` | Part | Render part of Mermaid. |
| `.mermaid-source` | Part | Source part of Mermaid. |

### Data attributes

| Attribute | Values | Default |
| --- | --- | --- |
| `data-theme` | - | - |

## Examples

### Vanilla

#### Sequence diagram

```html
<div class="mermaid" aria-label="Sign in flow">
  <pre class="mermaid-source">sequenceDiagram
    User->>App: Submit email
    App->>API: Verify user
    API-->>App: Token
    App-->>User: Open dashboard</pre>
  <div class="mermaid-render"></div>
</div>
<script type="module">
  import { Mermaid } from "@nnavales/ui";
  Mermaid.init(document);
</script>
```

#### Explicit theme

```html
<div class="mermaid" data-theme="dark" aria-label="Data flow">
  <pre class="mermaid-source">graph LR; A--Collect--&gt;B; B--Store--&gt;C;</pre>
  <div class="mermaid-render"></div>
</div>
<script type="module">
  import { Mermaid } from "@nnavales/ui";
  Mermaid.init(document);
</script>
```

### React

#### Sequence diagram

```tsx
import { Mermaid } from "@nnavales/ui/react";

<Mermaid source={"sequenceDiagram
User->>App: Submit email
App->>API: Verify user
API-->>App: Token"} />
```

#### Explicit theme

```tsx
import { Mermaid } from "@nnavales/ui/react";

<Mermaid data-theme="dark" source="graph LR; A-->B; B-->C;" />
```

### Svelte

#### Sequence diagram

```svelte
<script>
  import { Mermaid } from "@nnavales/ui/svelte";
</script>

<Mermaid source={"sequenceDiagram
User->>App: Submit email
App->>API: Verify user
API-->>App: Token"} />
```

#### Explicit theme

```svelte
<script>
  import { Mermaid } from "@nnavales/ui/svelte";
</script>

<Mermaid data-theme="dark" source="graph LR; A-->B; B-->C;" />
```
