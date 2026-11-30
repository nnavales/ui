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

/** Initialize every matching node once, then return all matches. */
export const initOnce = <T extends HTMLElement>(
  root: ParentNode,
  selector: string,
  flag: string,
  build: (node: T) => void,
  accept?: (node: T) => boolean,
): T[] => {
  const nodes = findAll<T>(root, selector);
  for (const node of nodes) {
    if (node.dataset[flag] || (accept && !accept(node))) continue;
    node.dataset[flag] = "true";
    build(node);
  }
  return nodes;
};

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
