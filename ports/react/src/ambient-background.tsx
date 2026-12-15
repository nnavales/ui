import { forwardRef, useRef } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { AmbientBackground as AmbientBackgroundEngine } from "../../../system/dist/esm/components/ambient-background/ambient-background.js";
import type {
  AmbientBackgroundOptions,
  AmbientComponent,
  AmbientHost,
} from "../../../system/dist/esm/components/ambient-background/ambient-background.js";
import type { ElementController } from "../../../system/dist/esm/internal/component.js";
import { cx, useIsomorphicLayoutEffect, useUiComponent } from "./internal.js";

export type { AmbientBackgroundOptions, AmbientComponent, AmbientHost };

export type AmbientBackgroundProps = Omit<
  HTMLAttributes<HTMLElement>,
  "className"
> & {
  accent?: string | null;
  className?: string;
  children?: ReactNode;
};

/**
 * Animated shader and grid backdrop layers prepended by the engine
 * to this section host. Children render above the layers. Accent
 * changes are pushed through the controller without remounting.
 * The ref exposes the engine controller.
 */
export const AmbientBackground = forwardRef<
  ElementController<AmbientComponent, HTMLElement>,
  AmbientBackgroundProps
>(function AmbientBackground({ accent, className, children, ...rest }, ref) {
  const hostRef = useRef<HTMLElement | null>(null);
  const controllerRef = useRef<ElementController<AmbientComponent, HTMLElement> | null>(null);

  useUiComponent(hostRef, AmbientBackgroundEngine, {
    controllerRef: ref ?? undefined,
    onController: (controller) => {
      controllerRef.current = controller ?? null;
    },
  });

  useIsomorphicLayoutEffect(() => {
    if (accent !== undefined) controllerRef.current?.setAccent(accent);
  }, [accent]);

  return (
    <section
      ref={hostRef}
      className={cx("hero", className)}
      data-accent={accent ?? undefined}
      {...rest}
    >
      {children}
    </section>
  );
});
