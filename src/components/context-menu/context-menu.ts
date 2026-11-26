(() => {
    type MenuElement = HTMLElement & {
        dataset: DOMStringMap & { contextMenuReady?: string };
    };

    type ActionDetail = {
        value: string;
        checked?: boolean;
    };

    type InstanceAPI = {
        host: HTMLElement;
        observers: MutationObserver[];
        abortController: AbortController;
        detachedAt?: number;
        onOutsidePointerDown?: (event: PointerEvent) => void;
        onKeyDown?: (event: KeyboardEvent) => void;
        onViewportChange?: () => void;
    };

    type ContextMenuAPI = {
        init(root?: ParentNode): void;
        destroy(host?: HTMLElement | null): void;
    };

    type WindowWithContextMenu = Window & { ContextMenu: ContextMenuAPI };

    const SELECTOR =
        ".context-menu-item, .context-menu-sub-trigger, .context-menu-checkbox-item, .context-menu-radio-item";

    const findAll = (
        root: ParentNode & { matches?: (selector: string) => boolean },
        selector: string,
    ): Element[] => [
        ...(root.matches && root.matches(selector) ? [root as unknown as Element] : []),
        ...root.querySelectorAll(selector),
    ];

    let uid = 0;

    const instances = new Set<InstanceAPI>();

    const disconnectObservers = (api: InstanceAPI): void => {
        (api.observers || []).forEach((observer) => observer.disconnect());
        api.observers = [];
    };

    const eachInstance = (callback: (api: InstanceAPI) => void): void => {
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
        eachInstance((api) => { if (api.onOutsidePointerDown) api.onOutsidePointerDown(event); });
    });
    document.addEventListener("keydown", (event: KeyboardEvent) => {
        eachInstance((api) => { if (api.onKeyDown) api.onKeyDown(event); });
    });
    window.addEventListener("resize", () => eachInstance((api) => api.onViewportChange?.()), { passive: true });
    window.addEventListener("scroll", () => eachInstance((api) => api.onViewportChange?.()), { passive: true, capture: true });

    function init(root: ParentNode = document): void {
        findAll(root, ".context-menu").forEach((node) => {
            const menu = node as MenuElement;
            if (menu.dataset.contextMenuReady) return;
            menu.dataset.contextMenuReady = "true";

            const trigger = menu.querySelector<HTMLElement>(".context-menu-trigger");
            const content = menu.querySelector<HTMLElement>(":scope > .context-menu-content");
            if (!trigger || !content) return;

            const abortController = new AbortController();
            const signal = abortController.signal;
            const api: InstanceAPI = { host: menu, observers: [], abortController };
            const isOpen = (): boolean => menu.hasAttribute("data-open");

            const place = (x: number, y: number): void => {
                const rect = content.getBoundingClientRect();
                const gap = 4;
                let left = x;
                let top = y;

                if (left + rect.width > window.innerWidth - gap) {
                    left = Math.max(gap, x - rect.width);
                }
                if (top + rect.height > window.innerHeight - gap) {
                    top = Math.max(gap, y - rect.height);
                }

                content.style.top = `${top}px`;
                content.style.left = `${left}px`;
            };

            const uidPrefix = `context-${++uid}`;
            if (trigger.tagName !== "BUTTON") {
                trigger.setAttribute("role", "button");
                if (!trigger.hasAttribute("tabindex")) trigger.tabIndex = 0;
            }
            trigger.setAttribute("aria-haspopup", "menu");
            trigger.setAttribute("aria-expanded", "false");
            content.setAttribute("role", "menu");
            const syncDisabled = (el: Element): void => {
                if (el.hasAttribute("data-disabled")) el.setAttribute("aria-disabled", "true");
                else el.removeAttribute("aria-disabled");
            };
            content.querySelectorAll<HTMLElement>(SELECTOR).forEach((el, index) => {
                if (!el.id) el.id = `${uidPrefix}-item-${index}`;
                if (!el.hasAttribute("role")) {
                    el.setAttribute("role",
                        el.classList.contains("context-menu-checkbox-item") ? "menuitemcheckbox" :
                        el.classList.contains("context-menu-radio-item") ? "menuitemradio" : "menuitem");
                }
                syncDisabled(el);
            });
            const observer = new MutationObserver((records) => {
                records.forEach((record) => syncDisabled(record.target as Element));
            });
            observer.observe(content, { subtree: true, attributes: true, attributeFilter: ["data-disabled"] });
            api.observers.push(observer);

            const highlight = (item: HTMLElement | null): void => {
                content.querySelectorAll<HTMLElement>(SELECTOR).forEach((el) => {
                    if (el === item) {
                        el.setAttribute("data-highlighted", "");
                        content.setAttribute("aria-activedescendant", el.id);
                    } else el.removeAttribute("data-highlighted");
                });
                if (!item) content.removeAttribute("aria-activedescendant");
            };

            let lastX = 0;
            let lastY = 0;
            const open = (x: number, y: number): void => {
                lastX = x;
                lastY = y;
                menu.setAttribute("data-open", "");
                trigger.setAttribute("aria-expanded", "true");
                content.tabIndex = -1;
                content.focus();
                requestAnimationFrame(() => place(lastX, lastY));
            };

            const close = (): void => {
                const hadFocus = content.contains(document.activeElement);
                menu.removeAttribute("data-open");
                trigger.setAttribute("aria-expanded", "false");
                highlight(null);
                menu.querySelectorAll<HTMLElement>(".context-menu-sub").forEach((sub) => {
                    sub.removeAttribute("data-open");
                    sub.querySelector(":scope > .context-menu-sub-trigger")
                        ?.setAttribute("aria-expanded", "false");
                });
                if (hadFocus) trigger.focus();
            };

            trigger.addEventListener("contextmenu", (event) => {
                event.preventDefault();
                open(event.clientX, event.clientY);
            }, { signal });

            trigger.addEventListener("keydown", (event) => {
                if (event.key !== "Enter" && event.key !== " ") return;
                event.preventDefault();
                // Keep the opening key from reaching the document handler, which
                // would immediately activate the highlighted item and close again.
                event.stopPropagation();
                const rect = trigger.getBoundingClientRect();
                open(rect.left, rect.bottom);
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

            content.querySelectorAll<HTMLElement>(".context-menu-item, .context-menu-checkbox-item").forEach((item) => {
                item.addEventListener("click", () => {
                    if (item.hasAttribute("data-disabled")) return;

                    if (item.classList.contains("context-menu-checkbox-item")) {
                        const checked = item.hasAttribute("data-checked");
                        if (checked) item.removeAttribute("data-checked");
                        else item.setAttribute("data-checked", "");
                        item.setAttribute("aria-checked", String(!checked));
                        menu.dispatchEvent(
                            new CustomEvent<ActionDetail>("contextmenuaction", {
                                detail: {
                                    value: item.dataset.value || (item.textContent ?? "").trim(),
                                    checked: !checked,
                                },
                                bubbles: true,
                            })
                        );
                    } else {
                        menu.dispatchEvent(
                            new CustomEvent<ActionDetail>("contextmenuaction", {
                                detail: { value: item.dataset.value || (item.textContent ?? "").trim() },
                                bubbles: true,
                            })
                        );
                    }
                    close();
                }, { signal });
            });

            content.querySelectorAll<HTMLElement>(".context-menu-radio-item").forEach((item) => {
                item.addEventListener("click", () => {
                    if (item.hasAttribute("data-disabled")) return;
                    const group = item.closest<HTMLElement>(".context-menu-radio-group") || content;
                    group.querySelectorAll<HTMLElement>(".context-menu-radio-item").forEach((other) => {
                        other.removeAttribute("data-checked");
                        other.setAttribute("aria-checked", "false");
                    });
                    item.setAttribute("data-checked", "");
                    item.setAttribute("aria-checked", "true");
                    menu.dispatchEvent(
                        new CustomEvent<ActionDetail>("contextmenuaction", {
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

            content.querySelectorAll<HTMLElement>(".context-menu-sub").forEach((sub) => {
                const subTrigger = sub.querySelector<HTMLElement>(":scope > .context-menu-sub-trigger");
                const subContent = sub.querySelector<HTMLElement>(":scope > .context-menu-sub-content");
                if (!subTrigger || !subContent) return;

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

                subContent.querySelectorAll<HTMLElement>(".context-menu-item").forEach((item) => {
                    item.addEventListener("click", () => {
                        if (item.hasAttribute("data-disabled")) return;
                        menu.dispatchEvent(
                            new CustomEvent<ActionDetail>("contextmenuaction", {
                                detail: { value: item.dataset.value || (item.textContent ?? "").trim() },
                                bubbles: true,
                            })
                        );
                        close();
                    }, { signal });
                });
            });

            api.onViewportChange = () => { if (isOpen()) place(lastX, lastY); };
            instances.add(api);
        });
    }

    const destroy = (host?: HTMLElement | null): void => {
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
            delete host.dataset.contextMenuReady;
        }
    };

    (window as unknown as WindowWithContextMenu).ContextMenu = { init, destroy };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();
