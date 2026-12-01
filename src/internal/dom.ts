/** Query a subtree including the root element itself. */
export const findAll = <T extends Element = Element>(
  root: ParentNode & { matches?: (selector: string) => boolean },
  selector: string,
): T[] => {
  const self = root.matches?.(selector) ? [root as unknown as T] : [];
  return [...self, ...root.querySelectorAll<T>(selector)];
};

/** Run once the document is ready, now or on DOMContentLoaded. */
export const whenReady = (run: () => void): void => {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", run, { once: true });
  } else {
    run();
  }
};

/** Track initialized elements and their controllers without writing to the DOM. */
export const createRegistry = <T extends object>(): {
  ready: WeakSet<Element>;
  controllers: WeakMap<Element, T>;
} => ({
  ready: new WeakSet<Element>(),
  controllers: new WeakMap<Element, T>(),
});

/** Iterate a registry, pruning hosts that stay detached for over a second. */
export const eachLive = <T extends { host: Element; detachedAt?: number }>(
  instances: Set<T>,
  run: (instance: T) => void,
  onPrune?: (instance: T) => void,
): void => {
  instances.forEach((instance) => {
    if (!instance.host.isConnected) {
      if (!instance.detachedAt) {
        instance.detachedAt = Date.now();
        setTimeout(() => {
          if (!instance.host.isConnected) {
            onPrune?.(instance);
            instances.delete(instance);
          } else instance.detachedAt = 0;
        }, 1000);
      }
      return;
    }
    instance.detachedAt = 0;
    run(instance);
  });
};

/** Dispatch a bubbling custom event with a typed detail payload. */
export const emit = <T>(target: Element, name: string, detail?: T): void => {
  target.dispatchEvent(new CustomEvent<T>(name, { detail, bubbles: true }));
};

/** True when an element is natively disabled or marked aria-disabled="true". */
export const isDisabled = (el: Element): boolean =>
  el.matches(":disabled") || el.getAttribute("aria-disabled") === "true";
