import { createRegistry, findAll } from "./dom.js";

export type ComponentController = {
  destroy(): void;
};

export type ElementController<
  TController extends ComponentController,
  TElement extends HTMLElement = HTMLElement,
> = TController & {
  element: TElement;
};

export type ValueController<T> = {
  getValue(): T;
  setValue(value: T): void;
};

export type OpenableController = {
  open(): void;
  close(): void;
  toggle(): void;
  isOpen(): boolean;
};

export type ComponentApi<TElement extends HTMLElement, TController extends ComponentController> = {
  init(root?: ParentNode): ElementController<TController, TElement>[];
  of(element: Element | null | undefined): ElementController<TController, TElement> | undefined;
  destroy(root?: ParentNode): void;
};

export const createComponent = <TElement extends HTMLElement, TController extends ComponentController>(
  selector: string,
  mount: (element: TElement) => TController,
): ComponentApi<TElement, TController> => {
  const { ready, controllers } = createRegistry<ElementController<TController, TElement>>();
  const teardowns = new WeakMap<Element, () => void>();

  const destroyElement = (element: Element): void => {
    const teardown = teardowns.get(element);
    ready.delete(element);
    controllers.delete(element);
    teardowns.delete(element);
    teardown?.();
  };

  return {
    init(root = document): ElementController<TController, TElement>[] {
      const elements = findAll<TElement>(root, selector);
      for (const element of elements) {
        if (ready.has(element)) continue;
        ready.add(element);
        try {
          const mounted = mount(element);
          const controller = Object.defineProperties(
            {},
            {
              ...Object.getOwnPropertyDescriptors(mounted),
              element: { value: element, enumerable: true, configurable: true, writable: true },
              destroy: { value: () => destroyElement(element), enumerable: true, configurable: true, writable: true },
            },
          ) as ElementController<TController, TElement>;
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
        .filter((controller): controller is ElementController<TController, TElement> => controller !== undefined);
    },

    of(element: Element | null | undefined): ElementController<TController, TElement> | undefined {
      let node: Element | null = element ?? null;
      while (node) {
        const controller = controllers.get(node);
        if (controller) return controller;
        node = node.parentElement;
      }
      return undefined;
    },

    destroy(root = document): void {
      for (const element of findAll(root, selector)) destroyElement(element);
    },
  };
};
