# Carousel

Carousel with engine-owned transform, drag and measurement. Controls and dots are pre-rendered empty so the engine only fills them. Changing slides requires a new key on this component, because the engine snapshots the slide list at mount.

## When to use

- Use Carousel to show a small set of slides or cards one screen at a time.
- Use perView on wide screens to show several items at once.

## When not to use

- Do not use Carousel for essential content that users must see. Keep critical content outside it.
- Do not change slides through data while mounted. Pass a new key to remount.

## Minimal usage

### Vanilla

```html
<div class="carousel" aria-label="Featured work">
  <div class="carousel-viewport">
    <div class="carousel-content">
      <div class="carousel-item"><h3>First slide</h3></div>
      <div class="carousel-item"><h3>Second slide</h3></div>
    </div>
  </div>
  <div class="carousel-controls">
    <button class="btn btn-icon carousel-prev" type="button" aria-label="Previous slide">&lt;</button>
    <div class="carousel-dots"></div>
    <button class="btn btn-icon carousel-next" type="button" aria-label="Next slide">&gt;</button>
  </div>
</div>
<script type="module">
  import { Carousel } from "@nnavales/ui";
  Carousel.init(document);
</script>
```

### React

```tsx
import { Carousel, CarouselItem } from "@nnavales/ui/react";

<Carousel aria-label="Featured work">
  <CarouselItem><h3>First slide</h3></CarouselItem>
  <CarouselItem><h3>Second slide</h3></CarouselItem>
</Carousel>
```

### Svelte

```svelte
<script>
  import { Carousel, CarouselItem } from "@nnavales/ui/svelte";
</script>

<Carousel aria-label="Featured work">
  <CarouselItem><h3>First slide</h3></CarouselItem>
  <CarouselItem><h3>Second slide</h3></CarouselItem>
</Carousel>
```

## API

### Vanilla

#### Methods

| Method | Signature | Description |
| --- | --- | --- |
| `init` | `(root?: ParentNode) => ComponentController[]` | Initializes component instances inside a root. |
| `of` | `(element: Element \| null \| undefined) => ComponentController \| undefined` | Returns the controller attached to an element. |
| `destroy` | `(root?: ParentNode) => void` | Destroys component instances inside a root. |

#### Events

| Event | Description |
| --- | --- |
| `carouselchange` | Custom event dispatched from the component element. |

### React

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | Prop | `number` | - | Controlled index. |
| `defaultValue` | Prop | `number` | - | Initial value when uncontrolled. |
| `onValueChange` | Event | `(detail: CarouselChangeDetail) => void` | - | Fires when the value changes. |
| `perView` | Prop | `number` | - | Number of slides visible at once. |
| `spacing` | Prop | `string` | - | Gap between slides. |
| `previousLabel` | Prop | `string` | `"Previous slide"` | The previousLabel value. |
| `nextLabel` | Prop | `string` | `"Next slide"` | The nextLabel value. |
| `showControls` | Prop | `boolean` | `true` | The showControls value. |
| `controlsEnd` | Prop | `boolean` | `false` | Aligns the controls row to the end instead of centered. |
| `showDots` | Prop | `boolean` | `true` | The showDots value. |
| `children` | Slot | `ReactNode` | - | Slides. |

#### Children and subcomponents

#### CarouselItem

Slide wrapper.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `className` | Prop | `string` | - | Additional CSS classes. |

#### Advanced props and events

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `className` | Prop | `string` | - | Additional CSS classes. |

### Svelte

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | Prop | `number` | - | Controlled index. |
| `defaultValue` | Prop | `number` | - | Initial value when uncontrolled. |
| `onValueChange` | Event | `(detail: CarouselChangeDetail) => void` | - | Fires when the value changes. |
| `perView` | Prop | `number` | - | Number of slides visible at once. |
| `spacing` | Prop | `string` | - | Gap between slides. |
| `previousLabel` | Prop | `string` | `"Previous slide"` | The previousLabel value. |
| `nextLabel` | Prop | `string` | `"Next slide"` | The nextLabel value. |
| `showControls` | Prop | `boolean` | `true` | The showControls value. |
| `controlsEnd` | Prop | `boolean` | `false` | Aligns the controls row to the end instead of centered. |
| `showDots` | Prop | `boolean` | `true` | The showDots value. |
| `children` | Slot | `Snippet` | - | Slides. |

#### Children and subcomponents

#### CarouselItem

Slide wrapper.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `class` | Prop | `string` | - | Additional CSS classes. |

#### Advanced props and events

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `class` | Prop | `string` | - | Additional CSS classes. |

### CSS classes

| Class | Kind | Description |
| --- | --- | --- |
| `.carousel` | Base | Carousel with engine-owned transform, drag and measurement. |
| `.carousel-content` | Part | Content part of Carousel. |
| `.carousel-controls` | Part | Controls part of Carousel. |
| `.carousel-controls-end` | Part | End-aligned layout. |
| `.carousel-dot` | Part | Dot part of Carousel. |
| `.carousel-dots` | Part | Dots part of Carousel. |
| `.carousel-item` | Part | Item part of Carousel. |
| `.carousel-viewport` | Part | Viewport part of Carousel. |

### Data attributes

| Attribute | Values | Default |
| --- | --- | --- |
| `aria-current` | `true` | - |

### CSS variables

| Variable | Value |
| --- | --- |
| `--carousel-per-view` | `1` |
| `--carousel-spacing` | `0px` |
| `--height` | `none` |
| `--width` | `100%` |

- React and Svelte expose `--carousel-per-view` through the `perView` prop.
- React and Svelte expose `--carousel-spacing` through the `spacing` prop.

## Examples

### Vanilla

#### Three items per view

```html
<div class="carousel" aria-label="Product highlights" style="--carousel-per-view: 3; --carousel-spacing: var(--spacing-2)">
  <div class="carousel-viewport">
    <div class="carousel-content">
      <div class="carousel-item"><h3>Fast</h3></div>
      <div class="carousel-item"><h3>Small</h3></div>
      <div class="carousel-item"><h3>Accessible</h3></div>
    </div>
  </div>
  <div class="carousel-controls carousel-controls-end">
    <button class="btn btn-icon carousel-prev" type="button" aria-label="Previous slide">&lt;</button>
    <button class="btn btn-icon carousel-next" type="button" aria-label="Next slide">&gt;</button>
  </div>
</div>
<script type="module">
  import { Carousel } from "@nnavales/ui";
  Carousel.init(document);
</script>
```

#### No dots

```html
<div class="carousel" aria-label="Team photos">
  <div class="carousel-viewport">
    <div class="carousel-content">
      <div class="carousel-item"><img src="/team/one.png" alt="Team at work"></div>
      <div class="carousel-item"><img src="/team/two.png" alt="Team planning"></div>
    </div>
  </div>
  <div class="carousel-controls">
    <button class="btn btn-icon carousel-prev" type="button" aria-label="Previous slide">&lt;</button>
    <button class="btn btn-icon carousel-next" type="button" aria-label="Next slide">&gt;</button>
  </div>
</div>
<script type="module">
  import { Carousel } from "@nnavales/ui";
  Carousel.init(document);
</script>
```

### React

#### Three items per view

```tsx
import { Carousel, CarouselItem } from "@nnavales/ui/react";

<Carousel aria-label="Product highlights" perView={3} spacing="var(--spacing-2)" controlsEnd>
  <CarouselItem><h3>Fast</h3></CarouselItem>
  <CarouselItem><h3>Small</h3></CarouselItem>
  <CarouselItem><h3>Accessible</h3></CarouselItem>
</Carousel>
```

#### Controlled index

```tsx
import { useState } from "react";
import { Carousel, CarouselItem } from "@nnavales/ui/react";

export function Slides() {
  const [index, setIndex] = useState(0);
  return (
    <Carousel value={index} onValueChange={(detail) => setIndex(detail.index)} aria-label="Team photos">
      <CarouselItem><img src="/team/one.png" alt="Team at work" /></CarouselItem>
      <CarouselItem><img src="/team/two.png" alt="Team planning" /></CarouselItem>
    </Carousel>
  );
}
```

### Svelte

#### Three items per view

```svelte
<script>
  import { Carousel, CarouselItem } from "@nnavales/ui/svelte";
</script>

<Carousel aria-label="Product highlights" perView={3} spacing="var(--spacing-2)" controlsEnd>
  <CarouselItem><h3>Fast</h3></CarouselItem>
  <CarouselItem><h3>Small</h3></CarouselItem>
  <CarouselItem><h3>Accessible</h3></CarouselItem>
</Carousel>
```

#### No dots

```svelte
<script>
  import { Carousel, CarouselItem } from "@nnavales/ui/svelte";
</script>

<Carousel aria-label="Team photos" showDots={false}>
  <CarouselItem><img src="/team/one.png" alt="Team at work"></CarouselItem>
  <CarouselItem><img src="/team/two.png" alt="Team planning"></CarouselItem>
</Carousel>
```
