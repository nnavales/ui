import { createComponent, type ComponentApi, type ElementController, type OpenableController, type ValueController } from "../../internal/component.js";
import { emit } from "../../internal/dom.js";
import { resolveLocale } from "../../internal/locale.js";
import { t } from "../../internal/i18n.js";
import { Icons } from "../icon/icons.js";

export type SelectItemOptions = {
  value: string;
  label: string;
  selected?: boolean;
  disabled?: boolean;
};

export type SelectOptions = {
  items?: SelectItemOptions[];
  value?: string;
  placeholder?: string;
  label?: string;
  className?: string;
};

export type SelectChangeDetail = { value: string | null };

export type SelectController = OpenableController & ValueController<string | null> & {
  destroy(): void;
};

export type SelectApi = ComponentApi<HTMLElement, SelectController> & {
  create(options?: SelectOptions): HTMLElement;
  mount(container: HTMLElement | null, options?: SelectOptions): ElementController<SelectController> | null;
};

const openSelects = new Map<HTMLElement, () => void>();

let uid = 0;

const targetNode = (event: Event): Node | null => (event.target instanceof Node ? event.target : null);

const component = createComponent<HTMLElement, SelectController>(".select", (select) => {
  let trigger = select.querySelector<HTMLElement>(".select-trigger");
  let valueEl = select.querySelector<HTMLElement>(".select-value");
  const placeholder = select.getAttribute("placeholder") ?? select.getAttribute("data-placeholder") ?? "";
  const label = select.getAttribute("aria-label") || select.getAttribute("data-label") || "";

  if (!trigger) {
    trigger = document.createElement("button");
    trigger.setAttribute("type", "button");
    trigger.className = "select-trigger";
    if (label) trigger.setAttribute("aria-label", label);
    if (valueEl && valueEl.parentElement !== trigger) trigger.appendChild(valueEl);
    if (!valueEl) {
      valueEl = document.createElement("span");
      valueEl.className = "select-value";
      if (!placeholder) valueEl.setAttribute("data-placeholder", "");
      else {
        valueEl.setAttribute("data-placeholder", "");
        valueEl.textContent = placeholder;
      }
      trigger.appendChild(valueEl);
    }
    select.insertBefore(trigger, select.firstChild);
  }

  if (!valueEl) {
    valueEl = document.createElement("span");
    valueEl.className = "select-value";
    if (!placeholder) valueEl.setAttribute("data-placeholder", "");
    else {
      valueEl.setAttribute("data-placeholder", "");
      valueEl.textContent = placeholder;
    }
    trigger.appendChild(valueEl);
  }
  if (!trigger.getAttribute("aria-label") && label) trigger.setAttribute("aria-label", label);

  let content = select.querySelector<HTMLElement>(".select-content");
  if (!content) {
    content = document.createElement("div");
    content.className = "select-content";
    Array.from(select.children).forEach((child) => {
      if (child !== trigger) content!.appendChild(child);
    });
    select.appendChild(content);
  }

  if (select.hasAttribute("disabled") || select.getAttribute("aria-disabled") === "true") {
    trigger.setAttribute("disabled", "");
  }
  if (select.getAttribute("aria-invalid") === "true") {
    trigger.setAttribute("aria-invalid", "true");
  }

  const controller = new AbortController();
  const { signal } = controller;
  const frames: number[] = [];

  // Normalize: ensure items live inside a group (matches React/Svelte structure).
  if (!content.querySelector(".select-group")) {
    const looseItems = Array.from(content.querySelectorAll<HTMLElement>(".select-item")).filter((i) => !i.closest(".select-group"));
    if (looseItems.length) {
      const group = document.createElement("div");
      group.className = "select-group";
      looseItems[0].before(group);
      looseItems.forEach((item) => group.appendChild(item));
    }
  }
  const items = Array.from(content.querySelectorAll<HTMLElement>(".select-item"));
  const groups = Array.from(content.querySelectorAll<HTMLElement>(".select-group"));
  if (trigger.tagName === "BUTTON" && !trigger.getAttribute("type")) trigger.setAttribute("type", "button");
  if (!trigger.querySelector(".select-chevron")) {
    trigger.appendChild(Icons.create("chevronDown", "select-chevron"));
  }
  items.forEach((item) => {
    if (!item.querySelector(".select-check")) {
      item.appendChild(Icons.create("check", "select-check"));
    }
  });
  const searchInput = content.querySelector<HTMLInputElement>(".select-search .input");
  const search = content.querySelector<HTMLElement>(".select-search");
  if (search && !search.querySelector(".select-search-icon")) {
    search.insertBefore(Icons.create("search", "select-search-icon"), search.firstChild);
  }
  const scroll = document.createElement("div");
  scroll.className = "select-scroll";
  Array.from(content.children).forEach((child) => {
    if (child !== search) scroll.appendChild(child);
  });
  content.appendChild(scroll);
  const scrollEl = (): HTMLElement => scroll;
  let pointerHighlight = false;

  const requestFrame = (callback: () => void): void => {
    frames.push(requestAnimationFrame(callback));
  };

  const resetSearch = (): void => {
    if (!searchInput) return;
    searchInput.value = "";
    items.forEach((item) => { item.hidden = false; });
    groups.forEach((group) => { group.hidden = false; });
    const empty = content.querySelector<HTMLElement>(".select-empty");
    if (empty) empty.hidden = true;
  };

  const setHintIcon = (hint: HTMLElement, direction: string): void => {
    hint.setAttribute("data-placement", direction);
    const name = direction === "up" ? "chevronUp" : "chevronDown";
    const existing = hint.querySelector<HTMLElement>("[data-icon], .select-hint-icon");
    const next = Icons.create(name);
    next.removeAttribute("data-icon");
    next.classList.add("select-hint-icon");
    if (existing) existing.replaceWith(next);
    else hint.appendChild(next);
  };

  const updateHint = (): void => {
    let hint = content.querySelector<HTMLElement>(".select-hint");
    const overflow = scrollEl().scrollHeight > scrollEl().clientHeight + 1;

    if (!overflow) {
      if (hint) hint.remove();
      return;
    }

    if (!hint) {
      hint = document.createElement("div");
      hint.className = "select-hint";
      hint.setAttribute("aria-hidden", "true");
      hint.appendChild(Icons.create("chevronDown"));
      content.appendChild(hint);
    }

    const atBottom = scrollEl().scrollTop + scrollEl().clientHeight >= scrollEl().scrollHeight - 1;
    setHintIcon(hint, atBottom ? "up" : "down");
  };

  const applySearch = (): void => {
    if (!searchInput) return;
    const query = searchInput.value.trim().toLowerCase();

    items.forEach((item) => {
      item.hidden = !(item.textContent ?? "").trim().toLowerCase().includes(query);
    });

    groups.forEach((group) => {
      const label = group.querySelector<HTMLElement>(".select-group-label");
      if (label && (label.textContent ?? "").trim().toLowerCase().includes(query)) {
        group.querySelectorAll<HTMLElement>(".select-item").forEach((item) => {
          item.hidden = false;
        });
      }
      group.hidden = !Array.from(group.querySelectorAll<HTMLElement>(".select-item"))
        .some((item) => !item.hidden);
    });

    const visible = items.filter((item) => !item.hidden).length;

    let empty = content.querySelector<HTMLElement>(".select-empty");
    if (!visible) {
      if (!empty) {
        empty = document.createElement("div");
        empty.className = "select-empty";
        scroll.appendChild(empty);
      }
      const lang = resolveLocale(select).language;
      empty.textContent = t("select.noResults", lang);
      empty.hidden = false;
    } else if (empty) {
      empty.hidden = true;
    }

    updateHint();
  };

  const syncTriggerIcon = (item: HTMLElement | undefined): void => {
    trigger.querySelectorAll(":scope > .select-value-icon").forEach((node) => node.remove());
    if (!item) return;
    if (Icons && typeof Icons.hydrate === "function") Icons.hydrate(item);
    const icon = [...item.querySelectorAll("svg")]
      .find((svg) => !svg.closest(".select-check"));
    if (!icon) return;
    const clone = icon.cloneNode(true);
    if (!(clone instanceof Element)) return;
    clone.setAttribute("aria-hidden", "true");
    clone.classList.add("select-value-icon");
    valueEl.before(clone);
  };

  const selectedItem = (): HTMLElement | undefined =>
    items.find((item) => item.getAttribute("aria-selected") === "true");

  const currentValue = (): string | null => {
    const item = selectedItem();
    if (!item) return null;
    return item.dataset.value ?? (item.textContent ?? "").trim();
  };

  const initialPlaceholder = selectedItem() ? "" : (valueEl.textContent ?? "").trim();

  const isOpen = (): boolean => select.hasAttribute("data-open");

  const applySelection = (item: HTMLElement, fireEvent = true): void => {
    items.forEach((entry) => entry.setAttribute("aria-selected", "false"));
    item.setAttribute("aria-selected", "true");
    valueEl.textContent = (item.textContent ?? "").trim();
    valueEl.removeAttribute("data-placeholder");
    syncTriggerIcon(item);
    if (fireEvent) {
      emit(select, "selectchange", { value: currentValue() } satisfies SelectChangeDetail);
    }
  };

  const clearSelection = (): void => {
    items.forEach((entry) => entry.setAttribute("aria-selected", "false"));
    valueEl.textContent = initialPlaceholder;
    valueEl.setAttribute("data-placeholder", "");
    syncTriggerIcon(undefined);
    emit(select, "selectchange", { value: null } satisfies SelectChangeDetail);
  };

  const setValue = (value: string | null): void => {
    if (value == null) {
      clearSelection();
      close();
      return;
    }
    const item = items.find((entry) =>
      (entry.dataset.value ?? (entry.textContent ?? "").trim()) === value
    );
    if (!item) return;
    applySelection(item);
    close();
  };

  const highlight = (index: number): void => {
    items.forEach((item, i) => {
      if (i === index) {
        item.setAttribute("data-highlighted", "");
        trigger.setAttribute("aria-activedescendant", item.id);
      } else item.removeAttribute("data-highlighted");
    });
    if (index < 0) trigger.removeAttribute("aria-activedescendant");
  };

  const highlightSelected = (): void => {
    const visible = items.filter((item) => !item.hidden);
    const selected = selectedItem();
    if (selected && !selected.hidden) {
      highlight(items.indexOf(selected));
      return;
    }
    highlight(visible.length ? items.indexOf(visible[0]) : -1);
  };

  const close = (): void => {
    if (!isOpen()) return;
    select.removeAttribute("data-open");
    trigger.setAttribute("aria-expanded", "false");
    items.forEach((item) => item.removeAttribute("data-highlighted"));
    trigger.removeAttribute("aria-activedescendant");
    pointerHighlight = false;
    scrollEl().scrollTop = 0;
    resetSearch();
  };

  const open = (): void => {
    if (isOpen()) return;
    openSelects.forEach((closeOther, el) => {
      if (el !== select && el.isConnected) closeOther();
    });
    select.setAttribute("data-open", "");
    trigger.setAttribute("aria-expanded", "true");
    highlightSelected();
    requestFrame(() => {
      if (!isOpen()) return;
      scrollEl().scrollTop = 0;
      highlightSelected();
      const selected = selectedItem();
      if (selected && !selected.hidden) {
        scrollEl().scrollTop = Math.max(
          0,
          selected.offsetTop - (scrollEl().clientHeight - selected.offsetHeight) / 2
        );
      }
      updateHint();
    });
  };

  const toggle = (): void => {
    if (isOpen()) close();
    else open();
  };

  trigger.setAttribute("role", "combobox");
  trigger.setAttribute("aria-haspopup", "listbox");
  trigger.setAttribute("aria-expanded", "false");
  const id = ++uid;
  if (!trigger.id) trigger.id = `select-trigger-${id}`;
  if (!content.id) content.id = `select-list-${id}`;
  trigger.setAttribute("aria-controls", content.id);
  const fieldLabel = select.closest(".field")?.querySelector<HTMLLabelElement>("label.label:not([for])");
  if (fieldLabel) fieldLabel.htmlFor = trigger.id;
  content.setAttribute("role", "listbox");
  content.removeAttribute("aria-multiselectable");
  const uidPrefix = `select-${id}`;
  items.forEach((item, index) => {
    item.setAttribute("role", "option");
    if (!item.id) item.id = `${uidPrefix}-option-${index}`;
    if (!item.hasAttribute("aria-selected")) item.setAttribute("aria-selected", "false");
  });

  // data-open is runtime-owned; initial state is closed.
  select.removeAttribute("data-open");

  syncTriggerIcon(selectedItem());
  if (selectedItem()) valueEl.removeAttribute("data-placeholder");
  else valueEl.setAttribute("data-placeholder", "");

  const initialHint = content.querySelector<HTMLElement>(".select-hint");
  if (initialHint) setHintIcon(initialHint, "down");

  scrollEl().addEventListener("scroll", updateHint, { passive: true, signal });
  if (searchInput) searchInput.addEventListener("input", applySearch, { signal });

  trigger.addEventListener("click", () => {
    toggle();
  }, { signal });

  trigger.addEventListener("keydown", (event: KeyboardEvent) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!isOpen()) open();
    }
  }, { signal });

  items.forEach((item, index) => {
    item.addEventListener("click", () => {
      applySelection(item);
      close();
      trigger.focus();
    }, { signal });

    item.addEventListener("mouseenter", () => {
      pointerHighlight = true;
      highlight(index);
    }, { signal });
  });

  content.addEventListener("mouseleave", () => {
    if (!pointerHighlight) return;
    pointerHighlight = false;
    highlight(-1);
  }, { signal });

  select.addEventListener("keydown", (event: KeyboardEvent) => {
    if (event.key === "Escape" && isOpen()) {
      event.preventDefault();
      close();
      trigger.focus();
      return;
    }

    if (event.key === "Enter" || event.key === " ") {
      if (event.target === searchInput) return;
      if (!isOpen()) {
        if (event.target === trigger) {
          event.preventDefault();
          open();
        }
        return;
      }
      event.preventDefault();
      const active = items.find((item) => item.hasAttribute("data-highlighted") && !item.hidden);
      if (active) active.click();
      else close();
      return;
    }

    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!isOpen()) {
        open();
        return;
      }
      pointerHighlight = false;
      const visible = items.filter((item) => !item.hidden);
      if (!visible.length) return;
      const current = visible.findIndex((item) => item.hasAttribute("data-highlighted"));
      const step = event.key === "ArrowDown" ? 1 : -1;
      const next = current < 0
        ? (step === 1 ? 0 : visible.length - 1)
        : (current + step + visible.length) % visible.length;
      highlight(items.indexOf(visible[next]));
      visible[next].scrollIntoView?.({ block: "nearest" });
    }
  }, { signal });

  document.addEventListener("pointerdown", (event) => {
    if (!select.contains(targetNode(event))) close();
  }, { signal });

  openSelects.set(select, close);

  const destroy = (): void => {
    for (const id of frames) cancelAnimationFrame(id);
    frames.length = 0;
    close();
    controller.abort();
    openSelects.delete(select);
  };

  return { open, close, toggle, isOpen, getValue: currentValue, setValue, destroy };
});

function create(options: SelectOptions = {}): HTMLElement {
  const root = document.createElement("div");
  root.className = "select" + (options.className ? ` ${options.className}` : "");

  const trigger = document.createElement("button");
  trigger.type = "button";
  trigger.className = "select-trigger";
  if (options.label) trigger.setAttribute("aria-label", options.label);
  const value = document.createElement("span");
  value.className = "select-value";
  trigger.append(value);
  root.append(trigger);

  const content = document.createElement("div");
  content.className = "select-content";
  const selectedValue = options.value ?? options.items?.find((item) => item.selected)?.value;
  for (const entry of options.items ?? []) {
    const item = document.createElement("div");
    item.className = "select-item";
    item.dataset.value = entry.value;
    item.textContent = entry.label;
    item.setAttribute("aria-selected", String(entry.value === selectedValue));
    if (entry.disabled) item.setAttribute("aria-disabled", "true");
    content.append(item);
  }
  root.append(content);

  const selected = (options.items ?? []).find((item) => item.value === selectedValue);
  if (selected) {
    value.textContent = selected.label;
  } else {
    value.textContent = options.placeholder ?? "";
    value.setAttribute("data-placeholder", "");
  }
  return root;
}

function mountElement(container: HTMLElement | null, options: SelectOptions = {}): ElementController<SelectController> | null {
  if (!container) return null;
  const el = create(options);
  container.appendChild(el);
  return component.init(el)[0] ?? null;
}

export const Select: SelectApi = {
  init: component.init,
  of: component.of,
  destroy: component.destroy,
  create,
  mount: mountElement,
};
