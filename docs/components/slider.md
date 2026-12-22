# Slider

Slider whose track, fill and thumbs are built by the engine inside
an empty host. Pass one value for a single thumb, or an array for a range (multiple thumbs).

## When to use

- Use Slider to pick a number or a range from a continuous scale.
- Pass one value for a single thumb, or an array for a range.

## When not to use

- Do not use Slider for an exact value that users must type. Pair it with Input instead.
- Do not use Slider for a small set of named options. Use ToggleGroup or Radio instead.

## Minimal usage

### Vanilla

```html
<label class="label" for="volume">Volume</label>
<div class="slider" id="volume" aria-label="Volume" data-value="35"></div>
<script type="module">
  import { Slider } from "@nnavales/ui";
  Slider.init(document);
</script>
```

### React

```tsx
import { Label, Slider } from "@nnavales/ui/react";

<Label htmlFor="volume">Volume</Label>
<Slider id="volume" aria-label="Volume" defaultValue={35} />
```

### Svelte

```svelte
<script>
  import { Label, Slider } from "@nnavales/ui/svelte";
</script>

<Label htmlFor="volume">Volume</Label>
<Slider id="volume" aria-label="Volume" defaultValue={35} />
```

## API

### Vanilla

#### Methods

| Method | Signature | Description |
| --- | --- | --- |
| `init` | `(root?: ParentNode) => ElementController<TController, TElement>[]` | Initializes component instances inside a root. |
| `of` | `(element: Element \| null \| undefined) => ElementController<TController, TElement> \| undefined` | Returns the controller attached to an element. |
| `destroy` | `(root?: ParentNode) => void` | Destroys component instances inside a root. |

#### Events

| Event | Description |
| --- | --- |
| `sliderchange` | Custom event dispatched from the component element. |

### React

#### Props and events

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | Prop | `number \| readonly number[]` | - | Controlled value. One number per thumb; use an array for a range. Values can be decimals. |
| `defaultValue` | Prop | `number \| readonly number[]` | - | Initial value when uncontrolled. |
| `onValueChange` | Event | `(detail: SliderChangeDetail) => void` | - | Fires when the selected value changes. |
| `min` | Prop | `number` | `0` | Minimum allowed value. |
| `max` | Prop | `number` | `100` | Maximum allowed value. |
| `step` | Prop | `number` | - | Step increment. When set, values snap to this interval. |
| `orientation` | Prop | `"horizontal" \| "vertical"` | `"horizontal"` | Layout orientation. Values: horizontal, vertical. |
| `disabled` | Prop | `boolean` | `false` | Disables interaction. |
| `className` | Prop | `string` | - | Additional CSS classes. |

### Svelte

#### Props and events

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | Prop | `number \| readonly number[]` | - | Controlled value. One number per thumb; use an array for a range. Values can be decimals. |
| `defaultValue` | Prop | `number \| readonly number[]` | - | Initial value when uncontrolled. |
| `onValueChange` | Event | `(detail: SliderChangeDetail) => void` | - | Fires when the selected value changes. |
| `min` | Prop | `number` | `0` | Minimum allowed value. |
| `max` | Prop | `number` | `100` | Maximum allowed value. |
| `step` | Prop | `number` | - | Step increment. When set, values snap to this interval. |
| `orientation` | Prop | `"horizontal" \| "vertical"` | `"horizontal"` | Layout orientation. Values: horizontal, vertical. |
| `disabled` | Prop | `boolean` | `false` | Disables interaction. |
| `class` | Prop | `string` | - | Additional CSS classes. |

### CSS classes

| Class | Kind | Description |
| --- | --- | --- |
| `.slider` | Base | Slider whose track, fill and thumbs are built by the engine inside an empty host. |

### Data attributes

| Attribute | Values | Default |
| --- | --- | --- |
| `aria-disabled` | `false`, `true` | `false` |
| `aria-orientation` | `horizontal`, `vertical` | `horizontal` |
| `data-max` | `number` | `100` |
| `data-min` | `number` | `0` |
| `data-step` | - | - |
| `data-value` | `number` | `0` |

## Examples

### Vanilla

#### Range with two thumbs

```html
<label class="label" for="price-range">Price range</label>
<div class="slider" id="price-range" aria-label="Price range" data-value="20,80"></div>
<script type="module">
  import { Slider } from "@nnavales/ui";
  Slider.init(document);
</script>
```

#### Stepped slider

```html
<label class="label" for="rating">Rating</label>
<div class="slider" id="rating" aria-label="Rating" data-value="4" data-min="0" data-max="10" data-step="1"></div>
<script type="module">
  import { Slider } from "@nnavales/ui";
  Slider.init(document);
</script>
```

### React

#### Range with two thumbs

```tsx
import { Label, Slider } from "@nnavales/ui/react";

<Label htmlFor="price-range">Price range</Label>
<Slider id="price-range" aria-label="Price range" defaultValue={[20, 80]} />
```

#### Stepped and disabled

```tsx
import { Slider } from "@nnavales/ui/react";

<Slider aria-label="Rating" defaultValue={4} min={0} max={10} step={1} />
<Slider aria-label="Locked volume" defaultValue={40} disabled />
```

### Svelte

#### Range with two thumbs

```svelte
<script>
  import { Label, Slider } from "@nnavales/ui/svelte";
</script>

<Label htmlFor="price-range">Price range</Label>
<Slider id="price-range" aria-label="Price range" defaultValue={[20, 80]} />
```

#### Stepped and disabled

```svelte
<script>
  import { Slider } from "@nnavales/ui/svelte";
</script>

<Slider aria-label="Rating" defaultValue={4} min={0} max={10} step={1} />
<Slider aria-label="Locked volume" defaultValue={40} disabled />
```
