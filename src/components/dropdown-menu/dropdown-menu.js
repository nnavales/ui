(() => {
    const SELECTOR =
        ".dropdown-menu-item, .dropdown-menu-sub-trigger, .dropdown-menu-checkbox-item, .dropdown-menu-radio-item";

    function init(root = document) {
        root.querySelectorAll(".dropdown-menu").forEach((menu) => {
            if (menu.dataset.dropdownReady) return;
            menu.dataset.dropdownReady = "true";

            const trigger = menu.querySelector(".dropdown-menu-trigger");
            const content = menu.querySelector(":scope > .dropdown-menu-content");
            if (!trigger || !content) return;

            const align = menu.dataset.align || "start";
            const isOpen = () => menu.hasAttribute("data-open");

            const place = () => {
                const t = trigger.getBoundingClientRect();
                const c = content.getBoundingClientRect();
                const gap = 4;

                let left;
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

            const highlight = (item) => {
                content.querySelectorAll(SELECTOR).forEach((el) => {
                    if (el === item) el.setAttribute("data-highlighted", "");
                    else el.removeAttribute("data-highlighted");
                });
            };

            const open = () => {
                if (isOpen()) return;
                menu.setAttribute("data-open", "");
                trigger.setAttribute("aria-expanded", "true");
                requestAnimationFrame(place);
            };

            const close = () => {
                if (!isOpen()) return;
                menu.removeAttribute("data-open");
                trigger.setAttribute("aria-expanded", "false");
                highlight(null);
                menu.querySelectorAll(".dropdown-menu-sub").forEach((sub) => {
                    sub.removeAttribute("data-open");
                });
            };

            trigger.setAttribute("aria-haspopup", "menu");
            trigger.setAttribute("aria-expanded", "false");

            trigger.addEventListener("click", (event) => {
                event.stopPropagation();
                if (isOpen()) close();
                else open();
            });

            document.addEventListener("pointerdown", (event) => {
                if (isOpen() && !menu.contains(event.target)) close();
            });

            document.addEventListener("keydown", (event) => {
                if (!isOpen()) return;
                if (event.key === "Escape") {
                    close();
                    trigger.focus();
                    return;
                }
                if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;

                event.preventDefault();
                const items = Array.from(content.querySelectorAll(SELECTOR))
                    .filter((el) => !el.hasAttribute("data-disabled"));
                if (!items.length) return;
                const current = items.findIndex((el) => el.hasAttribute("data-highlighted"));
                const step = event.key === "ArrowDown" ? 1 : -1;
                highlight(items[(current + step + items.length) % items.length]);
            });

            content.querySelectorAll(".dropdown-menu-item, .dropdown-menu-checkbox-item").forEach((item) => {
                item.addEventListener("click", () => {
                    if (item.hasAttribute("data-disabled")) return;

                    if (item.classList.contains("dropdown-menu-checkbox-item")) {
                        const checked = item.hasAttribute("data-checked");
                        if (checked) item.removeAttribute("data-checked");
                        else item.setAttribute("data-checked", "");
                        item.setAttribute("aria-checked", String(!checked));
                    } else {
                        menu.dispatchEvent(
                            new CustomEvent("dropdownaction", {
                                detail: { value: item.dataset.value || item.textContent.trim() },
                                bubbles: true,
                            })
                        );
                    }
                    close();
                });
            });

            content.querySelectorAll(".dropdown-menu-radio-item").forEach((item) => {
                item.addEventListener("click", () => {
                    const group = item.closest(".dropdown-menu-radio-group") || content;
                    group.querySelectorAll(".dropdown-menu-radio-item").forEach((other) => {
                        other.removeAttribute("data-checked");
                        other.setAttribute("aria-checked", "false");
                    });
                    item.setAttribute("data-checked", "");
                    item.setAttribute("aria-checked", "true");
                    menu.dispatchEvent(
                        new CustomEvent("dropdownaction", {
                            detail: { value: item.dataset.value || item.textContent.trim() },
                            bubbles: true,
                        })
                    );
                    close();
                });
            });

            content.querySelectorAll(".dropdown-menu-sub").forEach((sub) => {
                const subTrigger = sub.querySelector(":scope > .dropdown-menu-sub-trigger");
                const subContent = sub.querySelector(":scope > .dropdown-menu-sub-content");
                if (!subTrigger || !subContent) return;

                let closeTimer;
                const placeSub = () => {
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

                sub.addEventListener("pointerenter", () => {
                    clearTimeout(closeTimer);
                    sub.setAttribute("data-open", "");
                    requestAnimationFrame(placeSub);
                });
                sub.addEventListener("pointerleave", () => {
                    closeTimer = setTimeout(() => sub.removeAttribute("data-open"), 120);
                });

                subContent.querySelectorAll(".dropdown-menu-item").forEach((item) => {
                    item.addEventListener("click", () => {
                        menu.dispatchEvent(
                            new CustomEvent("dropdownaction", {
                                detail: { value: item.dataset.value || item.textContent.trim() },
                                bubbles: true,
                            })
                        );
                        close();
                    });
                });
            });

            window.addEventListener("resize", () => { if (isOpen()) place(); });
            window.addEventListener("scroll", () => { if (isOpen()) place(); }, true);
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();
