import { forwardRef, useRef } from "react";
import type { HTMLAttributes } from "react";
import { Mermaid as MermaidEngine } from "../../../system/dist/esm/components/mermaid/mermaid.js";
import type { MermaidController } from "../../../system/dist/esm/components/mermaid/mermaid.js";
import type { ElementController } from "../../../system/dist/esm/internal/component.js";
import { cx, useIsomorphicLayoutEffect, useUiComponent } from "./internal.js";

export type { MermaidController };

export type MermaidProps = Omit<HTMLAttributes<HTMLDivElement>, "className"> & {
  source: string;
  className?: string;
};

/**
 * Diagram rendered lazily by the engine's bundled renderer.
 * The source text stays visible until the diagram replaces it,
 * and also on the server and on failure. Changing `source`
 * re-renders through the engine controller. The ref exposes it.
 */
export const Mermaid = forwardRef<
  ElementController<MermaidController, HTMLElement>,
  MermaidProps
>(function Mermaid({ source, className, ...rest }, ref) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<ElementController<MermaidController, HTMLElement> | null>(null);
  const firstRenderRef = useRef(true);

  useUiComponent(hostRef, MermaidEngine, {
    controllerRef: ref ?? undefined,
    onController: (controller) => {
      controllerRef.current = controller ?? null;
    },
  });

  useIsomorphicLayoutEffect(() => {
    if (firstRenderRef.current) {
      firstRenderRef.current = false;
      return;
    }
    if (!source) return;
    void controllerRef.current?.render();
  }, [source]);

  return (
    <div ref={hostRef} className={cx("mermaid", className)} {...rest}>
      <pre className="mermaid-source">{source}</pre>
      <div className="mermaid-render" />
    </div>
  );
});
