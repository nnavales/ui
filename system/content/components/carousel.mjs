export default {
  slug: "carousel",
  when: [
    `Use Carousel to show a small set of slides or cards one screen at a time.`,
    `Use perView on wide screens to show several items at once.`,
  ],
  avoid: [
    `Do not use Carousel for essential content that users must see. Keep critical content outside it.`,
    `Do not change slides through data while mounted. Pass a new key to remount.`,
  ],
  minimal: {
    vanilla: `<div class="carousel" aria-label="Featured work">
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
</script>`,
    react: `import { Carousel, CarouselItem } from "@nnavales/ui/react";

<Carousel aria-label="Featured work">
  <CarouselItem><h3>First slide</h3></CarouselItem>
  <CarouselItem><h3>Second slide</h3></CarouselItem>
</Carousel>`,
    svelte: `<script>
  import { Carousel, CarouselItem } from "@nnavales/ui/svelte";
</script>

<Carousel aria-label="Featured work">
  <CarouselItem><h3>First slide</h3></CarouselItem>
  <CarouselItem><h3>Second slide</h3></CarouselItem>
</Carousel>`,
  },
  examples: {
    vanilla: [
      [`Three items per view`, `<div class="carousel" aria-label="Product highlights" style="--carousel-per-view: 3; --carousel-spacing: var(--spacing-2)">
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
</script>`],
      [`No dots`, `<div class="carousel" aria-label="Team photos">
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
</script>`],
    ],
    react: [
      [`Three items per view`, `import { Carousel, CarouselItem } from "@nnavales/ui/react";

<Carousel aria-label="Product highlights" perView={3} spacing="var(--spacing-2)" controlsEnd>
  <CarouselItem><h3>Fast</h3></CarouselItem>
  <CarouselItem><h3>Small</h3></CarouselItem>
  <CarouselItem><h3>Accessible</h3></CarouselItem>
</Carousel>`],
      [`Controlled index`, `import { useState } from "react";
import { Carousel, CarouselItem } from "@nnavales/ui/react";

export function Slides() {
  const [index, setIndex] = useState(0);
  return (
    <Carousel value={index} onValueChange={(detail) => setIndex(detail.index)} aria-label="Team photos">
      <CarouselItem><img src="/team/one.png" alt="Team at work" /></CarouselItem>
      <CarouselItem><img src="/team/two.png" alt="Team planning" /></CarouselItem>
    </Carousel>
  );
}`],
    ],
    svelte: [
      [`Three items per view`, `<script>
  import { Carousel, CarouselItem } from "@nnavales/ui/svelte";
</script>

<Carousel aria-label="Product highlights" perView={3} spacing="var(--spacing-2)" controlsEnd>
  <CarouselItem><h3>Fast</h3></CarouselItem>
  <CarouselItem><h3>Small</h3></CarouselItem>
  <CarouselItem><h3>Accessible</h3></CarouselItem>
</Carousel>`],
      [`No dots`, `<script>
  import { Carousel, CarouselItem } from "@nnavales/ui/svelte";
</script>

<Carousel aria-label="Team photos" showDots={false}>
  <CarouselItem><img src="/team/one.png" alt="Team at work"></CarouselItem>
  <CarouselItem><img src="/team/two.png" alt="Team planning"></CarouselItem>
</Carousel>`],
    ],
  },
};
