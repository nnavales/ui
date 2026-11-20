(() => {
    const SELECTOR =
        ".context-menu-item, .context-menu-sub-trigger, .context-menu-checkbox-item, .context-menu-radio-item";

    function init(root = document) {
        root.querySelectorAll(".context-menu").forEach((menu) => {
            if (menu.dataset.contextMenuReady) return;
            menu.dataset.contextMenuReady = "true";

            const trigger = menu.querySelector(".context-menu-trigger");
            const content = menu.querySelector(":scope > .context-menu-content");
            if (!trigger || !content) return;

            const isOpen = () => menu.hasAttribute("data-open");

            const place = (x, y) => {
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

            const highlight = (item) => {
                content.querySelectorAll(SELECTOR).forEach((el) => {
                    if (el === item) el.setAttribute("data-highlighted", "");
                    else el.removeAttribute("data-highlighted");
                });
            };

            const open = (x, y) => {
                menu.setAttribute("data-open", "");
                requestAnimationFrame(() => place(x, y));
                const first = content.querySelector(SELECTOR);
                if (first) highlight(first);
            };

            const close = () => {
                menu.removeAttribute("data-open");
                highlight(null);
                menu.querySelectorAll(".context-menu-sub").forEach((sub) => {
                    sub.removeAttribute("data-open");
                });
            };

            trigger.addEventListener("contextmenu", (event) => {
                event.preventDefault();
                open(event.clientX, event.clientY);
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

            content.querySelectorAll(".context-menu-item, .context-menu-checkbox-item").forEach((item) => {
                item.addEventListener("click", () => {
                    if (item.hasAttribute("data-disabled")) return;

                    if (item.classList.contains("context-menu-checkbox-item")) {
                        const checked = item.hasAttribute("data-checked");
                        if (checked) item.removeAttribute("data-checked");
                        else item.setAttribute("data-checked", "");
                        item.setAttribute("aria-checked", String(!checked));
                    } else {
                        menu.dispatchEvent(
                            new CustomEvent("contextmenuaction", {
                                detail: { value: item.dataset.value || item.textContent.trim() },
                                bubbles: true,
                            })
                        );
                    }
                    close();
                });
            });

            content.querySelectorAll(".context-menu-radio-item").forEach((item) => {
                item.addEventListener("click", () => {
                    const group = item.closest(".context-menu-radio-group") || content;
                    group.querySelectorAll(".context-menu-radio-item").forEach((other) => {
                        other.removeAttribute("data-checked");
                        other.setAttribute("aria-checked", "false");
                    });
                    item.setAttribute("data-checked", "");
                    item.setAttribute("aria-checked", "true");
                    menu.dispatchEvent(
                        new CustomEvent("contextmenuaction", {
                            detail: { value: item.dataset.value || item.textContent.trim() },
                            bubbles: true,
                        })
                    );
                    close();
                });
            });

            content.querySelectorAll(".context-menu-sub").forEach((sub) => {
                const subTrigger = sub.querySelector(":scope > .context-menu-sub-trigger");
                const subContent = sub.querySelector(":scope > .context-menu-sub-content");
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

                subContent.querySelectorAll(".context-menu-item").forEach((item) => {
                    item.addEventListener("click", () => {
                        menu.dispatchEvent(
                            new CustomEvent("contextmenuaction", {
                                detail: { value: item.dataset.value || item.textContent.trim() },
                                bubbles: true,
                            })
                        );
                        close();
                    });
                });
            });
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();
