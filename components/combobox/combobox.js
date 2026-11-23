(() => {
    const findAll = (root, selector) => [
        ...(root.matches && root.matches(selector) ? [root] : []),
        ...root.querySelectorAll(selector),
    ];

    let uid = 0;

    const instances = new Set();
    document.addEventListener("pointerdown", (event) => {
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
            if (api && api.isOpen() && !host.contains(event.target)) api.close();
        });
    });

    function init(root = document) {
        findAll(root, ".combobox").forEach((combobox) => {
            if (combobox.dataset.comboboxReady) return;
            combobox.dataset.comboboxReady = "true";

            const input = combobox.querySelector(".combobox-input, .combobox-chips-input");
            const content = combobox.querySelector(".combobox-content");
            if (!input || !content) return;

            const multiple = combobox.hasAttribute("data-multiple");
            const items = Array.from(combobox.querySelectorAll(".combobox-item"));
            const groups = Array.from(combobox.querySelectorAll(".combobox-group"));
            const empty = combobox.querySelector(".combobox-empty");
            const chips = combobox.querySelector(".combobox-chips");
            const clearButton = combobox.querySelector(".combobox-clear");
            const placeholder = input.placeholder;
            const selected = items
                .filter((item) => item.hasAttribute("data-selected"))
                .map((item) => ({ value: item.dataset.value || item.textContent.trim(), item }));
            const iconSlot = document.createElement("span");
            iconSlot.className = "combobox-selected-icon";
            iconSlot.setAttribute("aria-hidden", "true");
            input.parentNode.insertBefore(iconSlot, input);

            const isOpen = () => combobox.hasAttribute("data-open");
            const syncClear = () => {
                if (clearButton) clearButton.hidden = !input.value && !selected.length;
            };

            const highlight = (item) => {
                items.forEach((i) => {
                    if (i === item) {
                        i.setAttribute("data-highlighted", "");
                        input.setAttribute("aria-activedescendant", i.id);
                    } else i.removeAttribute("data-highlighted");
                });
                if (!item) input.removeAttribute("aria-activedescendant");
            };

            const visibleItems = () => items.filter((item) => !item.hidden);

            const filter = () => {
                const query = input.value.trim().toLowerCase();
                items.forEach((item) => {
                    item.hidden = !item.textContent.trim().toLowerCase().includes(query);
                });
                groups.forEach((group) => {
                    group.hidden = !Array.from(group.querySelectorAll(".combobox-item"))
                        .some((item) => !item.hidden);
                });
                if (empty) empty.hidden = visibleItems().length > 0;
                highlight(null);
                updateHint();
            };

            const updateHint = () => {
                let hint = content.querySelector(".combobox-hint");
                const hintHeight = hint ? hint.offsetHeight : 0;
                const overflow = content.scrollHeight - hintHeight > content.clientHeight + 1;
                if (!overflow) {
                    if (hint) hint.remove();
                    return;
                }
                if (!hint) {
                    hint = document.createElement("div");
                    hint.className = "combobox-hint";
                    hint.setAttribute("aria-hidden", "true");
                    content.appendChild(hint);
                }
                const atBottom = content.scrollTop + content.clientHeight >= content.scrollHeight - 1;
                hint.setAttribute("data-direction", atBottom ? "up" : "down");
            };

            const renderChips = () => {
                input.placeholder = selected.length ? "" : placeholder;
                if (!chips) return;
                chips.querySelectorAll(".combobox-chip").forEach((chip) => chip.remove());
                selected.forEach((entry, index) => {
                    const value = entry.value;
                    const chip = document.createElement("span");
                    chip.className = "combobox-chip";
                    const icon = entry.item && entry.item.querySelector("svg");
                    if (icon) {
                        const clone = icon.cloneNode(true);
                        clone.setAttribute("aria-hidden", "true");
                        chip.appendChild(clone);
                    }
                    chip.append(document.createTextNode(value));

                    const remove = document.createElement("button");
                    remove.type = "button";
                    remove.className = "combobox-chip-remove";
                    remove.setAttribute("aria-label", `Remove ${value}`);
                    remove.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg>';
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

            const select = (item) => {
                const value = item.dataset.value || item.textContent.trim();

                if (multiple) {
                    if (!selected.some((entry) => entry.item === item)) selected.push({ value, item });
                    item.setAttribute("data-selected", "");
                    item.setAttribute("aria-selected", "true");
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
                    input.value = item.textContent.trim();
                    input.placeholder = "";
                    iconSlot.replaceChildren();
                    const icon = item.querySelector("svg");
                    if (icon) {
                        const clone = icon.cloneNode(true);
                        clone.setAttribute("aria-hidden", "true");
                        iconSlot.appendChild(clone);
                    }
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

            const open = () => {
                if (isOpen() || combobox.hasAttribute("data-disabled")) return;
                combobox.setAttribute("data-open", "");
                filter();
                input.setAttribute("aria-expanded", "true");
            };

            const close = () => {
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

            content.addEventListener("scroll", updateHint, { passive: true });
            input.addEventListener("focus", open);
            input.addEventListener("click", open);
            input.addEventListener("input", () => { filter(); open(); syncClear(); });

            if (clearButton) {
                clearButton.addEventListener("pointerdown", (event) => event.preventDefault());
                clearButton.addEventListener("click", () => {
                    input.value = "";
                    iconSlot.replaceChildren();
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

            input.addEventListener("keydown", (event) => {
                if (event.key === "Escape") {
                    close();
                    return;
                }
                if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                    event.preventDefault();
                    open();
                    const list = visibleItems();
                    if (!list.length) return;
                    const current = list.findIndex((item) => item.hasAttribute("data-highlighted"));
                    const step = event.key === "ArrowDown" ? 1 : -1;
                    highlight(list[(current + step + list.length) % list.length]);
                    return;
                }
                if (event.key === "Enter") {
                    const active = combobox.querySelector(".combobox-item[data-highlighted]");
                    if (active) {
                        event.preventDefault();
                        select(active);
                    }
                }
            });

            items.forEach((item) => {
                item.addEventListener("pointerdown", (event) => {
                    event.preventDefault();
                    select(item);
                });
            });

            if (!multiple && selected.length) {
                const icon = selected[0].item && selected[0].item.querySelector("svg");
                if (icon) {
                    const clone = icon.cloneNode(true);
                    clone.setAttribute("aria-hidden", "true");
                    iconSlot.appendChild(clone);
                }
            }
            renderChips();
            syncClear();

            combobox._combobox = { isOpen, close };
            instances.add(combobox);
        });
    }

    window.Combobox = { init };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();
