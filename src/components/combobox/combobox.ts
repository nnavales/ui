(() => {
    interface ComboboxController {
        isOpen(): boolean;
        close(): void;
    }

    type ComboboxElement = HTMLElement & ComboboxController & {
        dataset: DOMStringMap & { comboboxReady?: string; prunePending?: string };
        _combobox?: ComboboxController;
    };

    type ComboboxAPI = {
        init(root?: ParentNode): void;
    };

    type SelectedEntry = {
        value: string;
        item: HTMLElement;
    };

    type IconsAPI = {
        x: string;
        create(name: string, className?: string): HTMLElement;
        hydrate(root?: ParentNode): void;
    };

    type WindowWithIcons = Window & { Icons: IconsAPI };

    const findAll = (
        root: ParentNode & { matches?: (selector: string) => boolean },
        selector: string,
    ): Element[] => [
        ...(root.matches && root.matches(selector) ? [root as unknown as Element] : []),
        ...root.querySelectorAll(selector),
    ];

    const icons = (): IconsAPI => (window as unknown as WindowWithIcons).Icons;

    let uid = 0;

    const instances = new Set<ComboboxElement>();
    document.addEventListener("pointerdown", (event: PointerEvent) => {
        instances.forEach((host) => {
            if (!host.isConnected) {
                if (!host.dataset.prunePending) {
                    host.dataset.prunePending = "true";
                    setTimeout(() => {
                        delete host.dataset.prunePending;
                        if (!host.isConnected) instances.delete(host);
                    }, 1000);
                }
                return;
            }
            const api = host._combobox;
            if (api && api.isOpen() && !host.contains(event.target as Node | null)) api.close();
        });
    });

    function init(root: ParentNode = document): void {
        findAll(root, ".combobox").forEach((node) => {
            const combobox = node as ComboboxElement;
            if (combobox.dataset.comboboxReady) return;
            combobox.dataset.comboboxReady = "true";

            const input = combobox.querySelector<HTMLInputElement>(".combobox-input, .combobox-chips-input");
            const content = combobox.querySelector<HTMLElement>(".combobox-content");
            if (!input || !content) return;

            const multiple = combobox.hasAttribute("data-multiple");
            const items = Array.from(combobox.querySelectorAll<HTMLElement>(".combobox-item"));
            const groups = Array.from(combobox.querySelectorAll<HTMLElement>(".combobox-group"));
            items.forEach((item) => {
                if (!item.querySelector(".combobox-check")) {
                    item.appendChild(icons().create("check", "combobox-check"));
                }
            });
            const empty = combobox.querySelector<HTMLElement>(".combobox-empty");
            const chips = combobox.querySelector<HTMLElement>(".combobox-chips");
            const clearButton = combobox.querySelector<HTMLElement>(".combobox-clear");
            const scrollEl = (): Element => content.querySelector(".simplebar-content-wrapper") || content;
            if (clearButton && !clearButton.firstElementChild) clearButton.innerHTML = icons().x;
            const placeholder = input.placeholder;
            const selected: SelectedEntry[] = items
                .filter((item) => item.hasAttribute("data-selected"))
                .map((item) => ({ value: item.dataset.value || (item.textContent ?? "").trim(), item }));

            let slot: HTMLElement | null = combobox.querySelector<HTMLElement>(".combobox-selected-icon");
            if (!slot) {
                slot = document.createElement("span");
                slot.className = "combobox-selected-icon";
                slot.setAttribute("aria-hidden", "true");
                (input.parentNode as Node).insertBefore(slot, input);
            }
            const iconSlot: HTMLElement = slot;

            const syncSelectedIcon = (item: HTMLElement | null): void => {
                iconSlot.replaceChildren();
                if (!item) return;
                if (icons() && typeof icons().hydrate === "function") icons().hydrate(item);
                const icon = [...item.querySelectorAll("svg")]
                    .find((svg) => !svg.closest(".combobox-check"));
                if (!icon) return;
                const clone = icon.cloneNode(true) as Element;
                clone.setAttribute("aria-hidden", "true");
                iconSlot.appendChild(clone);
            };

            const isOpen = (): boolean => combobox.hasAttribute("data-open");
            const syncClear = (): void => {
                if (clearButton) clearButton.hidden = !input.value && !selected.length;
            };

            const highlight = (item: HTMLElement | null): void => {
                items.forEach((i) => {
                    if (i === item) {
                        i.setAttribute("data-highlighted", "");
                        input.setAttribute("aria-activedescendant", i.id);
                    } else i.removeAttribute("data-highlighted");
                });
                if (!item) input.removeAttribute("aria-activedescendant");
            };

            const visibleItems = (): HTMLElement[] => items.filter((item) => !item.hidden);

            const filter = (): void => {
                const query = input.value.trim().toLowerCase();
                items.forEach((item) => {
                    item.hidden = !(item.textContent ?? "").trim().toLowerCase().includes(query);
                });
                groups.forEach((group) => {
                    group.hidden = !Array.from(group.querySelectorAll<HTMLElement>(".combobox-item"))
                        .some((item) => !item.hidden);
                });
                if (empty) empty.hidden = visibleItems().length > 0;
                highlight(null);
                updateHint();
            };

            const setHintIcon = (hint: HTMLElement, direction: string): void => {
                hint.setAttribute("data-direction", direction);
                const name = direction === "up" ? "chevronUp" : "chevronDown";
                const host = hint.querySelector<HTMLElement>("[data-icon]");
                if (host && host.dataset.icon === name) return;
                if (host) host.replaceWith(icons().create(name));
                else hint.appendChild(icons().create(name));
            };

            const updateHint = (): void => {
                let hint = content.querySelector<HTMLElement>(".combobox-hint");
                const hintHeight = hint ? hint.offsetHeight : 0;
                const overflow = scrollEl().scrollHeight - hintHeight > scrollEl().clientHeight + 1;
                if (!overflow) {
                    if (hint) hint.remove();
                    return;
                }
                if (!hint) {
                    hint = document.createElement("div");
                    hint.className = "combobox-hint";
                    hint.setAttribute("aria-hidden", "true");
                    hint.appendChild(icons().create("chevronDown"));
                    content.appendChild(hint);
                }
                const atBottom = scrollEl().scrollTop + scrollEl().clientHeight >= scrollEl().scrollHeight - 1;
                setHintIcon(hint, atBottom ? "up" : "down");
            };

            const renderChips = (): void => {
                input.placeholder = selected.length ? "" : placeholder;
                if (!chips) return;
                chips.querySelectorAll(".combobox-chip").forEach((chip) => chip.remove());
                selected.forEach((entry, index) => {
                    const value = entry.value;
                    const chip = document.createElement("span");
                    chip.className = "combobox-chip";
                    const icon = entry.item && [...entry.item.querySelectorAll("svg")]
                        .find((svg) => !svg.closest(".combobox-check"));
                    if (icon) {
                        const clone = icon.cloneNode(true) as Element;
                        clone.setAttribute("aria-hidden", "true");
                        chip.appendChild(clone);
                    }
                    const label = document.createElement("span");
                    label.className = "combobox-chip-label";
                    label.textContent = value;
                    chip.appendChild(label);

                    const remove = document.createElement("button");
                    remove.type = "button";
                    remove.className = "combobox-chip-remove";
                    remove.setAttribute("aria-label", `Remove ${value}`);
                    remove.innerHTML = icons().x;
                    remove.addEventListener("click", () => {
                        selected.splice(index, 1);
                        if (entry.item && !selected.some((other) => other.item === entry.item)) {
                            entry.item.removeAttribute("data-selected");
                            entry.item.setAttribute("aria-selected", "false");
                        }
                        renderChips();
                    });
                    chip.appendChild(remove);
                    chips.insertBefore(chip, input);
                });
            };

            const select = (item: HTMLElement): void => {
                const value = item.dataset.value || (item.textContent ?? "").trim();

                if (multiple) {
                    const index = selected.findIndex((entry) => entry.item === item);
                    if (index >= 0) {
                        selected.splice(index, 1);
                        item.removeAttribute("data-selected");
                        item.setAttribute("aria-selected", "false");
                    } else {
                        selected.push({ value, item });
                        item.setAttribute("data-selected", "");
                        item.setAttribute("aria-selected", "true");
                    }
                    input.value = "";
                    renderChips();
                    filter();
                } else {
                    items.forEach((i) => {
                        i.removeAttribute("data-selected");
                        i.setAttribute("aria-selected", "false");
                    });
                    item.setAttribute("data-selected", "");
                    item.setAttribute("aria-selected", "true");
                    input.value = (item.textContent ?? "").trim();
                    input.placeholder = "";
                    syncSelectedIcon(item);
                    selected.length = 0;
                    selected.push({ value, item });
                    syncClear();
                    close();
                }

                combobox.dispatchEvent(
                    new CustomEvent("comboboxchange", {
                        detail: { value, values: selected.map((entry) => entry.value) },
                        bubbles: true,
                    })
                );
            };

            const showAll = (): void => {
                items.forEach((item) => { item.hidden = false; });
                groups.forEach((group) => { group.hidden = false; });
                if (empty) empty.hidden = true;
                highlight(null);
                updateHint();
            };

            const open = (): void => {
                if (isOpen() || combobox.hasAttribute("data-disabled")) return;
                combobox.setAttribute("data-open", "");
                input.setAttribute("aria-expanded", "true");
            };

            const close = (): void => {
                if (!isOpen()) return;
                combobox.removeAttribute("data-open");
                input.setAttribute("aria-expanded", "false");
                highlight(null);
            };

            input.setAttribute("role", "combobox");
            input.setAttribute("aria-autocomplete", "list");
            input.setAttribute("aria-expanded", "false");
            content.setAttribute("role", "listbox");
            input.setAttribute("aria-controls", content.id || (content.id = `combobox-list-${uid}`));
            const uidPrefix = `combobox-${++uid}`;
            items.forEach((item, index) => {
                if (!item.id) item.id = `${uidPrefix}-option-${index}`;
                item.setAttribute("role", "option");
                item.setAttribute("aria-selected", String(item.hasAttribute("data-selected")));
            });

            const initialHint = content.querySelector<HTMLElement>(".combobox-hint");
            if (initialHint) setHintIcon(initialHint, initialHint.dataset.direction || "down");

            scrollEl().addEventListener("scroll", updateHint, { passive: true });
            // Open first: hint measurements need the panel laid out, otherwise
            // the hint is removed and recreated on the next frame (visible flash).
            input.addEventListener("focus", () => { open(); showAll(); });
            input.addEventListener("click", () => { open(); showAll(); });
            input.addEventListener("input", () => { open(); filter(); syncClear(); });

            if (clearButton) {
                clearButton.addEventListener("pointerdown", (event: PointerEvent) => event.preventDefault());
                clearButton.addEventListener("click", () => {
                    input.value = "";
                    syncSelectedIcon(null);
                    selected.length = 0;
                    items.forEach((item) => {
                        item.removeAttribute("data-selected");
                        item.setAttribute("aria-selected", "false");
                    });
                    renderChips();
                    filter();
                    syncClear();
                    close();
                    input.focus();
                    combobox.dispatchEvent(new CustomEvent("comboboxchange", {
                        detail: { value: null, values: [] },
                        bubbles: true,
                    }));
                });
            }

            input.addEventListener("keydown", (event: KeyboardEvent) => {
                if (event.key === "Escape") {
                    close();
                    return;
                }
                if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                    event.preventDefault();
                    const wasOpen = isOpen();
                    open();
                    if (!wasOpen) showAll();
                    const list = visibleItems();
                    if (!list.length) return;
                    const current = list.findIndex((item) => item.hasAttribute("data-highlighted"));
                    const step = event.key === "ArrowDown" ? 1 : -1;
                    highlight(list[(current + step + list.length) % list.length]);
                    return;
                }
                if (event.key === "Enter") {
                    const active = combobox.querySelector<HTMLElement>(".combobox-item[data-highlighted]");
                    if (active) {
                        event.preventDefault();
                        select(active);
                    }
                }
            });

            items.forEach((item) => {
                item.addEventListener("pointerdown", (event: PointerEvent) => {
                    event.preventDefault();
                    select(item);
                });
            });

            if (!multiple && selected.length) syncSelectedIcon(selected[0].item);
            renderChips();
            syncClear();

            combobox._combobox = { isOpen, close };
            instances.add(combobox);
        });
    }

    (window as unknown as Window & { Combobox: ComboboxAPI }).Combobox = { init };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();
