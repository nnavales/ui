"use strict";
(() => {
    const findAll = (root, selector) => [
        ...(root.matches && root.matches(selector) ? [root] : []),
        ...root.querySelectorAll(selector),
    ];
    let uid = 0;
    function init(root = document) {
        findAll(root, ".command").forEach((node) => {
            const command = node;
            if (command.dataset.commandReady)
                return;
            command.dataset.commandReady = "true";
            const input = command.querySelector(".command-input");
            const items = Array.from(command.querySelectorAll(".command-item"));
            const groups = Array.from(command.querySelectorAll(".command-group"));
            const empty = command.querySelector(".command-empty");
            if (!input)
                return;
            const uidPrefix = `command-${++uid}`;
            items.forEach((item, index) => {
                if (!item.id)
                    item.id = `${uidPrefix}-option-${index}`;
                item.setAttribute("role", "option");
            });
            const list = command.querySelector(".command-list");
            if (list) {
                list.setAttribute("role", "listbox");
                input.setAttribute("aria-controls", list.id || (list.id = `command-list-${uid}`));
            }
            input.setAttribute("role", "combobox");
            input.setAttribute("aria-expanded", "true");
            input.setAttribute("aria-autocomplete", "list");
            const visibleItems = () => items.filter((item) => !item.hidden && !item.hasAttribute("data-disabled"));
            const highlight = (item) => {
                items.forEach((other) => {
                    if (other === item) {
                        other.setAttribute("data-highlighted", "");
                        input.setAttribute("aria-activedescendant", other.id);
                    }
                    else
                        other.removeAttribute("data-highlighted");
                });
                if (!item)
                    input.removeAttribute("aria-activedescendant");
            };
            const filter = () => {
                const query = input.value.trim().toLowerCase();
                items.forEach((item) => {
                    item.hidden = !(item.textContent ?? "").trim().toLowerCase().includes(query);
                });
                groups.forEach((group) => {
                    group.hidden = !Array.from(group.querySelectorAll(".command-item"))
                        .some((item) => !item.hidden);
                });
                if (empty)
                    empty.hidden = visibleItems().length > 0;
                highlight(null);
            };
            const choose = (item) => {
                if (!item || item.hasAttribute("data-disabled"))
                    return;
                command.dispatchEvent(new CustomEvent("commandaction", {
                    detail: { value: item.dataset.value || (item.textContent ?? "").trim() },
                    bubbles: true,
                }));
                const modal = command.closest("[data-modal]");
                if (modal) {
                    const modalApi = window.Modal;
                    if (modalApi)
                        modalApi.close(modal);
                }
            };
            input.addEventListener("input", filter);
            input.addEventListener("keydown", (event) => {
                const list = visibleItems();
                if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                    event.preventDefault();
                    if (!list.length)
                        return;
                    const found = list.findIndex((item) => item.hasAttribute("data-highlighted"));
                    const step = event.key === "ArrowDown" ? 1 : -1;
                    const current = found < 0 ? (step === 1 ? -1 : 0) : found;
                    highlight(list[(current + step + list.length) % list.length]);
                    return;
                }
                if (event.key === "Enter") {
                    const active = command.querySelector(".command-item[data-highlighted]");
                    if (active) {
                        event.preventDefault();
                        choose(active);
                    }
                }
            });
            items.forEach((item) => {
                item.addEventListener("pointerdown", (event) => {
                    event.preventDefault();
                    choose(item);
                });
            });
            const modal = command.closest("[data-modal]");
            if (modal) {
                modal.addEventListener("modalclose", () => {
                    input.value = "";
                    filter();
                });
            }
            filter();
        });
    }
    window.Command = { init };
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    }
    else {
        init();
    }
})();
