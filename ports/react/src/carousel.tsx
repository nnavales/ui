import { forwardRef, useRef } from "react";
import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import { Carousel as CarouselEngine } from "../../../system/dist/esm/components/carousel/carousel.js";
import type {
  CarouselChangeDetail,
  CarouselController,
} from "../../../system/dist/esm/components/carousel/carousel.js";
import type { ElementController } from "../../../system/dist/esm/internal/component.js";
import { cx, useIsomorphicLayoutEffect, useUiComponent } from "./internal.js";

export type { CarouselChangeDetail, CarouselController };

export type CarouselProps = Omit<HTMLAttributes<HTMLDivElement>, "className" | "style"> & {
  /** Slides, each wrapped in an element with class `carousel-item`, for example via `CarouselItem`. */
  children?: ReactNode;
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
  style?: CSSProperties;
  className?: string;
};

/**
 * Carousel with engine-owned transform, drag and measurement.
 * Controls and dots are pre-rendered empty so the engine only fills
 * them. Changing slides requires a new key on this component, because
 * the engine snapshots the slide list at mount. The ref exposes the
 * engine controller.
 */
export const Carousel = forwardRef<
  ElementController<CarouselController, HTMLElement>,
  CarouselProps
>(function Carousel(
  {
    children,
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
    style,
    className,
    ...rest
  },
  ref,
) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<ElementController<CarouselController, HTMLElement> | null>(null);

  const structureKey = `${perView ?? ""}:${spacing ?? ""}:${showControls}:${controlsEnd}:${showDots}`;

  useUiComponent(hostRef, CarouselEngine, {
    events: { carouselchange: onValueChange },
    controllerRef: ref ?? undefined,
    onController: (controller) => {
      controllerRef.current = controller ?? null;
    },
    remountKey: structureKey,
  });

  useIsomorphicLayoutEffect(() => {
    const controller = controllerRef.current;
    if (!controller) return;
    const target = value ?? defaultValue;
    if (target !== undefined && controller.getValue() !== target) {
      controller.setValue(target);
    }
  }, [value, defaultValue]);

  const mergedStyle = {
    ...style,
    ...(perView !== undefined ? { "--carousel-per-view": String(perView) } : {}),
    ...(spacing !== undefined ? { "--carousel-spacing": spacing } : {}),
  } as CSSProperties;

  return (
    <div
      ref={hostRef}
      key={structureKey}
      className={cx("carousel", className)}
      style={mergedStyle}
      {...rest}
    >
      <div className="carousel-viewport">
        <div className="carousel-content">{children}</div>
      </div>
      {showControls ? (
        <div className={cx("carousel-controls", controlsEnd && "carousel-controls-end")}>
          <button type="button" className="btn btn-icon carousel-prev" aria-label={previousLabel} />
          {showDots ? <div className="carousel-dots" /> : null}
          <button type="button" className="btn btn-icon carousel-next" aria-label={nextLabel} />
        </div>
      ) : null}
    </div>
  );
});

export type CarouselItemProps = Omit<HTMLAttributes<HTMLDivElement>, "className"> & {
  className?: string;
  children?: ReactNode;
};

export const CarouselItem = forwardRef<HTMLDivElement, CarouselItemProps>(
  function CarouselItem({ className, children, ...rest }, ref) {
    return (
      <div ref={ref} className={cx("carousel-item", className)} {...rest}>
        {children}
      </div>
    );
  },
);
