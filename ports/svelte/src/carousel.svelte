<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";
  import type { ElementController } from "../../../system/dist/esm/internal/component.js";
  import type {
    CarouselChangeDetail,
    CarouselController,
  } from "../../../system/dist/esm/components/carousel/carousel.js";

  export type { CarouselChangeDetail, CarouselController };

  export interface CarouselProps extends Omit<HTMLAttributes, "class" | "style"> {
    /** Controlled index. Synced through the engine when changed. */
    value?: number;
    defaultValue?: number;
    perView?: number;
    spacing?: string;
    previousLabel?: string;
    nextLabel?: string;
    showControls?: boolean;
    /** Aligns the controls row to the end instead of centered. */
    controlsEnd?: boolean;
    showDots?: boolean;
    onValueChange?: (detail: CarouselChangeDetail) => void;
    controller?: ElementController<CarouselController, HTMLElement>;
    class?: string;
  }
</script>

<script lang="ts">
  import { Carousel as CarouselEngine } from "../../../system/dist/esm/components/carousel/carousel.js";
  import { createUiAction, cx } from "./internal.js";

  let {
    value,
    defaultValue,
    perView,
    spacing,
    previousLabel = "Previous slide",
    nextLabel = "Next slide",
    showControls = true,
    controlsEnd = false,
    showDots = true,
    onValueChange,
    controller = $bindable(undefined),
    class: className,
    style,
    children,
    ...rest
  }: CarouselProps = $props();

  const structureKey = $derived(
    `${perView ?? ""}:${spacing ?? ""}:${showControls}:${controlsEnd}:${showDots}`,
  );

  const mount = createUiAction(CarouselEngine);

  $effect(() => {
    if (!controller) return;
    const target = value ?? defaultValue;
    if (target !== undefined && controller.getValue() !== target) {
      controller.setValue(target);
    }
  });

  const mergedStyle = $derived(
    [
      style,
      perView !== undefined ? `--carousel-per-view:${perView}` : null,
      spacing !== undefined ? `--carousel-spacing:${spacing}` : null,
    ]
      .filter(Boolean)
      .join(";"),
  );
</script>

{#key structureKey}
  <div
    class={cx("carousel", className)}
    style={mergedStyle}
    use:mount={{
      events: { carouselchange: onValueChange },
      onController: (c) => {
        controller = c;
      },
      remountKey: structureKey,
    }}
    {...rest}
  >
    <div class="carousel-viewport">
      <div class="carousel-content">
        {@render children?.()}
      </div>
    </div>
    {#if showControls}
      <div class={cx("carousel-controls", controlsEnd && "carousel-controls-end")}>
        <button type="button" class="btn btn-icon carousel-prev" aria-label={previousLabel}></button>
        {#if showDots}
          <div class="carousel-dots"></div>
        {/if}
        <button type="button" class="btn btn-icon carousel-next" aria-label={nextLabel}></button>
      </div>
    {/if}
  </div>
{/key}
