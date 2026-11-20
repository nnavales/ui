(() => {
    function init(root = document) {
        root.querySelectorAll(".popover, .tooltip, .hover-card").forEach((host) => {
            if (host.dataset.popoverReady) return;
            host.dataset.popoverReady = "true";

            const isTooltip = host.classList.contains("tooltip");
            const isHoverCard = host.classList.contains("hover-card");
            const hoverDriven = isTooltip || isHoverCard;

            const trigger = host.querySelector(
                ".popover-trigger, .tooltip-trigger, .hover-card-trigger, button, a, [tabindex]"
            );
            const content = host.querySelector(
                ".popover-content, .tooltip-content, .hover-card-content"
            );
            if (!trigger || !content) return;

            const align = host.dataset.align || "center";
            const gap = 8;

            const isOpen = () => host.hasAttribute("data-open");

            const position = () => {
                const t = trigger.getBoundingClientRect();
                const c = content.getBoundingClientRect();
                const vw = window.innerWidth;
                const vh = window.innerHeight;

                const sideClass = ["top", "bottom", "left", "right"]
                    .find((name) => ["tooltip", "popover", "hover-card"]
                        .some((prefix) => host.classList.contains(`${prefix}-${name}`)));
                const preferred = host.dataset.side || sideClass ||
                    (isTooltip ? "top" : "bottom");

                let top;
                let left;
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

            const open = () => {
                if (isOpen()) return;
                host.setAttribute("data-open", "");
                if (!hoverDriven) trigger.setAttribute("aria-expanded", "true");
                requestAnimationFrame(position);
            };

            const close = () => {
                if (!isOpen()) return;
                host.removeAttribute("data-open");
                if (!hoverDriven) trigger.setAttribute("aria-expanded", "false");
            };

            host._popover = { open, close };

            if (hoverDriven) {
                host.addEventListener("pointerenter", open);
                host.addEventListener("pointerleave", close);
                host.addEventListener("focusin", open);
                host.addEventListener("focusout", (event) => {
                    if (!host.contains(event.relatedTarget)) close();
                });
            } else {
                trigger.setAttribute("aria-haspopup", "dialog");
                trigger.setAttribute("aria-expanded", "false");

                trigger.addEventListener("click", (event) => {
                    event.stopPropagation();
                    if (isOpen()) close();
                    else open();
                });

                document.addEventListener("pointerdown", (event) => {
                    if (isOpen() && !host.contains(event.target)) close();
                });

                document.addEventListener("keydown", (event) => {
                    if (event.key === "Escape" && isOpen()) {
                        close();
                        trigger.focus();
                    }
                });
            }

            window.addEventListener("resize", () => { if (isOpen()) position(); });
            window.addEventListener("scroll", () => { if (isOpen()) position(); }, true);
        });
    }

    window.Popover = { init };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();
