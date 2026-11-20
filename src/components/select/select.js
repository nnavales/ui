(() => {
    function init(root = document) {
        root.querySelectorAll(".select").forEach((select) => {
            if (select.dataset.selectReady) return;
            select.dataset.selectReady = "true";

            const trigger = select.querySelector(".select-trigger");
            const content = select.querySelector(".select-content");
            const value = select.querySelector(".select-value");
            if (!trigger || !content || !value) return;

            const items = Array.from(content.querySelectorAll(".select-item"));
            const groups = Array.from(content.querySelectorAll(".select-group"));
            const searchInput = content.querySelector(".select-search .input");

            const resetSearch = () => {
                if (!searchInput) return;
                searchInput.value = "";
                items.forEach((item) => { item.hidden = false; });
                groups.forEach((group) => { group.hidden = false; });
                const empty = content.querySelector(".select-empty");
                if (empty) empty.hidden = true;
            };

            const applySearch = () => {
                if (!searchInput) return;
                const query = searchInput.value.trim().toLowerCase();
                let visible = 0;

                items.forEach((item) => {
                    item.hidden = !item.textContent.trim().toLowerCase().includes(query);
                });

                groups.forEach((group) => {
                    const label = group.querySelector(".select-label");
                    if (label && label.textContent.trim().toLowerCase().includes(query)) {
                        group.querySelectorAll(".select-item").forEach((item) => {
                            item.hidden = false;
                        });
                    }
                    group.hidden = !Array.from(group.querySelectorAll(".select-item"))
                        .some((item) => !item.hidden);
                });

                visible = items.filter((item) => !item.hidden).length;

                let empty = content.querySelector(".select-empty");
                if (!visible) {
                    if (!empty) {
                        empty = document.createElement("div");
                        empty.className = "select-empty";
                        content.appendChild(empty);
                    }
                    empty.textContent = "No results found.";
                    empty.hidden = false;
                } else if (empty) {
                    empty.hidden = true;
                }

                updateHint();
            };

            const isOpen = () => select.hasAttribute("data-open");
            const open = () => {
                select.setAttribute("data-open", "");
                trigger.setAttribute("aria-expanded", "true");
                requestAnimationFrame(() => {
                    content.scrollTop = 0;
                    highlightSelected();
                    const selected = items.find((item) => item.hasAttribute("data-selected"));
                    if (selected) {
                        content.scrollTop = Math.max(
                            0,
                            selected.offsetTop - (content.clientHeight - selected.offsetHeight) / 2
                        );
                    }
                    updateHint();
                });
            };
            const close = () => {
                select.removeAttribute("data-open");
                trigger.setAttribute("aria-expanded", "false");
                items.forEach((item) => item.removeAttribute("data-highlighted"));
                content.scrollTop = 0;
                resetSearch();
            };
            const highlight = (index) => {
                items.forEach((item, i) => {
                    if (i === index) item.setAttribute("data-highlighted", "");
                    else item.removeAttribute("data-highlighted");
                });
            };

            const highlightSelected = () => {
                const index = items.findIndex((item) => item.hasAttribute("data-selected"));
                highlight(index >= 0 ? index : 0);
            };

            const updateHint = () => {
                let hint = content.querySelector(".select-hint");
                const hintHeight = hint ? hint.offsetHeight : 0;
                const overflow = content.scrollHeight - hintHeight > content.clientHeight + 1;

                if (!overflow) {
                    if (hint) hint.remove();
                    return;
                }

                if (!hint) {
                    hint = document.createElement("div");
                    hint.className = "select-hint";
                    hint.setAttribute("aria-hidden", "true");
                    content.appendChild(hint);
                }

                const atBottom = content.scrollTop + content.clientHeight >= content.scrollHeight - 1;
                hint.setAttribute("data-direction", atBottom ? "up" : "down");
            };

            trigger.setAttribute("aria-haspopup", "listbox");
            trigger.setAttribute("aria-expanded", "false");
            content.setAttribute("role", "listbox");
            items.forEach((item) => {
                item.setAttribute("role", "option");
                item.tabIndex = 0;
            });

            content.addEventListener("scroll", updateHint);
            if (searchInput) searchInput.addEventListener("input", applySearch);

            trigger.addEventListener("click", () => {
                if (isOpen()) close();
                else open();
            });

            trigger.addEventListener("keydown", (event) => {
                if (event.key === "Enter" || event.key === " " || event.key === "ArrowDown") {
                    event.preventDefault();
                    open();
                }
            });

            items.forEach((item, index) => {
                item.addEventListener("click", () => {
                    items.forEach((i) => i.removeAttribute("data-selected"));
                    item.setAttribute("data-selected", "");
                    value.textContent = item.textContent.trim();
                    value.removeAttribute("data-placeholder");
                    select.dispatchEvent(
                        new CustomEvent("selectchange", {
                            detail: { value: item.dataset.value ?? item.textContent.trim() },
                            bubbles: true,
                        })
                    );
                    close();
                    trigger.focus();
                });

                item.addEventListener("mouseenter", () => highlight(index));
            });

            select.addEventListener("keydown", (event) => {
                if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                    event.preventDefault();
                    const visible = items.filter((item) => !item.hidden);
                    if (!visible.length) return;
                    const current = visible.findIndex((item) => item.hasAttribute("data-highlighted"));
                    const step = event.key === "ArrowDown" ? 1 : -1;
                    const next = (current + step + visible.length) % visible.length;
                    highlight(items.indexOf(visible[next]));
                }

                if (event.key === "Escape" && isOpen()) {
                    close();
                    trigger.focus();
                }
            });

            document.addEventListener("pointerdown", (event) => {
                if (isOpen() && !select.contains(event.target)) close();
            });
        });
    }

    window.Select = { init };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();
