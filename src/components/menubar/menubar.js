(() => {
    const SELECTOR =
        ".menubar-item, .menubar-sub-trigger, .menubar-checkbox-item, .menubar-radio-item";

    function init(root = document) {
        root.querySelectorAll(".menubar").forEach((menubar) => {
            if (menubar.dataset.menubarReady) return;
            menubar.dataset.menubarReady = "true";

            const menus = Array.from(menubar.querySelectorAll(":scope > .menubar-menu"));
            let current = null;

            const contentOf = (menu) => menu.querySelector(":scope > .menubar-content");
            const triggerOf = (menu) => menu.querySelector(":scope > .menubar-trigger");

            const highlight = (menu, item) => {
                const content = contentOf(menu);
                if (!content) return;
                content.querySelectorAll(SELECTOR).forEach((el) => {
                    if (el === item) el.setAttribute("data-highlighted", "");
                    else el.removeAttribute("data-highlighted");
                });
            };

            const place = (menu) => {
                const trigger = triggerOf(menu);
                const content = contentOf(menu);
                if (!trigger || !content) return;

                const t = trigger.getBoundingClientRect();
                const c = content.getBoundingClientRect();
                const gap = 4;

                let top = t.bottom + gap;
                if (top + c.height > window.innerHeight - gap && t.top - gap - c.height > gap) {
                    top = t.top - gap - c.height;
                }

                let left = t.left;
                if (left + c.width > window.innerWidth - gap) {
                    left = Math.max(gap, window.innerWidth - c.width - gap);
                }

                content.style.top = `${top}px`;
                content.style.left = `${left}px`;
            };

            const closeMenu = (menu) => {
                if (!menu) return;
                menu.removeAttribute("data-open");
                triggerOf(menu)?.setAttribute("aria-expanded", "false");
                highlight(menu, null);
                menu.querySelectorAll(".menubar-sub").forEach((sub) => {
                    sub.removeAttribute("data-open");
                });
            };

            const openMenu = (menu) => {
                if (current === menu) return;
                if (current) closeMenu(current);
                current = menu;
                menu.setAttribute("data-open", "");
                triggerOf(menu)?.setAttribute("aria-expanded", "true");
                requestAnimationFrame(() => place(menu));
            };

            const toggle = (menu) => {
                if (current === menu) {
                    closeMenu(menu);
                    current = null;
                } else {
                    openMenu(menu);
                }
            };

            menus.forEach((menu) => {
                const trigger = triggerOf(menu);
                const content = contentOf(menu);
                if (!trigger || !content) return;

                trigger.setAttribute("aria-haspopup", "menu");
                trigger.setAttribute("aria-expanded", "false");

                trigger.addEventListener("click", (event) => {
                    event.stopPropagation();
                    toggle(menu);
                });

                trigger.addEventListener("pointerenter", () => {
                    if (current && current !== menu) openMenu(menu);
                });

                content.querySelectorAll(".menubar-item, .menubar-checkbox-item").forEach((item) => {
                    item.addEventListener("click", () => {
                        if (item.hasAttribute("data-disabled")) return;

                        if (item.classList.contains("menubar-checkbox-item")) {
                            const checked = item.hasAttribute("data-checked");
                            if (checked) item.removeAttribute("data-checked");
                            else item.setAttribute("data-checked", "");
                            item.setAttribute("aria-checked", String(!checked));
                        } else {
                            menubar.dispatchEvent(
                                new CustomEvent("menubaraction", {
                                    detail: { value: item.dataset.value || item.textContent.trim() },
                                    bubbles: true,
                                })
                            );
                        }
                        closeMenu(menu);
                        current = null;
                    });
                });

                content.querySelectorAll(".menubar-radio-item").forEach((item) => {
                    item.addEventListener("click", () => {
                        const group = item.closest(".menubar-radio-group") || content;
                        group.querySelectorAll(".menubar-radio-item").forEach((other) => {
                            other.removeAttribute("data-checked");
                            other.setAttribute("aria-checked", "false");
                        });
                        item.setAttribute("data-checked", "");
                        item.setAttribute("aria-checked", "true");
                        menubar.dispatchEvent(
                            new CustomEvent("menubaraction", {
                                detail: { value: item.dataset.value || item.textContent.trim() },
                                bubbles: true,
                            })
                        );
                        closeMenu(menu);
                        current = null;
                    });
                });

                content.querySelectorAll(".menubar-sub").forEach((sub) => {
                    const subTrigger = sub.querySelector(":scope > .menubar-sub-trigger");
                    const subContent = sub.querySelector(":scope > .menubar-sub-content");
                    if (!subTrigger || !subContent) return;

                    let closeTimer;
                    const placeSub = () => {
                        const r = subTrigger.getBoundingClientRect();
                        const s = subContent.getBoundingClientRect();
                        const gap = 4;
                        let left = r.right + gap;
                        let top = r.top;

                        if (left + s.width > window.innerWidth - gap) {
                            left = Math.max(gap, r.left - s.width - gap);
                        }
                        if (top + s.height > window.innerHeight - gap) {
                            top = Math.max(gap, window.innerHeight - s.height - gap);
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

                    subContent.querySelectorAll(".menubar-item").forEach((item) => {
                        item.addEventListener("click", () => {
                            menubar.dispatchEvent(
                                new CustomEvent("menubaraction", {
                                    detail: { value: item.dataset.value || item.textContent.trim() },
                                    bubbles: true,
                                })
                            );
                            closeMenu(menu);
                            current = null;
                        });
                    });
                });
            });

            document.addEventListener("pointerdown", (event) => {
                if (current && !menubar.contains(event.target)) {
                    closeMenu(current);
                    current = null;
                }
            });

            document.addEventListener("keydown", (event) => {
                if (!current) return;

                if (event.key === "Escape") {
                    const trigger = triggerOf(current);
                    closeMenu(current);
                    current = null;
                    trigger?.focus();
                    return;
                }

                if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                    event.preventDefault();
                    const content = contentOf(current);
                    const items = Array.from(content.querySelectorAll(SELECTOR));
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
                    const next = menus[(index + step + menus.length) % menus.length];
                    openMenu(next);
                    triggerOf(next)?.focus();
                }
            });

            window.addEventListener("resize", () => { if (current) place(current); });
            window.addEventListener("scroll", () => { if (current) place(current); }, true);
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();
