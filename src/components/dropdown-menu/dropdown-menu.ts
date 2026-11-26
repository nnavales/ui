(() => {
    type DropdownMenuElement = HTMLElement & {
        dataset: DOMStringMap & { dropdownReady?: string };
    };

    type DropdownActionDetail = {
        value: string;
        checked?: boolean;
    };

    type DropdownAPI = {
        host: DropdownMenuElement;
        observers: MutationObserver[];
        abortController: AbortController;
        detachedAt?: number;
        onOutsidePointerDown?: (event: PointerEvent) => void;
        onKeyDown?: (event: KeyboardEvent) => void;
        onViewportChange?: () => void;
    };

    type DropdownMenuAPI = {
        init(root?: ParentNode): void;
        destroy(host?: DropdownMenuElement): void;
    };

    const findAll = (
        root: ParentNode & { matches?: (selector: string) => boolean },
        selector: string,
    ): Element[] => [
        ...(root.matches && root.matches(selector) ? [root as unknown as Element] : []),
        ...root.querySelectorAll(selector),
    ];

    const SELECTOR =
        ".dropdown-menu-item, .dropdown-menu-sub-trigger, .dropdown-menu-checkbox-item, .dropdown-menu-radio-item";

    let uid = 0;

    const instances = new Set<DropdownAPI>();

    const disconnectObservers = (api: DropdownAPI): void => {
        (api.observers || []).forEach((observer) => observer.disconnect());
        api.observers = [];
    };

    const eachInstance = (callback: (api: DropdownAPI) => void): void => {
        instances.forEach((api) => {
            // Keep detached instances registered: a host moved through a
            // DocumentFragment is often reattached a moment later.
            if (!api.host.isConnected) {
                if (!api.detachedAt) {
                    api.detachedAt = Date.now();
                    setTimeout(() => {
                        if (!api.host.isConnected) {
                            disconnectObservers(api);
                            instances.delete(api);
                        } else api.detachedAt = 0;
                    }, 1000);
                }
                return;
            }
            api.detachedAt = 0;
            callback(api);
        });
    };

    document.addEventListener("pointerdown", (event: PointerEvent) => {
        eachInstance((api) => api.onOutsidePointerDown && api.onOutsidePointerDown(event));
    });
    document.addEventListener("keydown", (event: KeyboardEvent) => {
        eachInstance((api) => api.onKeyDown && api.onKeyDown(event));
    });
    window.addEventListener("resize", () => eachInstance((api) => api.onViewportChange?.()), { passive: true });
    window.addEventListener("scroll", () => eachInstance((api) => api.onViewportChange?.()), { passive: true, capture: true });

    function init(root: ParentNode = document): void {
        findAll(root, ".dropdown-menu").forEach((node) => {
            const menu = node as DropdownMenuElement;
            if (menu.dataset.dropdownReady) return;
            menu.dataset.dropdownReady = "true";

            const trigger = menu.querySelector<HTMLElement>(".dropdown-menu-trigger");
            const content = menu.querySelector<HTMLElement>(":scope > .dropdown-menu-content");
            if (!trigger || !content) return;

            const abortController = new AbortController();
            const signal = abortController.signal;
            const api: DropdownAPI = { host: menu, observers: [], abortController };

            const align = menu.dataset.align || "start";
            const isOpen = (): boolean => menu.hasAttribute("data-open");

            const place = (): void => {
                const t = trigger.getBoundingClientRect();
                const c = content.getBoundingClientRect();
                const gap = 4;

                let left: number;
                if (align === "end") left = t.right - c.width;
                else if (align === "center") left = t.left + (t.width - c.width) / 2;
                else left = t.left;

                let top = t.bottom + gap;
                if (top + c.height > window.innerHeight - gap && t.top - gap - c.height > gap) {
                    top = t.top - gap - c.height;
                }

                left = Math.max(gap, Math.min(left, window.innerWidth - c.width - gap));
                top = Math.max(gap, Math.min(top, window.innerHeight - c.height - gap));

                content.style.top = `${top}px`;
                content.style.left = `${left}px`;
            };

            const uidPrefix = `dropdown-${++uid}`;
            content.setAttribute("role", "menu");
            const syncDisabled = (el: Element): void => {
                if (el.hasAttribute("data-disabled")) el.setAttribute("aria-disabled", "true");
                else el.removeAttribute("aria-disabled");
            };
            content.querySelectorAll(SELECTOR).forEach((el, index) => {
                if (!el.id) el.id = `${uidPrefix}-item-${index}`;
                if (!el.hasAttribute("role")) {
                    el.setAttribute("role",
                        el.classList.contains("dropdown-menu-checkbox-item") ? "menuitemcheckbox" :
                        el.classList.contains("dropdown-menu-radio-item") ? "menuitemradio" : "menuitem");
                }
                syncDisabled(el);
            });
            const observer = new MutationObserver((records) => {
                records.forEach((record) => syncDisabled(record.target as Element));
            });
            observer.observe(content, { subtree: true, attributes: true, attributeFilter: ["data-disabled"] });
            api.observers.push(observer);

            const highlight = (item: Element | null | undefined): void => {
                content.querySelectorAll(SELECTOR).forEach((el) => {
                    if (el === item) {
                        el.setAttribute("data-highlighted", "");
                        content.setAttribute("aria-activedescendant", el.id);
                    } else el.removeAttribute("data-highlighted");
                });
                if (!item) content.removeAttribute("aria-activedescendant");
            };

            const open = (): void => {
                if (isOpen()) return;
                menu.setAttribute("data-open", "");
                trigger.setAttribute("aria-expanded", "true");
                content.tabIndex = -1;
                content.focus();
                requestAnimationFrame(place);
            };

            const close = (): void => {
                if (!isOpen()) return;
                const hadFocus = content.contains(document.activeElement);
                menu.removeAttribute("data-open");
                trigger.setAttribute("aria-expanded", "false");
                highlight(null);
                menu.querySelectorAll(".dropdown-menu-sub").forEach((sub) => {
                    sub.removeAttribute("data-open");
                    sub.querySelector(":scope > .dropdown-menu-sub-trigger")
                        ?.setAttribute("aria-expanded", "false");
                });
                if (hadFocus) trigger.focus();
            };

            trigger.setAttribute("aria-haspopup", "menu");
            trigger.setAttribute("aria-expanded", "false");

            trigger.addEventListener("click", (event) => {
                event.stopPropagation();
                if (isOpen()) close();
                else open();
            }, { signal });

            api.onOutsidePointerDown = (event) => {
                if (isOpen() && !menu.contains(event.target as Node | null)) close();
            };

            api.onKeyDown = (event) => {
                if (!isOpen()) return;
                if (event.key === "Escape") {
                    close();
                    trigger.focus();
                    return;
                }
                if (event.key !== "ArrowDown" && event.key !== "ArrowUp" &&
                    event.key !== "Enter" && event.key !== " ") return;

                const items = Array.from(content.querySelectorAll<HTMLElement>(SELECTOR))
                    .filter((el) => !el.hasAttribute("data-disabled") && el.getClientRects().length);

                if (event.key === "Enter" || event.key === " ") {
                    const active = items.find((el) => el.hasAttribute("data-highlighted"));
                    if (active) {
                        event.preventDefault();
                        active.click();
                    }
                    return;
                }

                event.preventDefault();
                if (!items.length) return;
                const current = items.findIndex((el) => el.hasAttribute("data-highlighted"));
                const step = event.key === "ArrowDown" ? 1 : -1;
                highlight(items[(current + step + items.length) % items.length]);
            };

            content.querySelectorAll<HTMLElement>(".dropdown-menu-item, .dropdown-menu-checkbox-item").forEach((item) => {
                item.addEventListener("click", () => {
                    if (item.hasAttribute("data-disabled")) return;

                    if (item.classList.contains("dropdown-menu-checkbox-item")) {
                        const checked = item.hasAttribute("data-checked");
                        if (checked) item.removeAttribute("data-checked");
                        else item.setAttribute("data-checked", "");
                        item.setAttribute("aria-checked", String(!checked));
                        menu.dispatchEvent(
                            new CustomEvent<DropdownActionDetail>("dropdownaction", {
                                detail: {
                                    value: item.dataset.value || (item.textContent ?? "").trim(),
                                    checked: !checked,
                                },
                                bubbles: true,
                            })
                        );
                    } else {
                        menu.dispatchEvent(
                            new CustomEvent<DropdownActionDetail>("dropdownaction", {
                                detail: { value: item.dataset.value || (item.textContent ?? "").trim() },
                                bubbles: true,
                            })
                        );
                    }
                    close();
                }, { signal });
            });

            content.querySelectorAll<HTMLElement>(".dropdown-menu-radio-item").forEach((item) => {
                item.addEventListener("click", () => {
                    if (item.hasAttribute("data-disabled")) return;
                    const group = item.closest(".dropdown-menu-radio-group") || content;
                    group.querySelectorAll<HTMLElement>(".dropdown-menu-radio-item").forEach((other) => {
                        other.removeAttribute("data-checked");
                        other.setAttribute("aria-checked", "false");
                    });
                    item.setAttribute("data-checked", "");
                    item.setAttribute("aria-checked", "true");
                    menu.dispatchEvent(
                        new CustomEvent<DropdownActionDetail>("dropdownaction", {
                            detail: {
                                value: item.dataset.value || (item.textContent ?? "").trim(),
                                checked: true,
                            },
                            bubbles: true,
                        })
                    );
                    close();
                }, { signal });
            });

            content.querySelectorAll(".dropdown-menu-sub").forEach((sub) => {
                const subTrigger = sub.querySelector<HTMLElement>(":scope > .dropdown-menu-sub-trigger");
                const subContent = sub.querySelector<HTMLElement>(":scope > .dropdown-menu-sub-content");
                if (!subTrigger || !subContent) return;

                subTrigger.setAttribute("aria-haspopup", "menu");
                subTrigger.setAttribute("aria-expanded", "false");
                subContent.setAttribute("role", "menu");
                subContent.querySelectorAll(".dropdown-menu-item").forEach((el) => {
                    el.setAttribute("role", "menuitem");
                });

                let closeTimer: ReturnType<typeof setTimeout> | undefined;
                const placeSub = (): void => {
                    const rect = subTrigger.getBoundingClientRect();
                    const subRect = subContent.getBoundingClientRect();
                    const gap = 4;
                    let left = rect.right + gap;
                    let top = rect.top;

                    if (left + subRect.width > window.innerWidth - gap) {
                        left = Math.max(gap, rect.left - subRect.width - gap);
                    }
                    if (top + subRect.height > window.innerHeight - gap) {
                        top = Math.max(gap, window.innerHeight - subRect.height - gap);
                    }

                    subContent.style.top = `${top}px`;
                    subContent.style.left = `${left}px`;
                };

                subTrigger.addEventListener("click", (event) => {
                    event.stopPropagation();
                    const isSubOpen = sub.hasAttribute("data-open");
                    if (isSubOpen) {
                        sub.removeAttribute("data-open");
                        subTrigger.setAttribute("aria-expanded", "false");
                    } else {
                        sub.setAttribute("data-open", "");
                        subTrigger.setAttribute("aria-expanded", "true");
                        requestAnimationFrame(placeSub);
                    }
                }, { signal });

                sub.addEventListener("pointerenter", () => {
                    clearTimeout(closeTimer);
                    sub.setAttribute("data-open", "");
                    subTrigger.setAttribute("aria-expanded", "true");
                    requestAnimationFrame(placeSub);
                }, { signal });
                sub.addEventListener("pointerleave", () => {
                    closeTimer = setTimeout(() => {
                        sub.removeAttribute("data-open");
                        subTrigger.setAttribute("aria-expanded", "false");
                    }, 60);
                }, { signal });

                subContent.querySelectorAll<HTMLElement>(".dropdown-menu-item").forEach((item) => {
                    item.addEventListener("click", () => {
                        if (item.hasAttribute("data-disabled")) return;
                        menu.dispatchEvent(
                            new CustomEvent<DropdownActionDetail>("dropdownaction", {
                                detail: { value: item.dataset.value || (item.textContent ?? "").trim() },
                                bubbles: true,
                            })
                        );
                        close();
                    }, { signal });
                });
            });

            api.onViewportChange = () => { if (isOpen()) place(); };
            instances.add(api);
        });
    }

    const destroy = (host?: DropdownMenuElement): void => {
        instances.forEach((api) => {
            if (api.host !== host) return;
            disconnectObservers(api);
            api.abortController.abort();
            instances.delete(api);
        });
        // A destroyed host must be eligible for a fresh init(): the ready flag
        // would otherwise make init() skip the host and leave it inert.
        if (host) {
            host.removeAttribute("data-open");
            delete host.dataset.dropdownReady;
        }
    };

    (window as unknown as Window & { DropdownMenu: DropdownMenuAPI }).DropdownMenu = { init, destroy };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();
