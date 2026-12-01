import { type ComponentApi, createComponent } from "../../internal/component.js";
import { getPeer } from "../../internal/environments.js";
import { findAll } from "../../internal/dom.js";

type ScrollAreaHandle = {
 update(): void;
 destroy(): void;
};

type SimpleBarInstance = {
 getScrollElement(): HTMLElement;
 recalculate(): void;
 unMount(): void;
};

type SimpleBarCtor = new (
 element: Element,
 options: { autoHide: boolean; forceVisible: "x" | "y" },
) => SimpleBarInstance;

// One scrollbar implementation for the whole library. `.scroll-area`
// hosts keep their small controller (aria, update/destroy)
// but the bar itself is always SimpleBar's.
// Fixed/absolute overlay panels are excluded: SimpleBar's wrapper
// (height: 100%) collapses their auto-sized content. They use the shared
// native scrollbar styling instead.
const EXTRA_SIMPLEBAR_SELECTORS = [
 ".sheet", ".sidebar-nav", ".code-block-content",
 ".table", ".attachment-group", ".resizable-panel",
 ".resizable-group .resizable-group",
].join(",");

const extras = new Map<HTMLElement, SimpleBarInstance>();

const scrollArea = createComponent<HTMLElement, ScrollAreaHandle>(".scroll-area", (el) => {
 const SimpleBar = getPeer<SimpleBarCtor>("SimpleBar");
 const horizontal = el.getAttribute("aria-orientation") === "horizontal";
 if (!SimpleBar) return { update: (): void => {}, destroy: (): void => {} };

 // Reuse a SimpleBar already mounted by the extra pass.
 const instance = extras.get(el) ?? (el.dataset.simplebar
 ? null
 : new SimpleBar(el, { autoHide: false, forceVisible: horizontal ? "x" : "y" }));
 if (!instance) return { update: (): void => {}, destroy: (): void => {} };

 const viewport = instance.getScrollElement();
 viewport.tabIndex = 0;
 viewport.setAttribute("role", "region");
 viewport.setAttribute(
 "aria-label",
 el.getAttribute("aria-label") || "Scrollable content",
 );

 const handle: ScrollAreaHandle = {
 update(): void {
 instance.recalculate();
 },
 destroy(): void {
 instance.unMount();
 },
 };
 return handle;
});

const initExtras = (root: ParentNode): void => {
 const SimpleBar = getPeer<SimpleBarCtor>("SimpleBar");
 if (!SimpleBar) return;
 findAll<HTMLElement>(root, EXTRA_SIMPLEBAR_SELECTORS).forEach((el) => {
 if (extras.has(el) || el.dataset.simplebar) return;
 const instance = new SimpleBar(el, { autoHide: false, forceVisible: "y" });
 extras.set(el, instance);
 });
};

const destroyExtras = (root: ParentNode): void => {
 findAll<HTMLElement>(root, EXTRA_SIMPLEBAR_SELECTORS).forEach((el) => {
 const instance = extras.get(el);
 if (!instance) return;
 instance.unMount();
 extras.delete(el);
 });
};

type ScrollAreaApi = ComponentApi<HTMLElement, ScrollAreaHandle>;

const ScrollArea: ScrollAreaApi = {
 init(root: ParentNode = document): ScrollAreaHandle[] {
 if (!getPeer<SimpleBarCtor>("SimpleBar")) return [];
 initExtras(root);
 return scrollArea.init(root);
 },
 of: scrollArea.of,
 destroy(root: ParentNode = document): void {
 destroyExtras(root);
 scrollArea.destroy(root);
 },
};

export { ScrollArea };
