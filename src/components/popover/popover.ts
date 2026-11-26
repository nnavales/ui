(() => {
    type PopoverController = {
        open(): void;
        close(): void;
    };

    type PopoverHost = HTMLElement & {
        dataset: DOMStringMap & { popoverReady?: string };
        _popover?: PopoverController;
    };

    type PopoverInstance = {
        host: PopoverHost;
        detachedAt?: number;
        onOutsidePointerDown?: (event: PointerEvent) => void;
        onKeyDown?: (event: KeyboardEvent) => void;
        onViewportChange?: () => void;
    };

    type PopoverAPI = {
        init(root?: ParentNode): void;
    };

    const findAll = (
        root: ParentNode & { matches?: (selector: string) => boolean },
        selector: string,
    ): Element[] => [
        ...(root.matches && root.matches(selector) ? [root as unknown as Element] : []),
        ...root.querySelectorAll(selector),
    ];

    const instances = new Set<PopoverInstance>();
    let uid = 0;

    const eachInstance = (callback: (api: PopoverInstance) => void): void => {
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
    window.addEventListener("resize", () => eachInstance((api) => api.onViewportChange?.()), { passive: true });
    window.addEventListener("scroll", () => eachInstance((api) => api.onViewportChange?.()), { passive: true, capture: true });

    function init(root: ParentNode = document): void {
        findAll(root, ".popover, .tooltip, .hover-card").forEach((node) => {
            const host = node as PopoverHost;
            if (host.dataset.popoverReady) return;
            host.dataset.popoverReady = "true";

            const isTooltip = host.classList.contains("tooltip");
            const isHoverCard = host.classList.contains("hover-card");
            const hoverDriven = isTooltip || isHoverCard;

            // Prefer an explicit trigger that is a direct child so a button
            // inside the content can never be mistaken for the trigger.
            const trigger = host.querySelector<HTMLElement>(
                ":scope > .popover-trigger, :scope > .tooltip-trigger, :scope > .hover-card-trigger"
            ) || host.querySelector<HTMLElement>(
                ".popover-trigger, .tooltip-trigger, .hover-card-trigger, button, a, [tabindex]"
            );
            const content = host.querySelector<HTMLElement>(
                ".popover-content, .tooltip-content, .hover-card-content"
            );
            if (!trigger || !content) return;

            const api: PopoverInstance = { host };
            let closeTimer: ReturnType<typeof setTimeout> | undefined;
            const align = host.dataset.align || "center";
            const gap = 8;

            const isOpen = (): boolean => host.hasAttribute("data-open");

            const contentId = `popover-content-${++uid}`;
            if (!content.id) content.id = contentId;
            trigger.setAttribute("aria-controls", content.id);

            const position = (): void => {
                const t = trigger.getBoundingClientRect();
                const c = content.getBoundingClientRect();
                const vw = window.innerWidth;
                const vh = window.innerHeight;

                const sideClass = ["top", "bottom", "left", "right"]
                    .find((name) => ["tooltip", "popover", "hover-card"]
                        .some((prefix) => host.classList.contains(`${prefix}-${name}`)));
                const preferred = host.dataset.side || sideClass ||
                    (isTooltip ? "top" : "bottom");

                // NaN mirrors the original arithmetic when data-side is unrecognized.
                let top = NaN;
                let left = NaN;
                let side = preferred;

                if (preferred === "left" || preferred === "right") {
                    top = t.top + (t.height - c.height) / 2;
                    if (preferred === "left") {
                        left = t.left - gap - c.width;
                        if (left < gap && t.right + gap + c.width < vw - gap) {
                            left = t.right + gap;
                            side = "right";
                        }
                    } else {
                        left = t.right + gap;
                        if (left + c.width > vw - gap && t.left - gap - c.width > gap) {
                            left = t.left - gap - c.width;
                            side = "left";
                        }
                    }
                } else if (preferred === "bottom") {
                    top = t.bottom + gap;
                    if (top + c.height > vh - gap && t.top - gap - c.height > gap) {
                        top = t.top - gap - c.height;
                        side = "top";
                    }
                } else {
                    top = t.top - gap - c.height;
                    if (top < gap && t.bottom + gap + c.height < vh - gap) {
                        top = t.bottom + gap;
                        side = "bottom";
                    }
                }

                if (side === "top" || side === "bottom") {
                    if (align === "start") left = t.left;
                    else if (align === "end") left = t.right - c.width;
                    else left = t.left + (t.width - c.width) / 2;
                }

                left = Math.max(gap, Math.min(left, vw - c.width - gap));
                top = Math.max(gap, Math.min(top, vh - c.height - gap));

                content.style.top = `${top}px`;
                content.style.left = `${left}px`;
                content.setAttribute("data-side", side);
            };

            const open = (): void => {
                if (isOpen()) return;
                host.setAttribute("data-open", "");
                if (!hoverDriven) {
                    trigger.setAttribute("aria-expanded", "true");
                    const target = content.querySelector<HTMLElement>(
                        'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])'
                    );
                    if (target) requestAnimationFrame(() => { if (isOpen()) target.focus(); });
                }
                requestAnimationFrame(() => { if (isOpen()) position(); });
            };

            const close = (): void => {
                if (!isOpen()) return;
                clearTimeout(closeTimer);
                host.removeAttribute("data-open");
                if (!hoverDriven) trigger.setAttribute("aria-expanded", "false");
            };

            host._popover = { open, close };

            if (hoverDriven) {
                const cancelClose = (): void => { clearTimeout(closeTimer); open(); };
                host.addEventListener("pointerenter", cancelClose);
                host.addEventListener("pointerleave", () => {
                    clearTimeout(closeTimer);
                    closeTimer = setTimeout(close, 60);
                });
                host.addEventListener("focusin", cancelClose);
                host.addEventListener("focusout", (event: FocusEvent) => {
                    if (!host.contains(event.relatedTarget as Node | null)) close();
                });
            } else {
                trigger.setAttribute("aria-haspopup", "dialog");
                trigger.setAttribute("aria-expanded", "false");

                trigger.addEventListener("click", (event) => {
                    event.stopPropagation();
                    if (isOpen()) close();
                    else open();
                });
            }

            api.onOutsidePointerDown = (event) => {
                if (isOpen() && !host.contains(event.target as Node | null)) {
                    const hadFocus = host.contains(document.activeElement);
                    close();
                    if (hadFocus) trigger.focus();
                }
            };

            api.onKeyDown = (event) => {
                if (event.key !== "Escape" || !isOpen()) return;
                const hadFocus = host.contains(document.activeElement);
                close();
                if (hadFocus) trigger.focus();
            };

            api.onViewportChange = () => { if (isOpen()) position(); };
            instances.add(api);
        });
    }

    (window as unknown as Window & { Popover: PopoverAPI }).Popover = { init };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();
