(() => {
    function init(root = document) {
        root.querySelectorAll(".combobox").forEach((combobox) => {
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
            const separators = Array.from(combobox.querySelectorAll(".combobox-separator"));
            const placeholder = input.placeholder;
            const selected = [];

            const isOpen = () => combobox.hasAttribute("data-open");

            const highlight = (item) => {
                items.forEach((i) => {
                    if (i === item) i.setAttribute("data-highlighted", "");
                    else i.removeAttribute("data-highlighted");
                });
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
                separators.forEach((separator) => {
                    const previous = separator.previousElementSibling;
                    const next = separator.nextElementSibling;
                    separator.hidden = Boolean(
                        (previous && previous.hidden) || (next && next.hidden)
                    );
                });
                if (empty) empty.hidden = visibleItems().length > 0;
                highlight(null);
            };

            const renderChips = () => {
                if (!chips) return;
                input.placeholder = selected.length ? "" : placeholder;
                chips.querySelectorAll(".combobox-chip").forEach((chip) => chip.remove());
                selected.forEach((value) => {
                    const chip = document.createElement("span");
                    chip.className = "combobox-chip";
                    chip.append(document.createTextNode(value));

                    const remove = document.createElement("button");
                    remove.type = "button";
                    remove.className = "combobox-chip-remove";
                    remove.setAttribute("aria-label", `Remove ${value}`);
                    remove.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg>';
                    remove.addEventListener("click", () => {
                        const index = selected.indexOf(value);
                        if (index >= 0) selected.splice(index, 1);
                        itemFor(value)?.removeAttribute("data-selected");
                        renderChips();
                    });
                    chip.appendChild(remove);
                    chips.insertBefore(chip, input);
                });
            };

            const itemFor = (value) =>
                items.find((item) => item.dataset.value === value || item.textContent.trim() === value);

            const select = (item) => {
                const value = item.dataset.value || item.textContent.trim();

                if (multiple) {
                    if (!selected.includes(value)) selected.push(value);
                    item.setAttribute("data-selected", "");
                    input.value = "";
                    renderChips();
                    filter();
                } else {
                    items.forEach((i) => i.removeAttribute("data-selected"));
                    item.setAttribute("data-selected", "");
                    input.value = item.textContent.trim();
                    close();
                }

                combobox.dispatchEvent(
                    new CustomEvent("comboboxchange", {
                        detail: { value, values: [...selected] },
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

            input.addEventListener("focus", open);
            input.addEventListener("click", open);
            input.addEventListener("input", () => { filter(); open(); });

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
                item.setAttribute("role", "option");
                item.addEventListener("pointerdown", (event) => {
                    event.preventDefault();
                    select(item);
                });
            });

            document.addEventListener("pointerdown", (event) => {
                if (isOpen() && !combobox.contains(event.target)) close();
            });
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();
