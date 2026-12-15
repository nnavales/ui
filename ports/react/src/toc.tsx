import { forwardRef, useRef } from "react";
import type { HTMLAttributes } from "react";
import { Toc as TocEngine } from "../../../system/dist/esm/components/toc/toc.js";
import type { TocController } from "../../../system/dist/esm/components/toc/toc.js";
import type { ElementController } from "../../../system/dist/esm/internal/component.js";
import { cx, useUiComponent } from "./internal.js";

export type { TocController };

export type TocItem = {
  id: string;
  label: string;
};

export type TocProps = Omit<HTMLAttributes<HTMLElement>, "className"> & {
  items: readonly TocItem[];
  title?: string;
  className?: string;
};

/**
 * Scroll-spy table of contents. The engine marks the link whose
 * section is in view with aria-current.
 */
export const Toc = forwardRef<ElementController<TocController, HTMLElement>, TocProps>(
  function Toc({ items, title = "On this page", className, ...rest }, ref) {
    const hostRef = useRef<HTMLElement | null>(null);

    useUiComponent(hostRef, TocEngine, { controllerRef: ref ?? undefined });

    return (
      <nav
        ref={hostRef}
        className={cx("toc", className)}
        aria-label={title}
        {...rest}
      >
        <p className="toc-title">{title}</p>
        <ul className="toc-list">
          {items.map((item) => (
            <li key={item.id}>
              <a className="toc-link" href={`#${item.id}`}>
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    );
  },
);
