type SelectElement = HTMLElement & {
    dataset: DOMStringMap & { selectReady?: string; prunePending?: string };
};

type SelectAPI = {
    init(root?: ParentNode): void;
};

type SelectIconsAPI = {
    hydrate(root?: ParentNode): void;
    create(name: string, className?: string): HTMLElement;
};

(() => {
    const findAll = (
        root: ParentNode & { matches?: (selector: string) => boolean },
        selector: string,
    ): Element[] => [
        ...(root.matches && root.matches(selector) ? [root as unknown as Element] : []),
        ...root.querySelectorAll(selector),
    ];

    const icons = (): SelectIconsAPI =>
        (window as unknown as Window & { Icons: SelectIconsAPI }).Icons;

    let uid = 0;

    // One document listener for every select on the page. Calendar rebuilds its
    // caption selects on each render, so per-instance listeners would accumulate.
    const instances = new Map<SelectElement, () => void>();
    const schedulePrune = (select: SelectElement): void => {
        if (select.dataset.prunePending) return;
        select.dataset.prunePending = "true";
        setTimeout(() => {
            delete select.dataset.prunePending;
            if (!select.isConnected) instances.delete(select);
        }, 1000);
    };
    document.addEventListener("pointerdown", (event: PointerEvent) => {
        instances.forEach((close, select) => {
            if (!select.isConnected) {
                schedulePrune(select);
                return;
            }
            if (!select.contains(event.target as Node | null)) close();
        });
    });

    function init(root: ParentNode = document): void {
        instances.forEach((_, el) => { if (!el.isConnected) schedulePrune(el); });
        findAll(root, ".select").forEach((node) => {
            const select = node as SelectElement;
            if (select.dataset.selectReady) return;
            select.dataset.selectReady = "true";

            const trigger = select.querySelector<HTMLElement>(".select-trigger");
            const content = select.querySelector<HTMLElement>(".select-content");
            const value = select.querySelector<HTMLElement>(".select-value");
            if (!trigger || !content || !value) return;

            const items = Array.from(content.querySelectorAll<HTMLElement>(".select-item"));
            const groups = Array.from(content.querySelectorAll<HTMLElement>(".select-group"));
            if (!trigger.querySelector(".select-chevron")) {
                trigger.appendChild(icons().create("chevronDown", "select-chevron"));
            }
            items.forEach((item) => {
                if (!item.querySelector(".select-check")) {
                    item.appendChild(icons().create("check", "select-check"));
                }
            });
            const searchInput = content.querySelector<HTMLInputElement>(".select-search .input");
            const scrollEl = (): HTMLElement => content.querySelector<HTMLElement>(".simplebar-content-wrapper") || content;
            let pointerHighlight = false;

            const resetSearch = (): void => {
                if (!searchInput) return;
                searchInput.value = "";
                items.forEach((item) => { item.hidden = false; });
                groups.forEach((group) => { group.hidden = false; });
                const empty = content.querySelector<HTMLElement>(".select-empty");
                if (empty) empty.hidden = true;
            };

            const applySearch = (): void => {
                if (!searchInput) return;
                const query = searchInput.value.trim().toLowerCase();
                let visible = 0;

                items.forEach((item) => {
                    item.hidden = !(item.textContent ?? "").trim().toLowerCase().includes(query);
                });

                groups.forEach((group) => {
                    const label = group.querySelector<HTMLElement>(".select-label");
                    if (label && (label.textContent ?? "").trim().toLowerCase().includes(query)) {
                        group.querySelectorAll<HTMLElement>(".select-item").forEach((item) => {
                            item.hidden = false;
                        });
                    }
                    group.hidden = !Array.from(group.querySelectorAll<HTMLElement>(".select-item"))
                        .some((item) => !item.hidden);
                });

                visible = items.filter((item) => !item.hidden).length;

                let empty = content.querySelector<HTMLElement>(".select-empty");
                if (!visible) {
                    if (!empty) {
                        empty = document.createElement("div");
                        empty.className = "select-empty";
                        content.appendChild(empty);
                    }
                    empty.textContent = "No results found.";
                    empty.hidden = false;
                } else if (empty) {
                    empty.hidden = true;
                }

                updateHint();
            };

            const syncTriggerIcon = (item: HTMLElement | undefined): void => {
                trigger.querySelectorAll(":scope > [data-select-icon]").forEach((node) => node.remove());
                if (!item) return;
                if (icons() && typeof icons().hydrate === "function") icons().hydrate(item);
                const icon = [...item.querySelectorAll("svg")]
                    .find((svg) => !svg.closest(".select-check"));
                if (!icon) return;
                const clone = icon.cloneNode(true) as SVGSVGElement;
                clone.setAttribute("data-select-icon", "");
                clone.setAttribute("aria-hidden", "true");
                value.before(clone);
            };

            const isOpen = (): boolean => select.hasAttribute("data-open");
            const open = (): void => {
                // Only one select can be open at a time, including when opened
                // from the keyboard (which does not fire a document pointerdown).
                instances.forEach((close, el) => {
                    if (el !== select && el.isConnected) close();
                });
                select.setAttribute("data-open", "");
                trigger.setAttribute("aria-expanded", "true");
                highlightSelected();
                requestAnimationFrame(() => {
                    if (!isOpen()) return;
                    scrollEl().scrollTop = 0;
                    highlightSelected();
                    const selected = items.find((item) => item.hasAttribute("data-selected"));
                    if (selected) {
                        scrollEl().scrollTop = Math.max(
                            0,
                            selected.offsetTop - (scrollEl().clientHeight - selected.offsetHeight) / 2
                        );
                    }
                    updateHint();
                });
            };
            const close = (): void => {
                if (!isOpen()) return;
                select.removeAttribute("data-open");
                trigger.setAttribute("aria-expanded", "false");
                items.forEach((item) => item.removeAttribute("data-highlighted"));
                pointerHighlight = false;
                scrollEl().scrollTop = 0;
                resetSearch();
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
                const index = items.findIndex((item) => item.hasAttribute("data-selected"));
                highlight(index >= 0 ? index : 0);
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
                let hint = content.querySelector<HTMLElement>(".select-hint");
                const hintHeight = hint ? hint.offsetHeight : 0;
                const overflow = scrollEl().scrollHeight - hintHeight > scrollEl().clientHeight + 1;

                if (!overflow) {
                    if (hint) hint.remove();
                    return;
                }

                if (!hint) {
                    hint = document.createElement("div");
                    hint.className = "select-hint";
                    hint.setAttribute("aria-hidden", "true");
                    hint.appendChild(icons().create("chevronDown"));
                    content.appendChild(hint);
                }

                const atBottom = scrollEl().scrollTop + scrollEl().clientHeight >= scrollEl().scrollHeight - 1;
                setHintIcon(hint, atBottom ? "up" : "down");
            };

            trigger.setAttribute("role", "combobox");
            trigger.setAttribute("aria-haspopup", "listbox");
            trigger.setAttribute("aria-expanded", "false");
            const id = ++uid;
            if (!content.id) content.id = `select-list-${id}`;
            trigger.setAttribute("aria-controls", content.id);
            content.setAttribute("role", "listbox");
            const uidPrefix = `select-${id}`;
            items.forEach((item, index) => {
                item.setAttribute("role", "option");
                if (!item.id) item.id = `${uidPrefix}-option-${index}`;
                item.setAttribute("aria-selected", String(item.hasAttribute("data-selected")));
            });

            syncTriggerIcon(items.find((item) => item.hasAttribute("data-selected")));

            const initialHint = content.querySelector<HTMLElement>(".select-hint");
            if (initialHint) setHintIcon(initialHint, initialHint.dataset.direction || "down");

            scrollEl().addEventListener("scroll", updateHint, { passive: true });
            if (searchInput) searchInput.addEventListener("input", applySearch);

            trigger.addEventListener("click", () => {
                if (isOpen()) close();
                else open();
            });

            trigger.addEventListener("keydown", (event: KeyboardEvent) => {
                if (event.key === "ArrowDown") {
                    event.preventDefault();
                    open();
                }
            });

            items.forEach((item, index) => {
                item.addEventListener("click", () => {
                    items.forEach((i) => {
                        i.removeAttribute("data-selected");
                        i.setAttribute("aria-selected", "false");
                    });
                    item.setAttribute("data-selected", "");
                    item.setAttribute("aria-selected", "true");
                    value.textContent = (item.textContent ?? "").trim();
                    value.removeAttribute("data-placeholder");
                    syncTriggerIcon(item);
                    select.dispatchEvent(
                        new CustomEvent("selectchange", {
                            detail: { value: item.dataset.value ?? (item.textContent ?? "").trim() },
                            bubbles: true,
                        })
                    );
                    close();
                    trigger.focus();
                });

                item.addEventListener("mouseenter", () => {
                    pointerHighlight = true;
                    highlight(index);
                });
            });

            content.addEventListener("mouseleave", () => {
                if (!pointerHighlight) return;
                pointerHighlight = false;
                highlight(-1);
            });

            select.addEventListener("keydown", (event: KeyboardEvent) => {
                pointerHighlight = false;
                if (event.key === "Enter" || event.key === " ") {
                    if (!isOpen()) {
                        if (event.target === trigger) {
                            event.preventDefault();
                            open();
                        }
                        return;
                    }
                    const active = items.find((item) => item.hasAttribute("data-highlighted"));
                    event.preventDefault();
                    if (active) active.click();
                    else close();
                    return;
                }

                if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                    event.preventDefault();
                    const visible = items.filter((item) => !item.hidden);
                    if (!visible.length) return;
                    const current = visible.findIndex((item) => item.hasAttribute("data-highlighted"));
                    const step = event.key === "ArrowDown" ? 1 : -1;
                    const next = (current + step + visible.length) % visible.length;
                    highlight(items.indexOf(visible[next]));
                }

                if (event.key === "Escape" && isOpen()) {
                    close();
                    trigger.focus();
                }
            });

            instances.set(select, close);
        });
    }

    (window as unknown as Window & { Select: SelectAPI }).Select = { init };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();
