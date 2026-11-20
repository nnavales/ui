(() => {
    function init(root = document) {
        root.querySelectorAll(".navigation-menu").forEach((nav) => {
            if (nav.dataset.navMenuReady) return;
            nav.dataset.navMenuReady = "true";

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

                indicator.style.width = `${rect.width}px`;
                indicator.style.transform = `translateX(${rect.left - navRect.left}px)`;
                indicator.style.opacity = "1";
            };

            const open = (item) => {
                clearTimeout(closeTimer);
                if (current === item) return;
                if (current) current.removeAttribute("data-open");
                current = item;
                item.setAttribute("data-open", "");
                moveIndicator(item);
            };

            const close = () => {
                if (!current) return;
                current.removeAttribute("data-open");
                current = null;
                if (indicator) indicator.style.opacity = "0";
            };

            items.forEach((item) => {
                const directLink = item.querySelector(":scope > .navigation-menu-link");
                if (directLink) {
                    directLink.addEventListener("click", () => {
                        items.forEach((other) => other.removeAttribute("data-active"));
                        item.setAttribute("data-active", "");
                        moveIndicator(item);
                    });
                }

                const trigger = item.querySelector(":scope > .navigation-menu-trigger");
                if (trigger) {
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
                closeTimer = setTimeout(close, 150);
            });
            nav.addEventListener("pointerenter", () => clearTimeout(closeTimer));

            const clearActive = () => {
                items.forEach((other) => other.removeAttribute("data-active"));
                if (indicator) indicator.style.opacity = "0";
            };

            document.addEventListener("pointerdown", (event) => {
                if (!nav.contains(event.target)) {
                    close();
                    clearActive();
                }
            });

            document.addEventListener("keydown", (event) => {
                if (event.key === "Escape") {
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
            });

            window.addEventListener("resize", () => {
                if (current) moveIndicator(current);
            });
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();
