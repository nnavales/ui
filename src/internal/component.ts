import { createRegistry, findAll } from "./dom.js";

export type ComponentController = {
  destroy(): void;
};

export type ComponentApi<TElement extends HTMLElement, TController extends ComponentController> = {
  init(root?: ParentNode): TController[];
  of(element: Element | null | undefined): TController | undefined;
  destroy(root?: ParentNode): void;
};

export const createComponent = <TElement extends HTMLElement, TController extends ComponentController>(
  selector: string,
  mount: (element: TElement) => TController,
): ComponentApi<TElement, TController> => {
  const { ready, controllers } = createRegistry<TController>();
  const teardowns = new WeakMap<Element, () => void>();

  const destroyElement = (element: Element): void => {
    const teardown = teardowns.get(element);
    ready.delete(element);
    controllers.delete(element);
    teardowns.delete(element);
    teardown?.();
  };

  return {
    init(root = document): TController[] {
      const elements = findAll<TElement>(root, selector);
      for (const element of elements) {
        if (ready.has(element)) continue;
        ready.add(element);
        try {
          const mounted = mount(element);
          const controller = { ...mounted, destroy: () => destroyElement(element) };
          controllers.set(element, controller);
          teardowns.set(element, () => mounted.destroy());
        } catch (error) {
          ready.delete(element);
          controllers.delete(element);
          teardowns.delete(element);
          throw error;
        }
      }
      return elements
        .map((element) => controllers.get(element))
        .filter((controller): controller is TController => controller !== undefined);
    },

    of(element: Element | null | undefined): TController | undefined {
      return element ? controllers.get(element) : undefined;
    },

    destroy(root = document): void {
      for (const element of findAll(root, selector)) destroyElement(element);
    },
  };
};
