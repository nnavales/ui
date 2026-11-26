(() => {
    interface NavMenuInstance {
        host: HTMLElement;
        detachedAt?: number;
        onOutsidePointerDown: (event: PointerEvent) => void;
        onKeyDown: (event: KeyboardEvent) => void;
        onViewportChange: () => void;
    }

    type NavMenuAPI = {
        init(root?: ParentNode): void;
    };

    type WindowWithNavigationMenu = Window & { NavigationMenu: NavMenuAPI };

    const findAll = (
        root: ParentNode & { matches?: (selector: string) => boolean },
        selector: string,
    ): Element[] => [
        ...(root.matches && root.matches(selector) ? [root as unknown as Element] : []),
        ...root.querySelectorAll(selector),
    ];

    let uid = 0;

    const instances = new Set<NavMenuInstance>();

    const eachInstance = (callback: (api: NavMenuInstance) => void): void => {
        instances.forEach((api) => {
            // Keep detached instances registered: a host moved through a
            // DocumentFragment is often reattached a moment later.
            if (!api.host.isConnected) {
                if (!api.detachedAt) {
                    api.detachedAt = Date.now();
                    setTimeout(() => {
                        if (!api.host.isConnected) instances.delete(api);
                        else api.detachedAt = 0;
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
    window.addEventListener("resize", () => eachInstance((api) => api.onViewportChange()), { passive: true });

    function init(root: ParentNode = document): void {
        findAll(root, ".navigation-menu").forEach((node) => {
            const nav = node as HTMLElement & {
                dataset: DOMStringMap & { navMenuReady?: string };
            };
            if (nav.dataset.navMenuReady) return;
            nav.dataset.navMenuReady = "true";

            const items = Array.from(nav.querySelectorAll<HTMLElement>(":scope .navigation-menu-item"));
            const indicator = nav.querySelector<HTMLElement>(":scope > .navigation-menu-indicator");
            let current: HTMLElement | null = null;
            let closeTimer: number | undefined;

            const moveIndicator = (item: HTMLElement | null): void => {
                if (!indicator || !item) return;
                const navRect = nav.getBoundingClientRect();
                const trigger = item.querySelector<HTMLElement>(":scope > .navigation-menu-trigger");
                if (!trigger) return;
                const rect = trigger.getBoundingClientRect();

                const rowOffset = navRect.bottom - rect.bottom;
                indicator.style.width = `${rect.width}px`;
                indicator.style.transform =
                    `translate(${rect.left - navRect.left}px, ${-rowOffset}px)`;
                indicator.style.opacity = "1";
            };

            const triggerOf = (item: HTMLElement): HTMLElement | null =>
                item.querySelector<HTMLElement>(":scope > .navigation-menu-trigger");
            const clearActive = (): void => {
                items.forEach((other) => {
                    other.removeAttribute("data-active");
                    other.querySelector<HTMLElement>(":scope > .navigation-menu-link")
                        ?.removeAttribute("aria-current");
                });
                if (indicator) indicator.style.opacity = "0";
            };

            const open = (item: HTMLElement): void => {
                clearTimeout(closeTimer);
                if (current === item) return;
                if (current) {
                    current.removeAttribute("data-open");
                    triggerOf(current)?.setAttribute("aria-expanded", "false");
                }
                current = item;
                item.setAttribute("data-open", "");
                triggerOf(item)?.setAttribute("aria-expanded", "true");
                moveIndicator(item);
            };

            const close = (): void => {
                if (!current) return;
                current.removeAttribute("data-open");
                triggerOf(current)?.setAttribute("aria-expanded", "false");
                current = null;
                if (indicator) indicator.style.opacity = "0";
            };

            const uidPrefix = `navigation-${++uid}`;
            items.forEach((item, index) => {
                const directLink = item.querySelector<HTMLElement>(":scope > .navigation-menu-link");
                if (directLink) {
                    directLink.addEventListener("click", () => {
                        clearActive();
                        item.setAttribute("data-active", "");
                        directLink.setAttribute("aria-current", "page");
                        moveIndicator(item);
                    });
                }

                const trigger = item.querySelector<HTMLElement>(":scope > .navigation-menu-trigger");
                if (trigger) {
                    const content = item.querySelector<HTMLElement>(":scope > .navigation-menu-content");
                    if (content) {
                        if (!content.id) content.id = `${uidPrefix}-content-${index}`;
                        trigger.setAttribute("aria-controls", content.id);
                    }
                    trigger.setAttribute("aria-haspopup", "menu");
                    trigger.setAttribute("aria-expanded", "false");
                    trigger.addEventListener("pointerenter", () => open(item));
                    trigger.addEventListener("focus", () => open(item));
                    trigger.addEventListener("click", (event: MouseEvent) => {
                        event.stopPropagation();
                        if (current === item) close();
                        else open(item);
                    });
                }
            });

            nav.addEventListener("pointerleave", () => {
                clearTimeout(closeTimer);
                closeTimer = setTimeout(() => {
                    if (!nav.isConnected) {
                        closeTimer = undefined;
                        return;
                    }
                    close();
                }, 60);
            });
            nav.addEventListener("pointerenter", () => clearTimeout(closeTimer));

            const api: NavMenuInstance = {
                host: nav,
                onOutsidePointerDown: (event: PointerEvent): void => {
                    if (!nav.contains(event.target as Node | null)) close();
                },

                onKeyDown: (event: KeyboardEvent): void => {
                    if (event.key === "Escape") {
                        if (!current) return;
                        close();
                        return;
                    }
                    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;

                    const triggers = items
                        .map((item) => item.querySelector<HTMLElement>(":scope > .navigation-menu-trigger"))
                        .filter((trigger): trigger is HTMLElement => trigger !== null);
                    if (!triggers.length) return;

                    const active = document.activeElement;
                    const index = triggers.findIndex((trigger) => trigger === active);
                    if (index < 0) return;

                    event.preventDefault();
                    const step = event.key === "ArrowRight" ? 1 : -1;
                    const next = triggers[(index + step + triggers.length) % triggers.length];
                    next.focus();
                    const target = next.closest<HTMLElement>(".navigation-menu-item");
                    if (target) open(target);
                },

                onViewportChange: (): void => {
                    if (current) moveIndicator(current);
                },
            };
            instances.add(api);
        });
    }

    (window as unknown as WindowWithNavigationMenu).NavigationMenu = { init };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();
