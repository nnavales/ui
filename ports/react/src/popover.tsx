import { forwardRef, useRef } from "react";
import type { HTMLAttributes, ReactNode, Ref } from "react";
import { Popover as PopoverEngine } from "../../../system/dist/esm/components/popover/popover.js";
import type {
  PopoverChangeDetail,
  PopoverController,
  PopoverVariant,
} from "../../../system/dist/esm/components/popover/popover.js";
import type { ElementController } from "../../../system/dist/esm/internal/component.js";
import { cx, useIsomorphicLayoutEffect, useUiComponent } from "./internal.js";

export type { PopoverChangeDetail, PopoverController, PopoverVariant };

/** Imperative helpers from the engine, for non-JSX construction. Prefer the components in JSX. */
export const createPopover = PopoverEngine.create;
export const mountPopover = PopoverEngine.mount;

export type PopoverSide = "top" | "bottom" | "left" | "right";
export type PopoverAlign = "start" | "center" | "end";

export type PopoverProps = Omit<HTMLAttributes<HTMLDivElement>, "className"> & {
  trigger: ReactNode;
  content: ReactNode;
  side?: PopoverSide;
  align?: PopoverAlign;
  /** Controlled open state. Synced through the engine controller when changed. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (detail: PopoverChangeDetail) => void;
  className?: string;
};

type PopoverRootProps = PopoverProps & { variant: PopoverVariant };

const PopoverRoot = forwardRef<
  ElementController<PopoverController, HTMLElement>,
  PopoverRootProps
>(function PopoverRoot(
  {
    variant,
    trigger,
    content,
    side,
    align,
    open,
    defaultOpen = false,
    onOpenChange,
    className,
    ...rest
  },
  ref,
) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<ElementController<PopoverController, HTMLElement> | null>(null);

  useUiComponent(hostRef, PopoverEngine, {
    events: { popoverchange: onOpenChange },
    controllerRef: ref as Ref<ElementController<PopoverController, HTMLElement>> | undefined,
    onController: (controller) => {
      controllerRef.current = controller ?? null;
    },
    remountKey: `${variant}:${side ?? ""}:${align ?? ""}`,
  });

  useIsomorphicLayoutEffect(() => {
    const controller = controllerRef.current;
    if (!controller) return;
    if (open !== undefined) {
      if (controller.isOpen() !== open) {
        if (open) controller.open();
        else controller.close();
      }
      return;
    }
    if (defaultOpen && !controller.isOpen()) {
      controller.open();
    }
  }, [open, defaultOpen]);

  return (
    <div
      ref={hostRef}
      className={cx(variant, className)}
      data-side={side}
      data-align={align}
      {...rest}
    >
      {trigger}
      <div className={`${variant}-content`}>{content}</div>
    </div>
  );
});

/** Click-driven popover panel anchored to its trigger. The ref exposes the engine controller. */
export const Popover = forwardRef<ElementController<PopoverController, HTMLElement>, PopoverProps>(
  function Popover(props, ref) {
    return <PopoverRoot ref={ref} variant="popover" {...props} />;
  },
);

export type TooltipProps = PopoverProps;

/** Hover and focus tooltip. The ref exposes the engine controller. */
export const Tooltip = forwardRef<ElementController<PopoverController, HTMLElement>, TooltipProps>(
  function Tooltip(props, ref) {
    return <PopoverRoot ref={ref} variant="tooltip" {...props} />;
  },
);

export type HoverCardProps = PopoverProps;

/** Hover and focus preview card. The ref exposes the engine controller. */
export const HoverCard = forwardRef<
  ElementController<PopoverController, HTMLElement>,
  HoverCardProps
>(function HoverCard(props, ref) {
  return <PopoverRoot ref={ref} variant="hover-card" {...props} />;
});
