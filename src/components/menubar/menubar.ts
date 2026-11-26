(() => {
    type MenubarRoot = HTMLElement & {
        dataset: DOMStringMap & { menubarReady?: string };
    };

    type MenubarInstance = {
        host: MenubarRoot;
        observers: MutationObserver[];
        abortController: AbortController;
        detachedAt?: number;
        onOutsidePointerDown?: (event: PointerEvent) => void;
        onKeyDown?: (event: KeyboardEvent) => void;
        onViewportChange?: () => void;
    };

    type MenubarAPI = {
        init(root?: ParentNode): void;
        destroy(host?: MenubarRoot): void;
    };

    type MenubarWindow = Window & { Menubar: MenubarAPI };

    const findAll = (
        root: ParentNode & { matches?: (selector: string) => boolean },
        selector: string,
    ): Element[] => [
        ...(root.matches && root.matches(selector) ? [root as unknown as Element] : []),
        ...root.querySelectorAll(selector),
    ];

    const SELECTOR =
        ".menubar-item, .menubar-sub-trigger, .menubar-checkbox-item, .menubar-radio-item";

    const actionValue = (item: HTMLElement): string =>
        item.dataset.value || (item.textContent ?? "").trim();

    const win = window as unknown as MenubarWindow;

    let uid = 0;

    const instances = new Set<MenubarInstance>();

    const disconnectObservers = (api: MenubarInstance): void => {
        (api.observers || []).forEach((observer) => observer.disconnect());
        api.observers = [];
    };

    const eachInstance = (callback: (api: MenubarInstance) => void): void => {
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

    document.addEventListener("pointerdown", (event) => {
        eachInstance((api) => api.onOutsidePointerDown && api.onOutsidePointerDown(event));
    });
    document.addEventListener("keydown", (event) => {
        eachInstance((api) => api.onKeyDown && api.onKeyDown(event));
    });
    win.addEventListener("resize", () => eachInstance((api) => api.onViewportChange?.()), { passive: true });
    win.addEventListener("scroll", () => eachInstance((api) => api.onViewportChange?.()), { passive: true, capture: true });

    function init(root: ParentNode = document): void {
        findAll(root, ".menubar").forEach((node) => {
            const menubar = node as MenubarRoot;
            if (menubar.dataset.menubarReady) return;
            menubar.dataset.menubarReady = "true";

            const abortController = new AbortController();
            const signal = abortController.signal;
            const api: MenubarInstance = { host: menubar, observers: [], abortController };
            let menus = Array.from(menubar.querySelectorAll<HTMLElement>(":scope > .menubar-menu"));
            let current: HTMLElement | null = null;

            const contentOf = (menu: HTMLElement): HTMLElement | null =>
                menu.querySelector<HTMLElement>(":scope > .menubar-content");
            const triggerOf = (menu: HTMLElement): HTMLElement | null =>
                menu.querySelector<HTMLElement>(":scope > .menubar-trigger");
            menus = menus.filter((menu) => triggerOf(menu) && contentOf(menu));

            // Roving tabindex: only the active top-level trigger is a tab stop.
            const triggers = menus
                .map(triggerOf)
                .filter((trigger): trigger is HTMLElement => trigger !== null);
            const setActiveTrigger = (index: number): void => {
                triggers.forEach((trigger, i) => { trigger.tabIndex = i === index ? 0 : -1; });
            };
            setActiveTrigger(0);

            const syncDisabled = (el: HTMLElement): void => {
                if (el.hasAttribute("data-disabled")) el.setAttribute("aria-disabled", "true");
                else el.removeAttribute("aria-disabled");
            };

            const uidPrefix = `menubar-${++uid}`;
            menubar.setAttribute("role", "menubar");
            menus.forEach((menu, menuIndex) => {
                const trigger = triggerOf(menu);
                if (trigger) trigger.setAttribute("role", "menuitem");
                const content = contentOf(menu);
                if (!content) return;
                content.setAttribute("role", "menu");
                content.querySelectorAll<HTMLElement>(SELECTOR).forEach((el, index) => {
                    if (!el.id) el.id = `${uidPrefix}-${menuIndex}-item-${index}`;
                    if (!el.hasAttribute("role")) {
                        el.setAttribute("role",
                            el.classList.contains("menubar-checkbox-item") ? "menuitemcheckbox" :
                            el.classList.contains("menubar-radio-item") ? "menuitemradio" : "menuitem");
                    }
                    syncDisabled(el);
                });
                const observer = new MutationObserver((records) => {
                    records.forEach((record) => syncDisabled(record.target as HTMLElement));
                });
                observer.observe(content, { subtree: true, attributes: true, attributeFilter: ["data-disabled"] });
                api.observers.push(observer);
            });

            const highlight = (menu: HTMLElement, item: HTMLElement | null): void => {
                const content = contentOf(menu);
                if (!content) return;
                content.querySelectorAll<HTMLElement>(SELECTOR).forEach((el) => {
                    if (el === item) {
                        el.setAttribute("data-highlighted", "");
                        content.setAttribute("aria-activedescendant", el.id);
                    } else el.removeAttribute("data-highlighted");
                });
                if (!item) content.removeAttribute("aria-activedescendant");
            };

            const place = (menu: HTMLElement): void => {
                const trigger = triggerOf(menu);
                const content = contentOf(menu);
                if (!trigger || !content) return;

                const t = trigger.getBoundingClientRect();
                const c = content.getBoundingClientRect();
                const gap = 4;

                let top = t.bottom + gap;
                if (top + c.height > win.innerHeight - gap && t.top - gap - c.height > gap) {
                    top = t.top - gap - c.height;
                }

                let left = t.left;
                if (left + c.width > win.innerWidth - gap) {
                    left = Math.max(gap, win.innerWidth - c.width - gap);
                }

                content.style.top = `${top}px`;
                content.style.left = `${left}px`;
            };

            const closeMenu = (menu: HTMLElement | null): void => {
                if (!menu) return;
                const hadFocus = contentOf(menu)?.contains(document.activeElement);
                menu.removeAttribute("data-open");
                triggerOf(menu)?.setAttribute("aria-expanded", "false");
                if (hadFocus) triggerOf(menu)?.focus();
                highlight(menu, null);
                menu.querySelectorAll<HTMLElement>(".menubar-sub").forEach((sub) => {
                    sub.removeAttribute("data-open");
                    sub.querySelector(":scope > .menubar-sub-trigger")
                        ?.setAttribute("aria-expanded", "false");
                });
            };

            const openMenu = (menu: HTMLElement): void => {
                if (current === menu) return;
                if (current) closeMenu(current);
                current = menu;
                menu.setAttribute("data-open", "");
                triggerOf(menu)?.setAttribute("aria-expanded", "true");
                const content = contentOf(menu);
                if (content) {
                    content.tabIndex = -1;
                    content.focus();
                    const first = Array.from(content.querySelectorAll<HTMLElement>(SELECTOR))
                        .find((el) => !el.hasAttribute("data-disabled") && el.getClientRects().length);
                    if (first) highlight(menu, first);
                }
                requestAnimationFrame(() => place(menu));
            };

            const toggle = (menu: HTMLElement): void => {
                if (current === menu) {
                    closeMenu(menu);
                    current = null;
                } else {
                    openMenu(menu);
                }
            };

            menus.forEach((menu, menuIndex) => {
                const trigger = triggerOf(menu);
                const content = contentOf(menu);
                if (!trigger || !content) return;

                trigger.setAttribute("aria-haspopup", "menu");
                trigger.setAttribute("aria-expanded", "false");

                trigger.addEventListener("click", (event) => {
                    event.stopPropagation();
                    setActiveTrigger(menuIndex);
                    toggle(menu);
                }, { signal });

                trigger.addEventListener("pointerenter", () => {
                    if (current && current !== menu) openMenu(menu);
                }, { signal });

                content.querySelectorAll<HTMLElement>(".menubar-item, .menubar-checkbox-item").forEach((item) => {
                    item.addEventListener("click", () => {
                        if (item.hasAttribute("data-disabled")) return;

                        if (item.classList.contains("menubar-checkbox-item")) {
                            const checked = item.hasAttribute("data-checked");
                            if (checked) item.removeAttribute("data-checked");
                            else item.setAttribute("data-checked", "");
                            item.setAttribute("aria-checked", String(!checked));
                            menubar.dispatchEvent(
                                new CustomEvent("menubaraction", {
                                    detail: {
                                        value: actionValue(item),
                                        checked: !checked,
                                    },
                                    bubbles: true,
                                })
                            );
                        } else {
                            menubar.dispatchEvent(
                                new CustomEvent("menubaraction", {
                                    detail: { value: actionValue(item) },
                                    bubbles: true,
                                })
                            );
                        }
                        closeMenu(menu);
                        current = null;
                    }, { signal });
                });

                content.querySelectorAll<HTMLElement>(".menubar-radio-item").forEach((item) => {
                    item.addEventListener("click", () => {
                        if (item.hasAttribute("data-disabled")) return;
                        const group = item.closest(".menubar-radio-group") || content;
                        group.querySelectorAll<HTMLElement>(".menubar-radio-item").forEach((other) => {
                            other.removeAttribute("data-checked");
                            other.setAttribute("aria-checked", "false");
                        });
                        item.setAttribute("data-checked", "");
                        item.setAttribute("aria-checked", "true");
                        menubar.dispatchEvent(
                            new CustomEvent("menubaraction", {
                                detail: {
                                    value: actionValue(item),
                                    checked: true,
                                },
                                bubbles: true,
                            })
                        );
                        closeMenu(menu);
                        current = null;
                    }, { signal });
                });

                content.querySelectorAll<HTMLElement>(".menubar-sub").forEach((sub) => {
                    const subTrigger = sub.querySelector<HTMLElement>(":scope > .menubar-sub-trigger");
                    const subContent = sub.querySelector<HTMLElement>(":scope > .menubar-sub-content");
                    if (!subTrigger || !subContent) return;

                    let closeTimer: number | undefined;
                    const placeSub = (): void => {
                        const r = subTrigger.getBoundingClientRect();
                        const s = subContent.getBoundingClientRect();
                        const gap = 4;
                        let left = r.right + gap;
                        let top = r.top;

                        if (left + s.width > win.innerWidth - gap) {
                            left = Math.max(gap, r.left - s.width - gap);
                        }
                        if (top + s.height > win.innerHeight - gap) {
                            top = Math.max(gap, win.innerHeight - s.height - gap);
                        }
                        subContent.style.top = `${top}px`;
                        subContent.style.left = `${left}px`;
                    };

                    subTrigger.setAttribute("aria-haspopup", "menu");
                    subTrigger.setAttribute("aria-expanded", "false");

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

                    subContent.querySelectorAll<HTMLElement>(".menubar-item").forEach((item) => {
                        item.addEventListener("click", () => {
                            if (item.hasAttribute("data-disabled")) return;
                            menubar.dispatchEvent(
                                new CustomEvent("menubaraction", {
                                    detail: { value: actionValue(item) },
                                    bubbles: true,
                                })
                            );
                            closeMenu(menu);
                            current = null;
                        }, { signal });
                    });
                });
            });

            api.onOutsidePointerDown = (event) => {
                if (current && !menubar.contains(event.target as Node | null)) {
                    closeMenu(current);
                    current = null;
                }
            };

            api.onKeyDown = (event) => {
                // With nothing open, move between top-level triggers when one
                // has focus (roving focus + Home/End), before the early return.
                if (!current) {
                    const activeIndex = triggers.indexOf(document.activeElement as HTMLElement);
                    if (activeIndex !== -1) {
                        if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
                            event.preventDefault();
                            const step = event.key === "ArrowRight" ? 1 : -1;
                            const nextIndex = (activeIndex + step + triggers.length) % triggers.length;
                            setActiveTrigger(nextIndex);
                            triggers[nextIndex].focus();
                            return;
                        }
                        if (event.key === "Home" || event.key === "End") {
                            event.preventDefault();
                            const nextIndex = event.key === "Home" ? 0 : triggers.length - 1;
                            setActiveTrigger(nextIndex);
                            triggers[nextIndex].focus();
                            return;
                        }
                    }
                    return;
                }

                if (event.key === "Escape") {
                    const trigger = triggerOf(current);
                    closeMenu(current);
                    current = null;
                    trigger?.focus();
                    return;
                }

                if (event.key === "ArrowDown" || event.key === "ArrowUp" ||
                    event.key === "Enter" || event.key === " ") {
                    const content = contentOf(current);
                    if (!content) return;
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
                    const active = items.findIndex((el) => el.hasAttribute("data-highlighted"));
                    const step = event.key === "ArrowDown" ? 1 : -1;
                    highlight(current, items[(active + step + items.length) % items.length]);
                    return;
                }

                if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
                    event.preventDefault();
                    const index = menus.indexOf(current);
                    const step = event.key === "ArrowRight" ? 1 : -1;
                    const nextIndex = (index + step + menus.length) % menus.length;
                    const next = menus[nextIndex];
                    setActiveTrigger(nextIndex);
                    openMenu(next);
                    triggerOf(next)?.focus();
                }
            };

            api.onViewportChange = () => { if (current) place(current); };
            instances.add(api);
        });
    }

    const destroy = (host?: MenubarRoot): void => {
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
            delete host.dataset.menubarReady;
        }
    };

    win.Menubar = { init, destroy };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();
