(() => {
    const findAll = (root, selector) => [
        ...(root.matches && root.matches(selector) ? [root] : []),
        ...root.querySelectorAll(selector),
    ];

    let uid = 0;

    const instances = new Set();

    const eachInstance = (callback) => {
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

    document.addEventListener("pointerdown", (event) => {
        eachInstance((api) => api.onOutsidePointerDown && api.onOutsidePointerDown(event));
    });
    document.addEventListener("keydown", (event) => {
        eachInstance((api) => api.onKeyDown && api.onKeyDown(event));
    });
    window.addEventListener("resize", () => eachInstance((api) => api.onViewportChange()), { passive: true });

    function init(root = document) {
        findAll(root, ".navigation-menu").forEach((nav) => {
            if (nav.dataset.navMenuReady) return;
            nav.dataset.navMenuReady = "true";

            const api = { host: nav };
            const items = Array.from(nav.querySelectorAll(":scope .navigation-menu-item"));
            const indicator = nav.querySelector(":scope > .navigation-menu-indicator");
            let current = null;
            let closeTimer;

            const moveIndicator = (item) => {
                if (!indicator || !item) return;
                const navRect = nav.getBoundingClientRect();
                const trigger = item.querySelector(":scope > .navigation-menu-trigger");
                if (!trigger) return;
                const rect = trigger.getBoundingClientRect();

                const rowOffset = navRect.bottom - rect.bottom;
                indicator.style.width = `${rect.width}px`;
                indicator.style.transform =
                    `translate(${rect.left - navRect.left}px, ${-rowOffset}px)`;
                indicator.style.opacity = "1";
            };

            const triggerOf = (item) => item.querySelector(":scope > .navigation-menu-trigger");

            const open = (item) => {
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

            const close = () => {
                if (!current) return;
                current.removeAttribute("data-open");
                triggerOf(current)?.setAttribute("aria-expanded", "false");
                current = null;
                if (indicator) indicator.style.opacity = "0";
            };

            const uidPrefix = `navigation-${++uid}`;
            items.forEach((item, index) => {
                const directLink = item.querySelector(":scope > .navigation-menu-link");
                if (directLink) {
                    directLink.addEventListener("click", () => {
                        items.forEach((other) => {
                            other.removeAttribute("data-active");
                            other.querySelector(":scope > .navigation-menu-link")
                                ?.removeAttribute("aria-current");
                        });
                        item.setAttribute("data-active", "");
                        directLink.setAttribute("aria-current", "page");
                        moveIndicator(item);
                    });
                }

                const trigger = item.querySelector(":scope > .navigation-menu-trigger");
                if (trigger) {
                    const content = item.querySelector(":scope > .navigation-menu-content");
                    if (content) {
                        if (!content.id) content.id = `${uidPrefix}-content-${index}`;
                        trigger.setAttribute("aria-controls", content.id);
                    }
                    trigger.setAttribute("aria-haspopup", "menu");
                    trigger.setAttribute("aria-expanded", "false");
                    trigger.addEventListener("pointerenter", () => open(item));
                    trigger.addEventListener("focus", () => open(item));
                    trigger.addEventListener("click", (event) => {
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
                        closeTimer = null;
                        return;
                    }
                    close();
                }, 150);
            });
            nav.addEventListener("pointerenter", () => clearTimeout(closeTimer));

            const clearActive = () => {
                items.forEach((other) => {
                    other.removeAttribute("data-active");
                    other.querySelector(":scope > .navigation-menu-link")
                        ?.removeAttribute("aria-current");
                });
                if (indicator) indicator.style.opacity = "0";
            };

            api.onOutsidePointerDown = (event) => {
                if (!nav.contains(event.target)) {
                    close();
                    clearActive();
                }
            };

            api.onKeyDown = (event) => {
                if (event.key === "Escape") {
                    if (!current) return;
                    close();
                    clearActive();
                    return;
                }
                if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;

                const triggers = items
                    .map((item) => item.querySelector(":scope > .navigation-menu-trigger"))
                    .filter(Boolean);
                if (!triggers.length) return;

                const active = document.activeElement;
                let index = triggers.indexOf(active);
                if (index < 0) return;

                event.preventDefault();
                const step = event.key === "ArrowRight" ? 1 : -1;
                const next = triggers[(index + step + triggers.length) % triggers.length];
                next.focus();
                open(next.closest(".navigation-menu-item"));
            };

            api.onViewportChange = () => {
                if (current) moveIndicator(current);
            };
            instances.add(api);
        });
    }

    window.NavigationMenu = { init };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();
