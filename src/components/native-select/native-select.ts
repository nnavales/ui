import { createComponent, type ComponentController } from "../../internal/component.js";

const initialized = new WeakSet<HTMLElement>();

export const NativeSelect = createComponent<HTMLElement, ComponentController>(
  ".native-select-wrapper, .native-select",
  (el) => {
    let wrapper: HTMLElement;

    if (el instanceof HTMLSelectElement) {
      wrapper = (el.closest(".native-select-wrapper") as HTMLElement | null) ?? (() => {
        const next = document.createElement("div");
        next.className = "native-select-wrapper";
        el.parentNode?.insertBefore(next, el);
        next.append(el);
        return next;
      })();
    } else {
      wrapper = el;
    }

    if (initialized.has(wrapper)) return { destroy: () => {} };
    initialized.add(wrapper);

    return {
      destroy() {
        initialized.delete(wrapper);
      },
    };
  },
);
