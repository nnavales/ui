# Spacer

Flexible empty space for flex layouts. It pushes siblings apart inside a Cluster.

## When to use

- Use Spacer to push siblings apart inside Cluster or another flex row.
- Use it to keep one action at the end of a toolbar while the title stays at the start.

## When not to use

- Do not use Spacer as a page layout gap. Use Stack, Grid, or padding tokens.
- Do not place Spacer outside a flex container. It has no effect there.

## Minimal usage

### Vanilla

```html
<div class="cluster">
  <span>Title</span>
  <span class="spacer"></span>
  <button class="btn">Action</button>
</div>
```

### React

```tsx
import { Cluster, Spacer, Button } from "@nnavales/ui/react";

<Cluster>
  <span>Title</span>
  <Spacer />
  <Button>Action</Button>
</Cluster>
```

### Svelte

```svelte
<script>
  import { Cluster, Spacer, Button } from "@nnavales/ui/svelte";
</script>

<Cluster>
  <span>Title</span>
  <Spacer />
  <Button>Action</Button>
</Cluster>
```

## API

### Vanilla

This component has no vanilla methods or options. Use the CSS classes, attributes, and variables below.

### React

No framework-specific props, slots, events, or subcomponents.

### Svelte

No framework-specific props, slots, events, or subcomponents.

### CSS classes

| Class | Kind | Description |
| --- | --- | --- |
| `.spacer` | Base | Flexible empty space for flex layouts. |

## Examples

### Vanilla

#### Header actions

```html
<div class="cluster">
  <h2>Team members</h2>
  <span class="spacer"></span>
  <button class="btn btn-action">Invite</button>
</div>
```

#### Row between values

```html
<div class="cluster">
  <span>Total</span>
  <span class="spacer"></span>
  <strong>$240.00</strong>
</div>
```

### React

#### Header actions

```tsx
import { Button, Cluster, Spacer } from "@nnavales/ui/react";

<Cluster>
  <h2>Team members</h2>
  <Spacer />
  <Button variant="action">Invite</Button>
</Cluster>
```

#### Row between values

```tsx
import { Cluster, Spacer } from "@nnavales/ui/react";

<Cluster>
  <span>Total</span>
  <Spacer />
  <strong>$240.00</strong>
</Cluster>
```

### Svelte

#### Header actions

```svelte
<script>
  import { Button, Cluster, Spacer } from "@nnavales/ui/svelte";
</script>

<Cluster>
  <h2>Team members</h2>
  <Spacer />
  <Button variant="action">Invite</Button>
</Cluster>
```

#### Row between values

```svelte
<script>
  import { Cluster, Spacer } from "@nnavales/ui/svelte";
</script>

<Cluster>
  <span>Total</span>
  <Spacer />
  <strong>$240.00</strong>
</Cluster>
```
