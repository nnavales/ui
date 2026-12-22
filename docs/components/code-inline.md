# CodeInline

CSS-only inline code on a subtle surface.

## When to use

- Use CodeInline to mark a command, file name, token, or short identifier in body text.
- Use it for short inline fragments only.

## When not to use

- Do not use CodeInline for multiline snippets. Use CodeBlock instead.
- Do not use it for emphasis or ordinary prose.

## Minimal usage

### Vanilla

```html
<p>Run <code class="code-inline">npm install @nnavales/ui</code> to add the package.</p>
```

### React

```tsx
import { CodeInline } from "@nnavales/ui/react";

<p>Run <CodeInline>npm install @nnavales/ui</CodeInline> to add the package.</p>
```

### Svelte

```svelte
<script>
  import { CodeInline } from "@nnavales/ui/svelte";
</script>

<p>Run <CodeInline>npm install @nnavales/ui</CodeInline> to add the package.</p>
```

## API

### Vanilla

This component has no vanilla methods or options. Use the CSS classes, attributes, and variables below.

### React

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `children` | Slot | `ReactNode` | - | Content rendered inside the component. |
| `className` | Prop | `string` | - | Additional CSS classes. |

### Svelte

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `children` | Slot | `Snippet` | - | Content rendered inside the component. |
| `class` | Prop | `string` | - | Additional CSS classes. |

### CSS classes

| Class | Kind | Description |
| --- | --- | --- |
| `.code-inline` | Base | CSS-only inline code on a subtle surface. |

### Data attributes

| Attribute | Values | Default |
| --- | --- | --- |
| `data-theme` | `dark` | - |

## Examples

### Vanilla

#### Token name

```html
<p>Set <code class="code-inline">--u</code> to change the base scale.</p>
```

#### File path

```html
<p>Open <code class="code-inline">docs/RULES.md</code> for the full contract.</p>
```

### React

#### Token name

```tsx
import { CodeInline } from "@nnavales/ui/react";

<p>Set <CodeInline>--u</CodeInline> to change the base scale.</p>
```

#### File path

```tsx
import { CodeInline } from "@nnavales/ui/react";

<p>Open <CodeInline>docs/RULES.md</CodeInline> for the full contract.</p>
```

### Svelte

#### Token name

```svelte
<script>
  import { CodeInline } from "@nnavales/ui/svelte";
</script>

<p>Set <CodeInline>--u</CodeInline> to change the base scale.</p>
```

#### File path

```svelte
<script>
  import { CodeInline } from "@nnavales/ui/svelte";
</script>

<p>Open <CodeInline>docs/RULES.md</CodeInline> for the full contract.</p>
```
