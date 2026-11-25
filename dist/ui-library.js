/* Curated Lucide glyphs used by the library. No runtime dependency, no fetch. */
(() => {
    const svg = (body) =>
        `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ` +
        `stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;

    const Icons = {
        checkCircle: svg('<circle cx="12" cy="12" r="10"></circle><path d="m9 12 2 2 4-4"></path>'),
        infoCircle: svg('<circle cx="12" cy="12" r="10"></circle><path d="M12 16v-4"></path><path d="M12 8h.01"></path>'),
        alertTriangle: svg('<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"></path><path d="M12 9v4"></path><path d="M12 17h.01"></path>'),
        xCircle: svg('<circle cx="12" cy="12" r="10"></circle><path d="m15 9-6 6"></path><path d="m9 9 6 6"></path>'),
        x: svg('<path d="M18 6 6 18"></path><path d="m6 6 12 12"></path>'),
        chevronLeft: svg('<path d="m15 18-6-6 6-6"></path>'),
        chevronRight: svg('<path d="m9 18 6-6-6-6"></path>'),
        expand: svg('<path d="M8 3H5a2 2 0 0 0-2 2v3"></path><path d="M16 3h3a2 2 0 0 1 2 2v3"></path><path d="M21 16v3a2 2 0 0 1-2 2h-3"></path><path d="M3 16v3a2 2 0 0 0 2 2h3"></path>'),
        copy: svg('<rect x="8" y="8" width="14" height="14" rx="2" ry="2"></rect><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"></path>'),
        check: svg('<path d="M20 6 9 17l-5-5"></path>'),
        chevronDown: svg('<path d="m6 9 6 6 6-6"></path>'),
        chevronUp: svg('<path d="m18 15-6-6-6 6"></path>'),
        resize: '<svg viewBox="0 0 8 8" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" aria-hidden="true"><path d="M7 1 1 7M7 4 4 7"></path></svg>',
        checkSolid: '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M0 0h16v16H0z M3.5 8.5 L6 11 L12.5 4.5 L13.6 5.6 L6 13.2 L2.4 9.6 Z"></path></svg>',
        radioDot: '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M8 0a8 8 0 1 0 0 16a8 8 0 0 0 0-16z M8 4.5a3.5 3.5 0 1 1 0 7a3.5 3.5 0 0 1 0-7z"></path></svg>',
        calendar: svg('<rect x="3" y="4" width="18" height="18" rx="2"></rect><path d="M16 2v4M8 2v4M3 10h18"></path>'),
        search: svg('<circle cx="11" cy="11" r="8"></circle><path d="m21 21-4.3-4.3"></path>'),
    };

    const hydrate = (root = document) => {
        const hosts = root.matches?.("[data-icon]") ? [root] : [];
        hosts.push(...root.querySelectorAll("[data-icon]"));
        hosts.forEach((host) => {
            const icon = Icons[host.dataset.icon];
            if (icon && !host.firstElementChild) host.innerHTML = icon;
        });
    };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => hydrate(), { once: true });
    } else {
        hydrate();
    }

    const create = (name, className = "") => {
        const host = document.createElement("span");
        if (className) host.className = className;
        host.dataset.icon = name;
        host.setAttribute("aria-hidden", "true");
        const glyph = Icons[name];
        if (glyph) host.innerHTML = glyph;
        return host;
    };

    window.Icons = Icons;
    window.Icons.hydrate = hydrate;
    window.Icons.create = create;
})();

;
(() => {
    "use strict";

    const findAll = (root, selector) => [
        ...(root.matches && root.matches(selector) ? [root] : []),
        ...root.querySelectorAll(selector),
    ];

    function init(root = document) {
        findAll(root, ".native-select-wrapper").forEach((wrapper) => {
            if (wrapper.dataset.nativeSelectReady) return;
            wrapper.dataset.nativeSelectReady = "true";
            if (!wrapper.querySelector(".native-select-icon")) {
                wrapper.appendChild(window.Icons.create("chevronDown", "native-select-icon"));
            }
        });
    }

    window.NativeSelect = { init };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();

;
(() => {
    const findAll = (root, selector) => [
        ...(root.matches && root.matches(selector) ? [root] : []),
        ...root.querySelectorAll(selector),
    ];

    let uid = 0;

    // One document listener for every select on the page. Calendar rebuilds its
    // caption selects on each render, so per-instance listeners would accumulate.
    const instances = new Map();
    const schedulePrune = (select) => {
        if (select.dataset.prunePending) return;
        select.dataset.prunePending = "true";
        setTimeout(() => {
            delete select.dataset.prunePending;
            if (!select.isConnected) instances.delete(select);
        }, 1000);
    };
    document.addEventListener("pointerdown", (event) => {
        instances.forEach((close, select) => {
            if (!select.isConnected) {
                schedulePrune(select);
                return;
            }
            if (!select.contains(event.target)) close();
        });
    });

    function init(root = document) {
        instances.forEach((_, el) => { if (!el.isConnected) schedulePrune(el); });
        findAll(root, ".select").forEach((select) => {
            if (select.dataset.selectReady) return;
            select.dataset.selectReady = "true";

            const trigger = select.querySelector(".select-trigger");
            const content = select.querySelector(".select-content");
            const value = select.querySelector(".select-value");
            if (!trigger || !content || !value) return;

            const items = Array.from(content.querySelectorAll(".select-item"));
            const groups = Array.from(content.querySelectorAll(".select-group"));
            if (!trigger.querySelector(".select-chevron")) {
                trigger.appendChild(window.Icons.create("chevronDown", "select-chevron"));
            }
            items.forEach((item) => {
                if (!item.querySelector(".select-check")) {
                    item.appendChild(window.Icons.create("check", "select-check"));
                }
            });
            const searchInput = content.querySelector(".select-search .input");
            const scrollEl = () => content.querySelector(".simplebar-content-wrapper") || content;
            let pointerHighlight = false;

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

            const syncTriggerIcon = (item) => {
                trigger.querySelectorAll(":scope > [data-select-icon]").forEach((node) => node.remove());
                if (!item) return;
                if (window.Icons && typeof window.Icons.hydrate === "function") window.Icons.hydrate(item);
                const icon = [...item.querySelectorAll("svg")]
                    .find((svg) => !svg.closest(".select-check"));
                if (!icon) return;
                const clone = icon.cloneNode(true);
                clone.setAttribute("data-select-icon", "");
                clone.setAttribute("aria-hidden", "true");
                value.before(clone);
            };

            const isOpen = () => select.hasAttribute("data-open");
            const open = () => {
                // Only one select can be open at a time, including when opened
                // from the keyboard (which does not fire a document pointerdown).
                instances.forEach((close, el) => {
                    if (el !== select && el.isConnected) close();
                });
                select.setAttribute("data-open", "");
                trigger.setAttribute("aria-expanded", "true");
                highlightSelected();
                requestAnimationFrame(() => {
                    if (!isOpen()) return;
                    scrollEl().scrollTop = 0;
                    highlightSelected();
                    const selected = items.find((item) => item.hasAttribute("data-selected"));
                    if (selected) {
                        scrollEl().scrollTop = Math.max(
                            0,
                            selected.offsetTop - (scrollEl().clientHeight - selected.offsetHeight) / 2
                        );
                    }
                    updateHint();
                });
            };
            const close = () => {
                if (!isOpen()) return;
                select.removeAttribute("data-open");
                trigger.setAttribute("aria-expanded", "false");
                items.forEach((item) => item.removeAttribute("data-highlighted"));
                pointerHighlight = false;
                scrollEl().scrollTop = 0;
                resetSearch();
            };
            const highlight = (index) => {
                items.forEach((item, i) => {
                    if (i === index) {
                        item.setAttribute("data-highlighted", "");
                        trigger.setAttribute("aria-activedescendant", item.id);
                    } else item.removeAttribute("data-highlighted");
                });
                if (index < 0) trigger.removeAttribute("aria-activedescendant");
            };

            const highlightSelected = () => {
                const index = items.findIndex((item) => item.hasAttribute("data-selected"));
                highlight(index >= 0 ? index : 0);
            };

            const setHintIcon = (hint, direction) => {
                hint.setAttribute("data-direction", direction);
                const name = direction === "up" ? "chevronUp" : "chevronDown";
                const host = hint.querySelector("[data-icon]");
                if (host && host.dataset.icon === name) return;
                if (host) host.replaceWith(window.Icons.create(name));
                else hint.appendChild(window.Icons.create(name));
            };

            const updateHint = () => {
                let hint = content.querySelector(".select-hint");
                const hintHeight = hint ? hint.offsetHeight : 0;
                const overflow = scrollEl().scrollHeight - hintHeight > scrollEl().clientHeight + 1;

                if (!overflow) {
                    if (hint) hint.remove();
                    return;
                }

                if (!hint) {
                    hint = document.createElement("div");
                    hint.className = "select-hint";
                    hint.setAttribute("aria-hidden", "true");
                    hint.appendChild(window.Icons.create("chevronDown"));
                    content.appendChild(hint);
                }

                const atBottom = scrollEl().scrollTop + scrollEl().clientHeight >= scrollEl().scrollHeight - 1;
                setHintIcon(hint, atBottom ? "up" : "down");
            };

            trigger.setAttribute("role", "combobox");
            trigger.setAttribute("aria-haspopup", "listbox");
            trigger.setAttribute("aria-expanded", "false");
            const id = ++uid;
            if (!content.id) content.id = `select-list-${id}`;
            trigger.setAttribute("aria-controls", content.id);
            content.setAttribute("role", "listbox");
            const uidPrefix = `select-${id}`;
            items.forEach((item, index) => {
                item.setAttribute("role", "option");
                if (!item.id) item.id = `${uidPrefix}-option-${index}`;
                item.setAttribute("aria-selected", String(item.hasAttribute("data-selected")));
            });

            syncTriggerIcon(items.find((item) => item.hasAttribute("data-selected")));

            const initialHint = content.querySelector(".select-hint");
            if (initialHint) setHintIcon(initialHint, initialHint.dataset.direction || "down");

            scrollEl().addEventListener("scroll", updateHint, { passive: true });
            if (searchInput) searchInput.addEventListener("input", applySearch);

            trigger.addEventListener("click", () => {
                if (isOpen()) close();
                else open();
            });

            trigger.addEventListener("keydown", (event) => {
                if (event.key === "ArrowDown") {
                    event.preventDefault();
                    open();
                }
            });

            items.forEach((item, index) => {
                item.addEventListener("click", () => {
                    items.forEach((i) => {
                        i.removeAttribute("data-selected");
                        i.setAttribute("aria-selected", "false");
                    });
                    item.setAttribute("data-selected", "");
                    item.setAttribute("aria-selected", "true");
                    value.textContent = item.textContent.trim();
                    value.removeAttribute("data-placeholder");
                    syncTriggerIcon(item);
                    select.dispatchEvent(
                        new CustomEvent("selectchange", {
                            detail: { value: item.dataset.value ?? item.textContent.trim() },
                            bubbles: true,
                        })
                    );
                    close();
                    trigger.focus();
                });

                item.addEventListener("mouseenter", () => {
                    pointerHighlight = true;
                    highlight(index);
                });
            });

            content.addEventListener("mouseleave", () => {
                if (!pointerHighlight) return;
                pointerHighlight = false;
                highlight(-1);
            });

            select.addEventListener("keydown", (event) => {
                pointerHighlight = false;
                if (event.key === "Enter" || event.key === " ") {
                    if (!isOpen()) {
                        if (event.target === trigger) {
                            event.preventDefault();
                            open();
                        }
                        return;
                    }
                    const active = items.find((item) => item.hasAttribute("data-highlighted"));
                    event.preventDefault();
                    if (active) active.click();
                    else close();
                    return;
                }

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

            instances.set(select, close);
        });
    }

    window.Select = { init };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();

;
(() => {
    "use strict";

    const findAll = (root, selector) => [
        ...(root.matches && root.matches(selector) ? [root] : []),
        ...root.querySelectorAll(selector),
    ];

    const MONTHS = {
        en: [
            "January", "February", "March", "April", "May", "June",
            "July", "August", "September", "October", "November", "December",
        ],
        es: [
            "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
            "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
        ],
    };

    const WEEKDAYS = {
        en: ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"],
        es: ["Do", "Lu", "Ma", "Mi", "Ju", "Vi", "Sá"],
    };

    const pad = (value) => String(value).padStart(2, "0");

    const key = (date) =>
        `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

    const parseKey = (value) => {
        if (value instanceof Date) return clone(value);
        if (typeof value !== "string") return null;
        const parts = value.split("-").map(Number);
        if (parts.length !== 3 || parts.some((part) => !Number.isFinite(part))) return null;
        const date = new Date(parts[0], parts[1] - 1, parts[2]);
        return key(date) === value ? date : null;
    };

    const clone = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());

    const today = () => clone(new Date());

    const addDays = (date, amount) =>
        new Date(date.getFullYear(), date.getMonth(), date.getDate() + amount);

    const addMonths = (date, amount) =>
        new Date(date.getFullYear(), date.getMonth() + amount, 1);

    const compare = (a, b) => key(a).localeCompare(key(b));

    const daysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();

    const date = { pad, key, parseKey, clone, today, addDays, addMonths, compare, daysInMonth };

    const rotate = (list, offset) => list.slice(offset).concat(list.slice(0, offset));

    const escapeHtml = (value) =>
        String(value).replace(/[&<>"']/g, (char) => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;",
        })[char]);

    const ICONS = {
        previous: window.Icons.chevronLeft,
        next: window.Icons.chevronRight,
    };

    function mount(container, settings) {
        const options = Object.assign(
            {
                locale: "en",
                weekStart: 0,
                mode: "single",
                min: null,
                max: null,
                label: "Calendar",
                onSelect() {},
                onNavigate() {},
                onHover() {},
                onFocusMove() {},
            },
            settings
        );

        const secondary = container.classList.contains("calendar-basic-secondary");

        const min = date.parseKey(options.min);
        const max = date.parseKey(options.max);

        const element = document.createElement("div");
        element.className = "calendar";
        element.dataset.mode = options.mode;
        element.setAttribute("role", "group");
        element.setAttribute("aria-label", options.label);
        container.appendChild(element);

        let state = {
            view: date.today(),
            selected: { start: null, end: null },
            hover: null,
            focusDate: null,
        };

        element.addEventListener("click", (event) => {
            const nav = event.target.closest("[data-nav]");
            if (nav) {
                const step = nav.dataset.nav === "next" ? 1 : -1;
                options.onNavigate(date.addMonths(state.view, step));
                return;
            }
            const day = event.target.closest(".calendar-day");
            if (day && !day.disabled) options.onSelect(date.parseKey(day.dataset.date));
        });

        element.addEventListener("selectchange", (event) => {
            const select = event.target.closest("[data-caption-select]");
            if (!select) return;
            const value = Number(event.detail.value);
            if (select.dataset.captionSelect === "month") {
                options.onNavigate(new Date(state.view.getFullYear(), value, 1));
            } else {
                options.onNavigate(new Date(value, state.view.getMonth(), 1));
            }
        });

        element.addEventListener("pointerover", (event) => {
            const day = event.target.closest(".calendar-day");
            if (day && !day.disabled) options.onHover(date.parseKey(day.dataset.date));
        });

        element.addEventListener("pointerleave", () => options.onHover(null));

        element.addEventListener("keydown", (event) => {
            const day = event.target.closest(".calendar-day");
            if (!day) return;
            const current = date.parseKey(day.dataset.date);
            const offset = (current.getDay() - options.weekStart + 7) % 7;
            let next = null;

            if (event.key === "ArrowLeft") next = date.addDays(current, -1);
            else if (event.key === "ArrowRight") next = date.addDays(current, 1);
            else if (event.key === "ArrowUp") next = date.addDays(current, -7);
            else if (event.key === "ArrowDown") next = date.addDays(current, 7);
            else if (event.key === "Home") next = date.addDays(current, -offset);
            else if (event.key === "End") next = date.addDays(current, 6 - offset);
            else if (event.key === "PageUp") next = date.addMonths(current, -1);
            else if (event.key === "PageDown") next = date.addMonths(current, 1);
            else return;

            event.preventDefault();
            options.onFocusMove(next);
        });

        function rangeFor(selection, hover) {
            let start = selection.start;
            let end = selection.end;
            if (options.mode === "range" && selection.start && !selection.end && hover) {
                if (date.compare(hover, selection.start) < 0) {
                    start = hover;
                    end = selection.start;
                } else {
                    end = hover;
                }
            }
            return { start, end };
        }

        function preview(props) {
            state = Object.assign({}, state, props);
            const { start, end } = rangeFor(state.selected || { start: null, end: null }, state.hover);
            const startKey = start && date.key(start);
            const endKey = end && date.key(end);

            element.querySelectorAll(".calendar-day").forEach((cell) => {
                const dayKey = cell.dataset.date;
                const isStart = start && dayKey === startKey;
                const isEnd = end && dayKey === endKey && startKey !== endKey;

                if (isStart || isEnd) cell.setAttribute("aria-pressed", "true");
                else cell.removeAttribute("aria-pressed");
                if (isStart) cell.setAttribute("data-range-start", "");
                else cell.removeAttribute("data-range-start");
                if (isEnd) cell.setAttribute("data-range-end", "");
                else cell.removeAttribute("data-range-end");
            });
        }

        function moveFocus(value) {
            state.focusDate = value;
            const focusKey = date.key(value);
            let target = null;
            element.querySelectorAll(".calendar-day").forEach((cell) => {
                const active = cell.dataset.date === focusKey;
                cell.tabIndex = active ? 0 : -1;
                if (active) target = cell;
            });
            if (target && element.contains(document.activeElement)) target.focus();
        }

        function render(props) {
            const hadFocus = element.contains(document.activeElement);
            state = Object.assign({}, state, props);

            const view = state.view;
            const year = view.getFullYear();
            const month = view.getMonth();
            const locale = MONTHS[options.locale] ? options.locale : "en";
            const months = MONTHS[locale];
            const weekdayLabels = rotate(WEEKDAYS[locale], options.weekStart);
            const selected = state.selected || { start: null, end: null };
            const { start: rangeStart, end: rangeEnd } = rangeFor(selected, state.hover);

            const caption = renderCaption(year, month, months, locale);
            const navigation = `<div class="calendar-nav">
                <button class="calendar-nav-button" type="button" data-nav="previous" aria-label="Previous month">${ICONS.previous}</button>
                <button class="calendar-nav-button" type="button" data-nav="next" aria-label="Next month">${ICONS.next}</button>
            </div>`;

            const first = new Date(year, month, 1);
            const offset = (first.getDay() - options.weekStart + 7) % 7;
            const gridStart = date.addDays(first, -offset);
            const currentKey = date.key(date.today());
            const tabStopKey = date.key(state.focusDate || selected.start || date.today());
            let days = "";

            for (let index = 0; index < 42; index += 1) {
                const day = date.addDays(gridStart, index);
                const dayKey = date.key(day);
                const outside = day.getMonth() !== month;
                const disabled =
                    (min && date.compare(day, min) < 0) || (max && date.compare(day, max) > 0);
                const isStart = rangeStart && dayKey === date.key(rangeStart);
                const isEnd =
                    rangeEnd &&
                    dayKey === date.key(rangeEnd) &&
                    (!rangeStart || date.key(rangeStart) !== date.key(rangeEnd));
                const isSelected = isStart || isEnd;
                const label =
                    locale === "es"
                        ? `${day.getDate()} de ${months[day.getMonth()]} de ${day.getFullYear()}`
                        : `${months[day.getMonth()]} ${day.getDate()}, ${day.getFullYear()}`;
                const attributes = [
                    `data-date="${dayKey}"`,
                    'class="calendar-day"',
                    'type="button"',
                    `aria-label="${escapeHtml(label)}"`,
                    isSelected ? 'aria-pressed="true"' : "",
                    dayKey === currentKey ? 'aria-current="date" data-current' : "",
                    outside ? "data-outside" : "",
                    isStart ? "data-range-start" : "",
                    isEnd ? "data-range-end" : "",
                    `tabindex="${dayKey === tabStopKey ? "0" : "-1"}"`,
                    disabled ? "disabled" : "",
                ]
                    .filter(Boolean)
                    .join(" ");

                days += `<button ${attributes}><span class="calendar-day-number">${day.getDate()}</span></button>`;
            }

            element.innerHTML = `<div class="calendar-header">${caption}${navigation}</div>
                <div class="calendar-weekdays" aria-hidden="true">${weekdayLabels
                    .map((label) => `<span class="calendar-weekday">${escapeHtml(label)}</span>`)
                    .join("")}</div>
                <div class="calendar-grid">${days}</div>`;

            if (window.Select) window.Select.init(element);

            if (hadFocus && state.focusDate) {
                const cell = element.querySelector(`[data-date="${date.key(state.focusDate)}"]`);
                if (cell) cell.focus();
            }
        }

        function renderCaption(year, month, months, locale) {
            const triggerClass = secondary ? "select-trigger" : "select-trigger select-trigger-secondary";
            const from = min ? min.getFullYear() : today().getFullYear() - 100;
            const to = max ? max.getFullYear() : today().getFullYear() + 10;
            let years = "";
            for (let value = to; value >= from; value -= 1) {
                years += `<div class="select-item" data-value="${value}"${value === year ? " data-selected" : ""}>${value}</div>`;
            }
            let monthOptions = "";
            months.forEach((name, index) => {
                monthOptions += `<div class="select-item" data-value="${index}"${index === month ? " data-selected" : ""}>${escapeHtml(name)}</div>`;
            });
            return `<div class="calendar-caption">
                <div class="select" data-caption-select="month">
                    <button class="${triggerClass}" type="button" aria-label="${locale === "es" ? "Mes" : "Month"}">
                        <span class="select-value">${escapeHtml(months[month])}</span>
                    </button>
                    <div class="select-content"><div class="select-group">${monthOptions}</div></div>
                </div>
                <div class="select" data-caption-select="year">
                    <button class="${triggerClass}" type="button" aria-label="${locale === "es" ? "Año" : "Year"}">
                        <span class="select-value">${year}</span>
                    </button>
                    <div class="select-content"><div class="select-group">${years}</div></div>
                </div>
            </div>`;
        }

        return { element, render, preview, moveFocus, getView: () => state.view };
    }

    function init(root = document) {
        findAll(root, "[data-calendar]").forEach((host) => {
            if (host.dataset.calendarReady) return;
            host.dataset.calendarReady = "true";

            const value = date.parseKey(host.dataset.value);
            const controller = mount(host, {
                locale: host.dataset.locale === "es" ? "es" : "en",
                weekStart: Number(host.dataset.weekStart ?? 0),
                mode: "single",
                min: host.dataset.min,
                max: host.dataset.max,
                onNavigate(view) {
                    controller.render({ view });
                },
                onFocusMove(next) {
                    const view = controller.getView();
                    if (next.getMonth() !== view.getMonth() ||
                        next.getFullYear() !== view.getFullYear()) {
                        controller.render({
                            view: new Date(next.getFullYear(), next.getMonth(), 1),
                            focusDate: next,
                        });
                    } else {
                        controller.moveFocus(next);
                    }
                },
                onSelect(selected) {
                    host._calendar.value = selected;
                    controller.render({
                        view: new Date(selected.getFullYear(), selected.getMonth(), 1),
                        selected: { start: selected, end: selected },
                        focusDate: selected,
                    });
                    host.dispatchEvent(
                        new CustomEvent("calendarchange", {
                            detail: { value: date.key(selected) },
                            bubbles: true,
                        })
                    );
                },
            });

            host._calendar = Object.assign({}, controller, { value });
            controller.render({
                view: value ? new Date(value.getFullYear(), value.getMonth(), 1) : date.today(),
                selected: value ? { start: value, end: value } : { start: null, end: null },
                focusDate: value,
            });
        });
    }

    window.Calendar = { date, mount, init, months: MONTHS, weekdays: WEEKDAYS };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();

;
(() => {
    "use strict";

    const findAll = (root, selector) => [
        ...(root.matches && root.matches(selector) ? [root] : []),
        ...root.querySelectorAll(selector),
    ];

    let date;
    let months;
    let uid = 0;

    function ensureCalendar() {
        if (date && months) return true;
        const calendar = window.Calendar;
        if (!calendar) return false;
        date = calendar.date;
        months = calendar.months;
        return true;
    }

    const PRESETS = [
        { id: "today", en: "Today", es: "Hoy", get: (t) => [t, t] },
        { id: "yesterday", en: "Yesterday", es: "Ayer", get: (t) => [date.addDays(t, -1), date.addDays(t, -1)] },
        { id: "last7", en: "Last 7 days", es: "Últimos 7 días", get: (t) => [date.addDays(t, -6), t] },
        { id: "last30", en: "Last 30 days", es: "Últimos 30 días", get: (t) => [date.addDays(t, -29), t] },
        {
            id: "thismonth",
            en: "This month",
            es: "Este mes",
            get: (t) => [new Date(t.getFullYear(), t.getMonth(), 1), t],
        },
        {
            id: "lastmonth",
            en: "Last month",
            es: "Mes pasado",
            get: (t) => [
                new Date(t.getFullYear(), t.getMonth() - 1, 1),
                new Date(t.getFullYear(), t.getMonth(), 0),
            ],
        },
    ];

    const ordinal = (value) => {
        const mod100 = value % 100;
        if (mod100 >= 11 && mod100 <= 13) return `${value}th`;
        if (value % 10 === 1) return `${value}st`;
        if (value % 10 === 2) return `${value}nd`;
        if (value % 10 === 3) return `${value}rd`;
        return `${value}th`;
    };

    function format(value, pattern, locale) {
        if (!value) return "";
        const names = months[locale] || months.en;
        const day = value.getDate();
        const month = value.getMonth();
        const year = value.getFullYear();
        const short = names[month].slice(0, 3);

        if (pattern === "PPP") {
            return locale === "es"
                ? `${day} de ${names[month]} de ${year}`
                : `${names[month]} ${ordinal(day)}, ${year}`;
        }
        if (pattern === "PP") {
            return locale === "es" ? `${day} ${short} ${year}` : `${short} ${day}, ${year}`;
        }
        if (pattern === "P") return `${date.pad(month + 1)}/${date.pad(day)}/${year}`;

        const replacements = {
            yyyy: String(year),
            MMMM: names[month],
            MMM: short,
            MM: date.pad(month + 1),
            dd: date.pad(day),
            d: String(day),
        };
        return pattern.replace(/yyyy|MMMM|MMM|MM|dd|d/g, (token) => replacements[token]);
    }

    function close(host) {
        const state = host && host._datePicker;
        if (!state || !host.hasAttribute("data-open")) return;
        const hadFocus = state.content.contains(document.activeElement);
        if (host._popover) host._popover.close();
        else {
            host.removeAttribute("data-open");
            state.trigger.setAttribute("aria-expanded", "false");
        }
        if (hadFocus) state.trigger.focus();
    }

    function open(host) {
        if (!host || !host._datePicker || host.hasAttribute("data-open")) return;
        if (host._popover) host._popover.open();
        else {
            const state = host._datePicker;
            host.setAttribute("data-open", "");
            state.trigger.setAttribute("aria-expanded", "true");
        }
    }

    function readValue(host) {
        const state = host._datePicker;
        return {
            start: state.start ? date.key(state.start) : null,
            end: state.end ? date.key(state.end) : null,
            value: display(host),
        };
    }

    function display(host) {
        const state = host._datePicker;
        if (!state.start) return "";
        const first = format(state.start, state.format, state.locale);
        if (state.mode === "range") {
            const second = state.end ? format(state.end, state.format, state.locale) : "...";
            return `${first} - ${second}`;
        }
        return first;
    }

    function render(host) {
        const state = host._datePicker;
        const text = display(host);

        if (state.valueElement) state.valueElement.textContent = text;
        const baseLabel = host.dataset.label || "Choose a date";
        state.trigger.setAttribute("aria-label", text ? `${baseLabel}: ${text}` : baseLabel);

        state.calendar.render({
            view: state.view,
            selected: { start: state.start, end: state.end },
            hover: state.hover,
            focusDate: state.focusDate,
        });

        state.presetButtons.forEach((button) => {
            const active = button.dataset.preset === state.activePreset;
            if (active) button.setAttribute("data-active", "");
            else button.removeAttribute("data-active");
            button.setAttribute("aria-pressed", String(active));
        });

    }

    function emit(host) {
        host.dispatchEvent(
            new CustomEvent("datepickerchange", { detail: readValue(host), bubbles: true })
        );
    }

    function change(host) {
        render(host);
        emit(host);
    }

    function select(host, value) {
        const state = host._datePicker;
        state.activePreset = null;
        state.focusDate = value;

        if (state.mode === "range") {
            if (!state.start || state.end) {
                state.start = value;
                state.end = null;
            } else if (date.compare(value, state.start) < 0) {
                state.end = state.start;
                state.start = value;
            } else {
                state.end = value;
            }
        } else {
            state.start = value;
            state.end = value;
        }

        change(host);
        if (state.mode === "single" || state.end) close(host);
    }

    function setValue(host, input) {
        const state = host._datePicker;
        if (typeof input === "string" || input instanceof Date) {
            const value = date.parseKey(input);
            if (!value) return;
            state.start = value;
            state.end = state.mode === "range" ? null : value;
        } else if (input && typeof input === "object") {
            const start = date.parseKey(input.start);
            const end = date.parseKey(input.end);
            if (input.start && !start) return;
            if (input.end && !end) return;
            state.start = start;
            state.end = state.mode === "range" ? end : start;
        } else {
            state.start = null;
            state.end = null;
        }
        state.view = state.start || date.today();
        state.focusDate = state.start;
        state.activePreset = null;
        change(host);
    }

    function init(root = document) {
        if (!ensureCalendar()) {
            console.warn("DatePicker: window.Calendar is required; load calendar.js first.");
            return;
        }
        findAll(root, "[data-date-picker]").forEach((host) => {
            if (host._datePicker) return;

            const trigger = host.querySelector("[data-picker-trigger]");
            if (trigger && window.Icons) {
                if (!trigger.querySelector(".date-picker-icon") &&
                    !trigger.querySelector("svg rect")) {
                    trigger.prepend(window.Icons.create("calendar", "date-picker-icon"));
                }
                trigger.querySelectorAll("svg").forEach((svg) => {
                    if (!svg.closest(".date-picker-icon")) svg.remove();
                });
                if (!trigger.querySelector(".date-picker-chevron")) {
                    trigger.appendChild(window.Icons.create("chevronDown", "date-picker-chevron"));
                }
            }
            const content = host.querySelector("[data-picker-content]");
            const calendarSlot = host.querySelector("[data-picker-calendar]");
            if (!trigger || !content || !calendarSlot) return;

            const secondary = host.classList.contains("date-picker-secondary");
            if (secondary) calendarSlot.classList.add("calendar-basic-secondary");

            if (!host.id) host.id = `date-picker-${++uid}`;

            const locale = host.dataset.locale === "es" ? "es" : "en";
            const mode = host.dataset.mode === "range" ? "range" : "single";
            const min = date.parseKey(host.dataset.min);
            const max = date.parseKey(host.dataset.max);
            const initial = date.parseKey(host.dataset.value) || date.parseKey(host.dataset.start);
            const valueElement = host.querySelector("[data-picker-value]");
            const presetsSlot = host.querySelector("[data-picker-presets]");
            const state = {
                trigger,
                content,
                valueElement,
                locale,
                mode,
                format: host.dataset.format || "PPP",
                start: initial,
                end: date.parseKey(host.dataset.end),
                view: new Date(
                    (initial || date.today()).getFullYear(),
                    (initial || date.today()).getMonth(),
                    1
                ),
                focusDate: initial,
                hover: null,
                activePreset: null,
                presetButtons: [],
                calendar: null,
            };
            if (mode === "single") state.end = state.start;
            host._datePicker = state;

            state.calendar = window.Calendar.mount(calendarSlot, {
                locale,
                mode,
                min,
                max,
                weekStart: Number(host.dataset.weekStart ?? 0),
                label: locale === "es" ? "Calendario" : "Calendar",
                onSelect: (value) => select(host, value),
                onNavigate: (view) => {
                    state.view = view;
                    render(host);
                },
                onHover: (value) => {
                    if (state.hover === value) return;
                    state.hover = value;
                    state.calendar.preview({
                        selected: { start: state.start, end: state.end },
                        hover: state.hover,
                    });
                },
                onFocusMove: (value) => {
                    state.focusDate = value;
                    if (date.compare(value, state.view) < 0 || date.compare(value, date.addMonths(state.view, 1)) >= 0) {
                        state.view = new Date(value.getFullYear(), value.getMonth(), 1);
                        render(host);
                    } else {
                        state.calendar.moveFocus(value);
                    }
                },
            });

            if (presetsSlot && host.hasAttribute("data-presets")) {
                presetsSlot.innerHTML = PRESETS.map(
                    (preset) =>
                        `<button class="date-picker-preset" type="button" data-preset="${preset.id}">${preset[locale]}</button>`
                ).join("");
                state.presetButtons = Array.from(presetsSlot.querySelectorAll("[data-preset]"));
                presetsSlot.addEventListener("click", (event) => {
                    const button = event.target.closest("[data-preset]");
                    if (!button) return;
                    const preset = PRESETS.find((item) => item.id === button.dataset.preset);
                    if (!preset) return;
                    const [start, end] = preset.get(date.today());
                    state.start = start;
                    state.end = end;
                    state.view = start;
                    state.focusDate = start;
                    state.activePreset = preset.id;
                    change(host);
                    close(host);
                });
            }

            render(host);
        });
    }

    window.DatePicker = { init, open, close, getValue: readValue, setValue, format };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();

;
(() => {
    "use strict";

    const findAll = (root, selector) => [
        ...(root.matches && root.matches(selector) ? [root] : []),
        ...root.querySelectorAll(selector),
    ];

    const AXIS_LOCK_PX = 4;
    const EDGE_RESISTANCE = 0.35;
    const SWIPE_MIN_PX = 80;
    const SWIPE_RATIO = 0.2;

    const ICONS = {
        previous: window.Icons.chevronLeft,
        next: window.Icons.chevronRight,
    };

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

    window.addEventListener("resize", () => eachInstance((api) => api.onResize()), { passive: true });

    function init(root = document) {
        findAll(root, "[data-carousel]").forEach((host) => {
            if (host._carousel) return;

            const viewport = host.querySelector("[data-carousel-viewport]");
            const content = host.querySelector("[data-carousel-content]");
            const items = Array.from(host.querySelectorAll("[data-carousel-item]"));
            if (!viewport || !content || !items.length) return;

            const previous = host.querySelector("[data-carousel-prev]");
            const next = host.querySelector("[data-carousel-next]");
            const dotsSlot = host.querySelector("[data-carousel-dots]");
            const fixedPerView = host.dataset.perView
                ? Math.max(1, Number(host.dataset.perView) || 1)
                : null;
            const spacing = Math.max(0, Number(host.dataset.spacing) || 0);

            content.style.setProperty("--carousel-spacing", `${spacing}px`);

            function applySizing() {
                if (!fixedPerView) return;
                const width = (viewport.clientWidth - (fixedPerView - 1) * spacing) / fixedPerView;
                content.style.setProperty("--carousel-basis", `${Math.max(1, width)}px`);
            }
            applySizing();
            viewport.tabIndex = 0;
            viewport.setAttribute("role", "region");
            viewport.setAttribute("aria-roledescription", "carousel");
            viewport.setAttribute("aria-label", host.dataset.label || "Carousel");
            items.forEach((item, index) => {
                item.setAttribute("role", "group");
                item.setAttribute("aria-roledescription", "slide");
                item.setAttribute("aria-label", `${index + 1} of ${items.length}`);
            });

            const live = document.createElement("span");
            live.className = "sr-only";
            live.setAttribute("aria-live", "polite");
            host.appendChild(live);

            if (previous && !previous.innerHTML.trim()) previous.innerHTML = ICONS.previous;
            if (next && !next.innerHTML.trim()) next.innerHTML = ICONS.next;

            const state = {
                index: 0,
                base: 0,
                dragging: false,
                pointerId: null,
                startX: 0,
                startY: 0,
                axis: null,
            };

            let dots = [];
            let dotCount = -1;

            function stepWidth() {
                // A hidden (display:none) item reports a width of 0, which would
                // turn the max-index math into Infinity/NaN and corrupt state.
                const width = items[0].getBoundingClientRect().width;
                return width ? width + spacing : 1;
            }

            function visibleSlides() {
                const viewportWidth = viewport.clientWidth;
                return fixedPerView || Math.max(
                    1,
                    viewportWidth ? Math.round(viewportWidth / stepWidth()) : 1
                );
            }

            function getMaxIndex() {
                return Math.max(0, items.length - visibleSlides());
            }

            function buildDots() {
                if (!dotsSlot) return;
                const count = getMaxIndex() + 1;
                if (count === dotCount) return;
                dotCount = count;
                const grouped = visibleSlides() > 1;
                dotsSlot.innerHTML = Array.from({ length: count }, (_, index) =>
                    `<button class="carousel-dot" type="button" data-carousel-goto="${index}" ` +
                    `aria-label="Go to ${grouped ? "group" : "slide"} ${index + 1}"></button>`
                ).join("");
                dots = Array.from(dotsSlot.querySelectorAll("[data-carousel-goto]"));
            }

            if (dotsSlot) {
                buildDots();
                dotsSlot.addEventListener("click", (event) => {
                    const dot = event.target.closest("[data-carousel-goto]");
                    if (dot) goTo(Number(dot.dataset.carouselGoto));
                });
            }

            function translate(position) {
                content.style.transform = `translate3d(${position}px, 0, 0)`;
            }

            function render() {
                buildDots();
                state.base = -state.index * stepWidth();
                translate(state.base);
                if (previous) previous.disabled = state.index === 0;
                if (next) next.disabled = state.index === getMaxIndex();
                dots.forEach((dot, index) => {
                    if (index === state.index) dot.setAttribute("data-active", "");
                    else dot.removeAttribute("data-active");
                    dot.setAttribute("aria-current", index === state.index ? "true" : "false");
                });
                const visible = visibleSlides();
                live.textContent = visible > 1
                    ? `Slides ${state.index + 1}–${Math.min(state.index + visible, items.length)} of ${items.length}`
                    : `Slide ${state.index + 1} of ${items.length}`;
            }

            function goTo(index) {
                const target = Math.max(0, Math.min(getMaxIndex(), index));
                if (target === state.index) return;
                state.index = target;
                render();
                host.dispatchEvent(
                    new CustomEvent("carouselchange", {
                        detail: { index: state.index, count: items.length },
                        bubbles: true,
                    })
                );
            }

            function nextSlide() {
                goTo(state.index + 1);
            }

            function previousSlide() {
                goTo(state.index - 1);
            }

            let dragWidth = 0;
            let dragMaxIndex = 0;

            content.addEventListener("pointerdown", (event) => {
                if (event.pointerType === "mouse" && event.button !== 0) return;
                state.dragging = true;
                state.pointerId = event.pointerId;
                state.startX = event.clientX;
                state.startY = event.clientY;
                state.axis = null;
                dragWidth = stepWidth();
                dragMaxIndex = getMaxIndex();
                state.base = -state.index * dragWidth;
            });

            content.addEventListener("pointermove", (event) => {
                if (!state.dragging || event.pointerId !== state.pointerId) return;
                const dx = event.clientX - state.startX;
                const dy = event.clientY - state.startY;

                if (!state.axis) {
                    if (Math.abs(dx) < AXIS_LOCK_PX && Math.abs(dy) < AXIS_LOCK_PX) return;
                    state.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
                    if (state.axis === "x") {
                        content.setAttribute("data-dragging", "");
                        // Pointer capture is an enhancement; a failed capture still
                        // allows dragging while the pointer stays over the content.
                        try {
                            content.setPointerCapture(event.pointerId);
                        } catch (_) {
                            // Drag continues without capture; no recovery needed.
                        }
                    }
                }
                if (state.axis !== "x") return;

                event.preventDefault();
                let offset = dx;
                if ((state.index === 0 && offset > 0) || (state.index === dragMaxIndex && offset < 0)) {
                    offset *= EDGE_RESISTANCE;
                }
                translate(state.base + offset);
            });

            function endDrag(event) {
                if (!state.dragging) return;
                const axis = state.axis;
                const dx = event.clientX - state.startX;
                state.dragging = false;
                state.axis = null;
                state.pointerId = null;
                content.removeAttribute("data-dragging");

                if (event.type === "pointercancel" || axis !== "x") {
                    render();
                    return;
                }
                const threshold = Math.min(SWIPE_MIN_PX, dragWidth * SWIPE_RATIO);
                if (dx < -threshold) nextSlide();
                else if (dx > threshold) previousSlide();
                else render();
            }

            content.addEventListener("pointerup", endDrag);
            content.addEventListener("pointercancel", endDrag);

            viewport.addEventListener("keydown", (event) => {
                if (event.key === "ArrowRight") {
                    event.preventDefault();
                    nextSlide();
                } else if (event.key === "ArrowLeft") {
                    event.preventDefault();
                    previousSlide();
                }
            });

            if (previous) previous.addEventListener("click", previousSlide);
            if (next) next.addEventListener("click", nextSlide);

            const api = {
                element: host,
                next: nextSlide,
                prev: previousSlide,
                goTo,
                getIndex: () => state.index,
                getCount: () => items.length,
            };
            instances.add({
                host,
                onResize: () => {
                    applySizing();
                    state.index = Math.min(state.index, getMaxIndex());
                    render();
                },
            });
            host._carousel = api;
            render();
        });
    }

    window.Carousel = { init };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();

;
(() => {
    const FOCUSABLE =
        'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';
    const stack = [];
    let uid = 0;
    let previousBodyPadding = "";
    let scrollbarGap = 0;

    // Hiding the body scrollbar changes the viewport width and shifts the page.
    // Compensate only while at least one modal is open, and restore whatever
    // inline padding the consumer had before.
    const lockScroll = () => {
        scrollbarGap = Math.max(0, window.innerWidth - document.documentElement.clientWidth);
        previousBodyPadding = document.body.style.getPropertyValue("padding-inline-end");
        if (scrollbarGap) {
            document.body.style.setProperty(
                "padding-inline-end",
                `calc(${previousBodyPadding || "0px"} + ${scrollbarGap}px)`
            );
        }
        document.body.classList.add("modal-open");
    };

    const unlockScroll = () => {
        document.body.classList.remove("modal-open");
        if (previousBodyPadding) {
            document.body.style.setProperty("padding-inline-end", previousBodyPadding);
        } else {
            document.body.style.removeProperty("padding-inline-end");
        }
        previousBodyPadding = "";
        scrollbarGap = 0;
    };

    const focusable = (host) =>
        Array.from(host.querySelectorAll(FOCUSABLE)).filter((el) => el.getClientRects().length > 0);

    const cancelDetachTimer = (host) => {
        if (host._modalDetachTimer) {
            clearTimeout(host._modalDetachTimer);
            host._modalDetachTimer = null;
        }
    };

    const closeIfDetached = (host) => {
        if (stack.includes(host) && !host.isConnected) close(host);
    };

    // A host moved in the DOM is allowed a short window to be reattached before
    // the passive observer disposes of it. The prune() below is the authoritative
    // cleanup used whenever modal state is consulted.
    const scheduleDetachTimer = (host) => {
        if (host._modalDetachTimer) return;
        host._modalDetachTimer = setTimeout(() => {
            host._modalDetachTimer = null;
            closeIfDetached(host);
        }, 1000);
    };

    const prune = () => {
        [...stack].forEach((host) => {
            cancelDetachTimer(host);
            closeIfDetached(host);
        });
    };

    const hostsWithin = (node) =>
        stack.filter((host) => node === host ||
            (typeof node.contains === "function" && node.contains(host)));

    let detachObserver = null;
    const ensureDetachObserver = () => {
        if (detachObserver || !document.body) return;
        detachObserver = new MutationObserver((records) => {
            records.forEach((record) => {
                record.removedNodes.forEach((node) => hostsWithin(node).forEach(scheduleDetachTimer));
                record.addedNodes.forEach((node) => hostsWithin(node).forEach(cancelDetachTimer));
            });
        });
        detachObserver.observe(document.body, { childList: true, subtree: true });
    };

    const open = (host, trigger) => {
        if (!host || stack.includes(host)) return;
        ensureDetachObserver();
        prune();

        let overlay = host._modalOverlay;
        if (!overlay) {
            overlay = document.createElement("div");
            overlay.className = "modal-overlay";
            overlay.addEventListener("click", () => close(host));
            host._modalOverlay = overlay;
        }
        document.body.appendChild(overlay);

        host.hidden = false;
        host.setAttribute("data-open", "");

        if (!stack.length) lockScroll();
        stack.push(host);

        const target = host.querySelector("[autofocus]") || focusable(host)[0];
        // A scrollable dialog must open at the top: focusing a footer button
        // otherwise scrolls its own content into view before the user reads it.
        const scrollEl = host.querySelector(".simplebar-content-wrapper") || host;
        scrollEl.scrollTop = 0;
        if (target) target.focus({ preventScroll: true });

        if (trigger && trigger !== host) {
            trigger.setAttribute("aria-expanded", "true");
            trigger.setAttribute("aria-haspopup", "dialog");
            if (!host.id) host.id = `modal-${++uid}`;
            trigger.setAttribute("aria-controls", host.id);
            host._modalTrigger = trigger;
        }
    };

    const close = (host) => {
        if (!host || !stack.includes(host)) return;

        cancelDetachTimer(host);
        host.removeAttribute("data-open");
        host.hidden = true;
        if (host._modalOverlay) host._modalOverlay.remove();

        stack.splice(stack.indexOf(host), 1);
        if (!stack.length) unlockScroll();

        const trigger = host._modalTrigger;
        if (trigger) {
            trigger.setAttribute("aria-expanded", "false");
            trigger.focus();
            host._modalTrigger = null;
        }

        host.dispatchEvent(new CustomEvent("modalclose", { bubbles: true }));
    };

    document.addEventListener("keydown", (event) => {
        prune();
        if (!stack.length) return;
        const host = stack[stack.length - 1];

        if (event.key === "Escape") {
            // A floating layer inside the dialog owns Escape first; closing the
            // dialog at the same time leaves focus on a removed element.
            const openLayer = document.querySelector(
                '.dropdown-menu[data-open], .context-menu[data-open], .popover[data-open], ' +
                '.tooltip[data-open], .hover-card[data-open], .menubar-menu[data-open], ' +
                '.select[data-open], .combobox[data-open]'
            );
            if (openLayer && host.contains(openLayer)) return;
            event.preventDefault();
            close(host);
            return;
        }

        if (event.key === "Tab") {
            const items = focusable(host);
            if (!items.length) {
                event.preventDefault();
                return;
            }
            const first = items[0];
            const last = items[items.length - 1];

            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            } else if (!host.contains(document.activeElement)) {
                event.preventDefault();
                first.focus();
            }
        }
    });

    const findAll = (root, selector) => [
        ...(root.matches && root.matches(selector) ? [root] : []),
        ...root.querySelectorAll(selector),
    ];

    function init(root = document) {
        findAll(root, "[data-modal]").forEach((host) => {
            if (host.dataset.modalReady) return;
            host.dataset.modalReady = "true";
            host.hidden = true;
        });

        findAll(root, "[data-modal-open]").forEach((trigger) => {
            if (trigger.dataset.modalOpenReady) return;
            trigger.dataset.modalOpenReady = "true";
            trigger.setAttribute("aria-expanded", "false");
            trigger.setAttribute("aria-haspopup", "dialog");
            if (trigger.dataset.modalOpen) {
                trigger.setAttribute("aria-controls", trigger.dataset.modalOpen);
            }
            trigger.addEventListener("click", (event) => {
                event.stopPropagation();
                const host = document.getElementById(trigger.dataset.modalOpen);
                open(host, trigger);
            });
        });

        findAll(root, "[data-modal-close]").forEach((button) => {
            if (button.dataset.modalCloseReady) return;
            button.dataset.modalCloseReady = "true";
            button.addEventListener("click", () => {
                close(button.closest("[data-modal]"));
            });
        });
    }

    const destroy = (host) => {
        if (!host) return;
        close(host);
        host.remove();
    };

    window.Modal = { open, close, init, destroy };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();

;
(() => {
    const findAll = (root, selector) => [
        ...(root.matches && root.matches(selector) ? [root] : []),
        ...root.querySelectorAll(selector),
    ];

    const instances = new Set();
    let uid = 0;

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
    window.addEventListener("scroll", () => eachInstance((api) => api.onViewportChange()), { passive: true, capture: true });

    function init(root = document) {
        findAll(root, ".popover, .tooltip, .hover-card").forEach((host) => {
            if (host.dataset.popoverReady) return;
            host.dataset.popoverReady = "true";

            const isTooltip = host.classList.contains("tooltip");
            const isHoverCard = host.classList.contains("hover-card");
            const hoverDriven = isTooltip || isHoverCard;

            // Prefer an explicit trigger that is a direct child so a button
            // inside the content can never be mistaken for the trigger.
            const trigger = host.querySelector(
                ":scope > .popover-trigger, :scope > .tooltip-trigger, :scope > .hover-card-trigger"
            ) || host.querySelector(
                ".popover-trigger, .tooltip-trigger, .hover-card-trigger, button, a, [tabindex]"
            );
            const content = host.querySelector(
                ".popover-content, .tooltip-content, .hover-card-content"
            );
            if (!trigger || !content) return;

            const api = { host };
            let closeTimer;
            const align = host.dataset.align || "center";
            const gap = 8;

            const isOpen = () => host.hasAttribute("data-open");

            const contentId = `popover-content-${++uid}`;
            if (!content.id) content.id = contentId;
            trigger.setAttribute("aria-controls", content.id);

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
                if (!hoverDriven) {
                    trigger.setAttribute("aria-expanded", "true");
                    const target = content.querySelector(
                        'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])'
                    );
                    if (target) requestAnimationFrame(() => { if (isOpen()) target.focus(); });
                }
                requestAnimationFrame(() => { if (isOpen()) position(); });
            };

            const close = () => {
                if (!isOpen()) return;
                clearTimeout(closeTimer);
                host.removeAttribute("data-open");
                if (!hoverDriven) trigger.setAttribute("aria-expanded", "false");
            };

            host._popover = { open, close };

            if (hoverDriven) {
                const cancelClose = () => { clearTimeout(closeTimer); open(); };
                host.addEventListener("pointerenter", cancelClose);
                host.addEventListener("pointerleave", () => {
                    clearTimeout(closeTimer);
                    closeTimer = setTimeout(close, 60);
                });
                host.addEventListener("focusin", cancelClose);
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
            }

            api.onOutsidePointerDown = (event) => {
                if (isOpen() && !host.contains(event.target)) {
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

    window.Popover = { init };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();

;
(() => {
    const findAll = (root, selector) => [
        ...(root.matches && root.matches(selector) ? [root] : []),
        ...root.querySelectorAll(selector),
    ];

    const GRIP_PX = 20;
    const DEFAULT_MIN_HEIGHT = 80;
    let dragCount = 0;
    const activeDrags = new Map();
    let detachObserver = null;

    const ensureDetachObserver = () => {
        if (detachObserver || !document.body) return;
        detachObserver = new MutationObserver(() => {
            activeDrags.forEach((release, wrapper) => {
                if (!wrapper.isConnected) release();
            });
        });
        detachObserver.observe(document.body, { childList: true, subtree: true });
    };

    function init(root = document) {
        ensureDetachObserver();
        findAll(root, ".textarea-wrapper").forEach((wrapper) => {
            if (wrapper.dataset.resizeReady) return;
            wrapper.dataset.resizeReady = "true";

            if (!wrapper.querySelector(".textarea-grip")) {
                wrapper.appendChild(window.Icons.create("resize", "textarea-grip"));
            }

            const textarea = wrapper.querySelector(".textarea");
            if (!textarea || textarea.disabled) return;

            let startY = 0;
            let startHeight = 0;
            let minHeight = DEFAULT_MIN_HEIGHT;
            let activePointerId = null;

            const release = () => {
                if (!activeDrags.has(wrapper)) return;
                activeDrags.delete(wrapper);
                document.removeEventListener("pointermove", onMove);
                document.removeEventListener("pointerup", onUp);
                document.removeEventListener("pointercancel", onUp);
                if (activePointerId !== null) {
                    activePointerId = null;
                    dragCount = Math.max(0, dragCount - 1);
                    if (dragCount === 0) document.body.style.userSelect = "";
                }
            };

            const onMove = (event) => {
                if (!wrapper.isConnected) { release(); return; }
                if (activePointerId !== null && event.pointerId !== activePointerId) return;
                const next = Math.max(minHeight, startHeight + event.clientY - startY);
                textarea.style.height = `${next}px`;
            };

            const onUp = (event) => {
                if (event && activePointerId !== null && event.pointerId !== activePointerId) return;
                release();
            };

            const onDown = (event) => {
                if (activePointerId !== null) return;
                const rect = wrapper.getBoundingClientRect();
                const inGrip =
                    event.clientX >= rect.right - GRIP_PX && event.clientY >= rect.bottom - GRIP_PX;

                if (!inGrip) return;

                event.preventDefault();
                activePointerId = event.pointerId;
                minHeight = parseFloat(getComputedStyle(textarea).minHeight) || DEFAULT_MIN_HEIGHT;
                startY = event.clientY;
                startHeight = textarea.getBoundingClientRect().height;
                dragCount += 1;
                if (dragCount === 1) document.body.style.userSelect = "none";
                activeDrags.set(wrapper, release);
                ensureDetachObserver();
                document.addEventListener("pointermove", onMove);
                document.addEventListener("pointerup", onUp);
                document.addEventListener("pointercancel", onUp);
            };
            wrapper._textareaResizeDown = onDown;
            wrapper.addEventListener("pointerdown", onDown);
        });
    }

    const destroy = (host) => {
        findAll(host, ".textarea-wrapper").forEach((wrapper) => {
            const release = activeDrags.get(wrapper);
            if (release) release();
            if (wrapper._textareaResizeDown) {
                wrapper.removeEventListener("pointerdown", wrapper._textareaResizeDown);
                delete wrapper._textareaResizeDown;
            }
            delete wrapper.dataset.resizeReady;
        });
    };

    window.Textarea = { init, destroy };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();

;
(() => {
    const findAll = (root, selector) => [
        ...(root.matches && root.matches(selector) ? [root] : []),
        ...root.querySelectorAll(selector),
    ];

    const THUMB_INSET = 7;
    const TIE_TOLERANCE = 0.5;
    const STEP_RATIO = 1 / 100;
    const PAGE_RATIO = 1 / 10;

    function init(root = document) {
        findAll(root, ".slider").forEach((slider) => {
            if (slider.dataset.sliderReady) return;
            slider.dataset.sliderReady = "true";

            const sliderStyle = getComputedStyle(slider);
            const thumbInset = parseFloat(sliderStyle.getPropertyValue("--slider-thumb-inset")) || THUMB_INSET;
            const trackSize = sliderStyle.getPropertyValue("--slider-track-size").trim() || "4px";

            const min = Number(slider.dataset.min ?? 0);
            const max = Number(slider.dataset.max ?? 100);
            const vertical = slider.dataset.orientation === "vertical";
            const disabled = slider.hasAttribute("data-disabled");
            const controlled = slider.hasAttribute("data-controlled");

            let values = (slider.dataset.values ?? "0").split(",").map(Number);
            if (!values.length || values.some(Number.isNaN)) values = [min];

            const track = document.createElement("div");
            track.className = "slider-track";
            const fill = document.createElement("div");
            fill.className = "slider-fill";
            slider.append(track, fill);

            const thumbs = values.map((_, index) => {
                const thumb = document.createElement("button");
                thumb.type = "button";
                thumb.className = "slider-thumb";
                thumb.setAttribute("role", "slider");
                thumb.setAttribute("aria-valuemin", String(min));
                thumb.setAttribute("aria-valuemax", String(max));
                thumb.setAttribute("aria-orientation", vertical ? "vertical" : "horizontal");
                thumb.setAttribute("aria-disabled", String(disabled));
                const associated = slider.id && window.CSS && CSS.escape &&
                    document.querySelector(`label[for="${CSS.escape(slider.id)}"]`);
                const label = slider.dataset.label || slider.getAttribute("aria-label") ||
                    (associated && associated.textContent.trim());
                if (label) {
                    const suffix = values.length > 1 ? ` ${index + 1} of ${values.length}` : "";
                    thumb.setAttribute("aria-label", `${label}${suffix}`);
                }
                thumb.dataset.index = String(index);
                slider.appendChild(thumb);
                return thumb;
            });

            const metrics = () => {
                const rect = slider.getBoundingClientRect();
                const size = vertical ? rect.height : rect.width;
                const usable = Math.max(1, size - thumbInset * 2);
                return { rect, usable };
            };

            const render = (cached = metrics()) => {
                const { usable } = cached;
                const span = max - min || 1;
                const positions = values.map((value) => {
                    const ratio = (value - min) / span;
                    return thumbInset + (vertical ? 1 - ratio : ratio) * usable;
                });
                const minEdge = vertical ? thumbInset + usable : thumbInset;
                const start = positions.length > 1 ? Math.min(...positions) : Math.min(minEdge, positions[0]);
                const end = positions.length > 1 ? Math.max(...positions) : Math.max(minEdge, positions[0]);

                thumbs.forEach((thumb, index) => {
                    thumb.style.insetBlockStart = vertical ? `${positions[index]}px` : "50%";
                    thumb.style.insetInlineStart = vertical ? "50%" : `${positions[index]}px`;
                    thumb.setAttribute("aria-valuenow", String(values[index]));
                });

                if (vertical) {
                    fill.style.insetBlockStart = `${start}px`;
                    fill.style.height = `${end - start}px`;
                    fill.style.insetInlineStart = "50%";
                    fill.style.width = trackSize;
                    fill.style.transform = "translateX(-50%)";
                } else {
                    fill.style.insetBlockStart = "50%";
                    fill.style.height = trackSize;
                    fill.style.insetInlineStart = `${start}px`;
                    fill.style.width = `${end - start}px`;
                    fill.style.transform = "translateY(-50%)";
                }
            };

            const emit = (next = values) => {
                slider.dispatchEvent(
                    new CustomEvent("sliderchange", {
                        detail: { values: [...next] },
                        bubbles: true,
                    })
                );
            };

            const withIndex = (index, value) => {
                const next = [...values];
                const lower = index > 0 ? next[index - 1] : min;
                const upper = index < next.length - 1 ? next[index + 1] : max;
                next[index] = Math.min(upper, Math.max(lower, value));
                return next;
            };

            const propose = (index, value, cached) => {
                const next = withIndex(index, value);
                if (!controlled) {
                    values = next;
                    render(cached);
                }
                emit(next);
            };

            const valueFromPointer = (event, cached) => {
                const { rect, usable } = cached;
                const raw = vertical
                    ? (rect.bottom - event.clientY - thumbInset) / usable
                    : (event.clientX - rect.left - thumbInset) / usable;
                return min + Math.max(0, Math.min(1, raw)) * (max - min);
            };

            let lastTie = -1;

            // Resolve which thumb a pointer press belongs to. When two thumbs
            // overlap, alternate between them on successive presses and let the
            // first meaningful drag direction decide which one moves.
            const pickThumb = (pointerValue) => {
                let nearest = 0;
                let best = Infinity;
                const ties = [];

                values.forEach((value, index) => {
                    const distance = Math.abs(value - pointerValue);
                    if (distance < best - TIE_TOLERANCE) {
                        best = distance;
                        nearest = index;
                        ties.length = 0;
                        ties.push(index);
                    } else if (Math.abs(distance - best) <= TIE_TOLERANCE) {
                        ties.push(index);
                    }
                });

                if (ties.length > 1) {
                    nearest = ties[(ties.indexOf(lastTie) + 1) % ties.length];
                    lastTie = nearest;
                }

                return { active: nearest, tied: ties.length > 1 ? [...ties] : [] };
            };

            slider.addEventListener("pointerdown", (event) => {
                if (disabled) return;

                const cached = metrics();
                const startValue = valueFromPointer(event, cached);
                const { active: picked, tied } = pickThumb(startValue);
                let thumbChosen = tied.length < 2;
                let active = picked;

                thumbs[active].focus();
                slider.setPointerCapture(event.pointerId);
                event.preventDefault();

                const onMove = (pointerEvent) => {
                    const pointerValue = valueFromPointer(pointerEvent, cached);

                    if (!thumbChosen) {
                        const direction = pointerValue - startValue;
                        if (Math.abs(direction) > TIE_TOLERANCE) {
                            active = direction > 0 ? tied[tied.length - 1] : tied[0];
                            thumbChosen = true;
                            thumbs[active].focus();
                        }
                    }

                    propose(active, pointerValue, cached);
                };
                const onUp = (event) => {
                    slider.removeEventListener("pointermove", onMove);
                    slider.removeEventListener("pointerup", onUp);
                    slider.removeEventListener("pointercancel", onUp);
                    if (event && slider.hasPointerCapture?.(event.pointerId)) {
                        slider.releasePointerCapture(event.pointerId);
                    }
                };

                slider.addEventListener("pointermove", onMove);
                slider.addEventListener("pointerup", onUp);
                slider.addEventListener("pointercancel", onUp);
            });

            const step = (max - min) * STEP_RATIO;
            const keys = {
                ArrowRight: step,
                ArrowUp: step,
                ArrowLeft: -step,
                ArrowDown: -step,
                PageUp: (max - min) * PAGE_RATIO,
                PageDown: -(max - min) * PAGE_RATIO,
            };

            thumbs.forEach((thumb, index) => {
                thumb.addEventListener("keydown", (event) => {
                    if (disabled) return;
                    if (event.key === "Home" || event.key === "End") {
                        event.preventDefault();
                        const lower = index > 0 ? values[index - 1] : min;
                        const upper = index < values.length - 1 ? values[index + 1] : max;
                        propose(index, event.key === "Home" ? lower : upper);
                        return;
                    }
                    const delta = keys[event.key];
                    if (delta === undefined) return;
                    event.preventDefault();
                    propose(index, values[index] + delta);
                });
            });

            slider.getValues = () => [...values];
            slider.setValues = (next) => {
                if (disabled) return;
                if (!Array.isArray(next) || !next.length) return;
                const normalized = next
                    .map((value) => {
                        const number = Number(value);
                        return Number.isFinite(number) ? Math.min(max, Math.max(min, number)) : min;
                    })
                    .sort((a, b) => a - b);
                const changed =
                    normalized.length !== values.length ||
                    normalized.some((value, index) => value !== values[index]);

                values = normalized;
                render();
                if (changed) emit();
            };

            render();
        });
    }

    window.Slider = { init };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();

;
(() => {
    const findAll = (root, selector) => [
        ...(root.matches && root.matches(selector) ? [root] : []),
        ...root.querySelectorAll(selector),
    ];

    function init(root = document) {
        findAll(root, ".progress-wrapper").forEach((wrapper) => {
            if (wrapper.dataset.progressReady) return;
            wrapper.dataset.progressReady = "true";

            const bar = wrapper.querySelector(".progress");
            if (!bar) return;

            const output = wrapper.querySelector(".progress-value");
            const max = Number(bar.max) || 100;
            let value = Number(bar.value) || 0;

            const render = () => {
                bar.value = value;
                if (output) output.textContent = `${Math.round((value / max) * 100)}%`;
            };

            wrapper.getValue = () => value;
            wrapper.setValue = (next) => {
                value = Math.max(0, Math.min(max, Number(next) || 0));
                render();
                wrapper.dispatchEvent(
                    new CustomEvent("progresschange", {
                        detail: { value },
                        bubbles: true,
                    })
                );
            };

            render();
        });
    }

    window.Progress = { init };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();

;
/**
 * simplebar - v6.3.3
 * Scrollbars, simpler.
 * https://grsmto.github.io/simplebar/
 *
 * Made by Adrien Denat from a fork by Jonathan Nicol
 * Under MIT License
 */

var SimpleBar=function(){"use strict";var t=function(e,i){return t=Object.setPrototypeOf||{__proto__:[]}instanceof Array&&function(t,e){t.__proto__=e}||function(t,e){for(var i in e)Object.prototype.hasOwnProperty.call(e,i)&&(t[i]=e[i])},t(e,i)};function e(t){var e=typeof t;return null!=t&&("object"==e||"function"==e)}var i="object"==typeof global&&global&&global.Object===Object&&global,s="object"==typeof self&&self&&self.Object===Object&&self,r=i||s||Function("return this")(),l=function(){return r.Date.now()},o=/\s/;var n=/^\s+/;function a(t){return t?t.slice(0,function(t){for(var e=t.length;e--&&o.test(t.charAt(e)););return e}(t)+1).replace(n,""):t}var c=r.Symbol,h=Object.prototype,u=h.hasOwnProperty,d=h.toString,p=c?c.toStringTag:void 0;var v=Object.prototype.toString;var f=c?c.toStringTag:void 0;function m(t){return null==t?void 0===t?"[object Undefined]":"[object Null]":f&&f in Object(t)?function(t){var e=u.call(t,p),i=t[p];try{t[p]=void 0;var s=!0}catch(t){}var r=d.call(t);return s&&(e?t[p]=i:delete t[p]),r}(t):function(t){return v.call(t)}(t)}var b=/^[-+]0x[0-9a-f]+$/i,g=/^0b[01]+$/i,x=/^0o[0-7]+$/i,y=parseInt;function E(t){if("number"==typeof t)return t;if(function(t){return"symbol"==typeof t||function(t){return null!=t&&"object"==typeof t}(t)&&"[object Symbol]"==m(t)}(t))return NaN;if(e(t)){var i="function"==typeof t.valueOf?t.valueOf():t;t=e(i)?i+"":i}if("string"!=typeof t)return 0===t?t:+t;t=a(t);var s=g.test(t);return s||x.test(t)?y(t.slice(2),s?2:8):b.test(t)?NaN:+t}var O=Math.max,w=Math.min;function S(t,i,s){var r,o,n,a,c,h,u=0,d=!1,p=!1,v=!0;if("function"!=typeof t)throw new TypeError("Expected a function");function f(e){var i=r,s=o;return r=o=void 0,u=e,a=t.apply(s,i)}function m(t){return u=t,c=setTimeout(g,i),d?f(t):a}function b(t){var e=t-h;return void 0===h||e>=i||e<0||p&&t-u>=n}function g(){var t=l();if(b(t))return x(t);c=setTimeout(g,function(t){var e=i-(t-h);return p?w(e,n-(t-u)):e}(t))}function x(t){return c=void 0,v&&r?f(t):(r=o=void 0,a)}function y(){var t=l(),e=b(t);if(r=arguments,o=this,h=t,e){if(void 0===c)return m(h);if(p)return clearTimeout(c),c=setTimeout(g,i),f(h)}return void 0===c&&(c=setTimeout(g,i)),a}return i=E(i)||0,e(s)&&(d=!!s.leading,n=(p="maxWait"in s)?O(E(s.maxWait)||0,i):n,v="trailing"in s?!!s.trailing:v),y.cancel=function(){void 0!==c&&clearTimeout(c),u=0,r=h=o=c=void 0},y.flush=function(){return void 0===c?a:x(l())},y}var A=function(){return A=Object.assign||function(t){for(var e,i=1,s=arguments.length;i<s;i++)for(var r in e=arguments[i])Object.prototype.hasOwnProperty.call(e,r)&&(t[r]=e[r]);return t},A.apply(this,arguments)};function k(t){return t&&t.ownerDocument&&t.ownerDocument.defaultView?t.ownerDocument.defaultView:window}function W(t){return t&&t.ownerDocument?t.ownerDocument:document}var M=function(t){return Array.prototype.reduce.call(t,(function(t,e){var i=e.name.match(/data-simplebar-(.+)/);if(i){var s=i[1].replace(/\W+(.)/g,(function(t,e){return e.toUpperCase()}));switch(e.value){case"true":t[s]=!0;break;case"false":t[s]=!1;break;case void 0:t[s]=!0;break;default:t[s]=e.value}}return t}),{})};function N(t,e){var i;t&&(i=t.classList).add.apply(i,e.split(" "))}function L(t,e){t&&e.split(" ").forEach((function(e){t.classList.remove(e)}))}function z(t){return".".concat(t.split(" ").join("."))}var C=!("undefined"==typeof window||!window.document||!window.document.createElement),T=Object.freeze({__proto__:null,addClasses:N,canUseDOM:C,classNamesToQuery:z,getElementDocument:W,getElementWindow:k,getOptions:M,removeClasses:L}),D=null,R=null;function V(){if(null===D){if("undefined"==typeof document)return D=0;var t=document.body,e=document.createElement("div");e.classList.add("simplebar-hide-scrollbar"),t.appendChild(e);var i=e.getBoundingClientRect().right;t.removeChild(e),D=i}return D}C&&window.addEventListener("resize",(function(){R!==window.devicePixelRatio&&(R=window.devicePixelRatio,D=null)}));var H=k,j=W,B=M,_=N,q=L,P=z,X=function(){function t(i,s){void 0===s&&(s={});var r=this;if(this.removePreventClickId=null,this.minScrollbarWidth=20,this.stopScrollDelay=175,this.isScrolling=!1,this.isMouseEntering=!1,this.isDragging=!1,this.scrollXTicking=!1,this.scrollYTicking=!1,this.wrapperEl=null,this.contentWrapperEl=null,this.contentEl=null,this.offsetEl=null,this.maskEl=null,this.placeholderEl=null,this.heightAutoObserverWrapperEl=null,this.heightAutoObserverEl=null,this.rtlHelpers=null,this.scrollbarWidth=0,this.resizeObserver=null,this.mutationObserver=null,this.elStyles=null,this.isRtl=null,this.mouseX=0,this.mouseY=0,this.onMouseMove=function(){},this.onWindowResize=function(){},this.onStopScrolling=function(){},this.onMouseEntered=function(){},this.onScroll=function(){var t=H(r.el);r.scrollXTicking||(t.requestAnimationFrame(r.scrollX),r.scrollXTicking=!0),r.scrollYTicking||(t.requestAnimationFrame(r.scrollY),r.scrollYTicking=!0),r.isScrolling||(r.isScrolling=!0,_(r.el,r.classNames.scrolling)),r.showScrollbar("x"),r.showScrollbar("y"),r.onStopScrolling()},this.scrollX=function(){r.axis.x.isOverflowing&&r.positionScrollbar("x"),r.scrollXTicking=!1},this.scrollY=function(){r.axis.y.isOverflowing&&r.positionScrollbar("y"),r.scrollYTicking=!1},this._onStopScrolling=function(){q(r.el,r.classNames.scrolling),r.options.autoHide&&(r.hideScrollbar("x"),r.hideScrollbar("y")),r.isScrolling=!1},this.onMouseEnter=function(){r.isMouseEntering||(_(r.el,r.classNames.mouseEntered),r.showScrollbar("x"),r.showScrollbar("y"),r.isMouseEntering=!0),r.onMouseEntered()},this._onMouseEntered=function(){q(r.el,r.classNames.mouseEntered),r.options.autoHide&&(r.hideScrollbar("x"),r.hideScrollbar("y")),r.isMouseEntering=!1},this._onMouseMove=function(t){r.mouseX=t.clientX,r.mouseY=t.clientY,(r.axis.x.isOverflowing||r.axis.x.forceVisible)&&r.onMouseMoveForAxis("x"),(r.axis.y.isOverflowing||r.axis.y.forceVisible)&&r.onMouseMoveForAxis("y")},this.onMouseLeave=function(){r.onMouseMove.cancel(),(r.axis.x.isOverflowing||r.axis.x.forceVisible)&&r.onMouseLeaveForAxis("x"),(r.axis.y.isOverflowing||r.axis.y.forceVisible)&&r.onMouseLeaveForAxis("y"),r.mouseX=-1,r.mouseY=-1},this._onWindowResize=function(){r.scrollbarWidth=r.getScrollbarWidth(),r.hideNativeScrollbar()},this.onPointerEvent=function(t){var e,i;r.axis.x.track.el&&r.axis.y.track.el&&r.axis.x.scrollbar.el&&r.axis.y.scrollbar.el&&(r.axis.x.track.rect=r.axis.x.track.el.getBoundingClientRect(),r.axis.y.track.rect=r.axis.y.track.el.getBoundingClientRect(),(r.axis.x.isOverflowing||r.axis.x.forceVisible)&&(e=r.isWithinBounds(r.axis.x.track.rect)),(r.axis.y.isOverflowing||r.axis.y.forceVisible)&&(i=r.isWithinBounds(r.axis.y.track.rect)),(e||i)&&(t.stopPropagation(),"pointerdown"===t.type&&"touch"!==t.pointerType&&(e&&(r.axis.x.scrollbar.rect=r.axis.x.scrollbar.el.getBoundingClientRect(),r.isWithinBounds(r.axis.x.scrollbar.rect)?r.onDragStart(t,"x"):r.onTrackClick(t,"x")),i&&(r.axis.y.scrollbar.rect=r.axis.y.scrollbar.el.getBoundingClientRect(),r.isWithinBounds(r.axis.y.scrollbar.rect)?r.onDragStart(t,"y"):r.onTrackClick(t,"y")))))},this.drag=function(e){var i,s,l,o,n,a,c,h,u,d,p;if(r.draggedAxis&&r.contentWrapperEl){var v=r.axis[r.draggedAxis].track,f=null!==(s=null===(i=v.rect)||void 0===i?void 0:i[r.axis[r.draggedAxis].sizeAttr])&&void 0!==s?s:0,m=r.axis[r.draggedAxis].scrollbar,b=null!==(o=null===(l=r.contentWrapperEl)||void 0===l?void 0:l[r.axis[r.draggedAxis].scrollSizeAttr])&&void 0!==o?o:0,g=parseInt(null!==(a=null===(n=r.elStyles)||void 0===n?void 0:n[r.axis[r.draggedAxis].sizeAttr])&&void 0!==a?a:"0px",10);e.preventDefault(),e.stopPropagation();var x=("y"===r.draggedAxis?e.pageY:e.pageX)-(null!==(h=null===(c=v.rect)||void 0===c?void 0:c[r.axis[r.draggedAxis].offsetAttr])&&void 0!==h?h:0)-r.axis[r.draggedAxis].dragOffset,y=(x="x"===r.draggedAxis&&r.isRtl?(null!==(d=null===(u=v.rect)||void 0===u?void 0:u[r.axis[r.draggedAxis].sizeAttr])&&void 0!==d?d:0)-m.size-x:x)/(f-m.size)*(b-g);"x"===r.draggedAxis&&r.isRtl&&(y=(null===(p=t.getRtlHelpers())||void 0===p?void 0:p.isScrollingToNegative)?-y:y),r.contentWrapperEl[r.axis[r.draggedAxis].scrollOffsetAttr]=y}},this.onEndDrag=function(t){r.isDragging=!1;var e=j(r.el),i=H(r.el);t.preventDefault(),t.stopPropagation(),q(r.el,r.classNames.dragging),r.onStopScrolling(),e.removeEventListener("mousemove",r.drag,!0),e.removeEventListener("mouseup",r.onEndDrag,!0),r.removePreventClickId=i.setTimeout((function(){e.removeEventListener("click",r.preventClick,!0),e.removeEventListener("dblclick",r.preventClick,!0),r.removePreventClickId=null}))},this.preventClick=function(t){t.preventDefault(),t.stopPropagation()},this.el=i,this.options=A(A({},t.defaultOptions),s),this.classNames=A(A({},t.defaultOptions.classNames),s.classNames),this.axis={x:{scrollOffsetAttr:"scrollLeft",sizeAttr:"width",scrollSizeAttr:"scrollWidth",offsetSizeAttr:"offsetWidth",offsetAttr:"left",overflowAttr:"overflowX",dragOffset:0,isOverflowing:!0,forceVisible:!1,track:{size:null,el:null,rect:null,isVisible:!1},scrollbar:{size:null,el:null,rect:null,isVisible:!1}},y:{scrollOffsetAttr:"scrollTop",sizeAttr:"height",scrollSizeAttr:"scrollHeight",offsetSizeAttr:"offsetHeight",offsetAttr:"top",overflowAttr:"overflowY",dragOffset:0,isOverflowing:!0,forceVisible:!1,track:{size:null,el:null,rect:null,isVisible:!1},scrollbar:{size:null,el:null,rect:null,isVisible:!1}}},"object"!=typeof this.el||!this.el.nodeName)throw new Error("Argument passed to SimpleBar must be an HTML element instead of ".concat(this.el));this.onMouseMove=function(t,i,s){var r=!0,l=!0;if("function"!=typeof t)throw new TypeError("Expected a function");return e(s)&&(r="leading"in s?!!s.leading:r,l="trailing"in s?!!s.trailing:l),S(t,i,{leading:r,maxWait:i,trailing:l})}(this._onMouseMove,64),this.onWindowResize=S(this._onWindowResize,64,{leading:!0}),this.onStopScrolling=S(this._onStopScrolling,this.stopScrollDelay),this.onMouseEntered=S(this._onMouseEntered,this.stopScrollDelay),this.init()}return t.getRtlHelpers=function(){if(t.rtlHelpers)return t.rtlHelpers;var e=document.createElement("div");e.innerHTML='<div class="simplebar-dummy-scrollbar-size"><div></div></div>';var i=e.firstElementChild,s=null==i?void 0:i.firstElementChild;if(!s)return null;document.body.appendChild(i),i.scrollLeft=0;var r=t.getOffset(i),l=t.getOffset(s);i.scrollLeft=-999;var o=t.getOffset(s);return document.body.removeChild(i),t.rtlHelpers={isScrollOriginAtZero:r.left!==l.left,isScrollingToNegative:l.left!==o.left},t.rtlHelpers},t.prototype.getScrollbarWidth=function(){try{return this.contentWrapperEl&&"none"===getComputedStyle(this.contentWrapperEl,"::-webkit-scrollbar").display||"scrollbarWidth"in document.documentElement.style||"-ms-overflow-style"in document.documentElement.style?0:V()}catch(t){return V()}},t.getOffset=function(t){var e=t.getBoundingClientRect(),i=j(t),s=H(t);return{top:e.top+(s.pageYOffset||i.documentElement.scrollTop),left:e.left+(s.pageXOffset||i.documentElement.scrollLeft)}},t.prototype.init=function(){C&&(this.initDOM(),this.rtlHelpers=t.getRtlHelpers(),this.scrollbarWidth=this.getScrollbarWidth(),this.recalculate(),this.initListeners())},t.prototype.initDOM=function(){var t,e;this.wrapperEl=this.el.querySelector(P(this.classNames.wrapper)),this.contentWrapperEl=this.options.scrollableNode||this.el.querySelector(P(this.classNames.contentWrapper)),this.contentEl=this.options.contentNode||this.el.querySelector(P(this.classNames.contentEl)),this.offsetEl=this.el.querySelector(P(this.classNames.offset)),this.maskEl=this.el.querySelector(P(this.classNames.mask)),this.placeholderEl=this.findChild(this.wrapperEl,P(this.classNames.placeholder)),this.heightAutoObserverWrapperEl=this.el.querySelector(P(this.classNames.heightAutoObserverWrapperEl)),this.heightAutoObserverEl=this.el.querySelector(P(this.classNames.heightAutoObserverEl)),this.axis.x.track.el=this.findChild(this.el,"".concat(P(this.classNames.track)).concat(P(this.classNames.horizontal))),this.axis.y.track.el=this.findChild(this.el,"".concat(P(this.classNames.track)).concat(P(this.classNames.vertical))),this.axis.x.scrollbar.el=(null===(t=this.axis.x.track.el)||void 0===t?void 0:t.querySelector(P(this.classNames.scrollbar)))||null,this.axis.y.scrollbar.el=(null===(e=this.axis.y.track.el)||void 0===e?void 0:e.querySelector(P(this.classNames.scrollbar)))||null,this.options.autoHide||(_(this.axis.x.scrollbar.el,this.classNames.visible),_(this.axis.y.scrollbar.el,this.classNames.visible))},t.prototype.initListeners=function(){var t,e=this,i=H(this.el);if(this.el.addEventListener("mouseenter",this.onMouseEnter),this.el.addEventListener("pointerdown",this.onPointerEvent,!0),this.el.addEventListener("mousemove",this.onMouseMove),this.el.addEventListener("mouseleave",this.onMouseLeave),null===(t=this.contentWrapperEl)||void 0===t||t.addEventListener("scroll",this.onScroll),i.addEventListener("resize",this.onWindowResize),this.contentEl){if(window.ResizeObserver){var s=!1,r=i.ResizeObserver||ResizeObserver;this.resizeObserver=new r((function(){s&&i.requestAnimationFrame((function(){e.recalculate()}))})),this.resizeObserver.observe(this.el),this.resizeObserver.observe(this.contentEl),i.requestAnimationFrame((function(){s=!0}))}this.mutationObserver=new i.MutationObserver((function(){i.requestAnimationFrame((function(){e.recalculate()}))})),this.mutationObserver.observe(this.contentEl,{childList:!0,subtree:!0,characterData:!0})}},t.prototype.recalculate=function(){if(this.heightAutoObserverEl&&this.contentEl&&this.contentWrapperEl&&this.wrapperEl&&this.placeholderEl){var t=H(this.el);this.elStyles=t.getComputedStyle(this.el),this.isRtl="rtl"===this.elStyles.direction;var e=this.contentEl.offsetWidth,i=this.heightAutoObserverEl.offsetHeight<=1,s=this.heightAutoObserverEl.offsetWidth<=1||e>0,r=this.contentWrapperEl.offsetWidth,l=this.elStyles.overflowX,o=this.elStyles.overflowY;this.contentEl.style.padding="".concat(this.elStyles.paddingTop," ").concat(this.elStyles.paddingRight," ").concat(this.elStyles.paddingBottom," ").concat(this.elStyles.paddingLeft),this.wrapperEl.style.margin="-".concat(this.elStyles.paddingTop," -").concat(this.elStyles.paddingRight," -").concat(this.elStyles.paddingBottom," -").concat(this.elStyles.paddingLeft);var n=this.contentEl.scrollHeight,a=this.contentEl.scrollWidth;this.contentWrapperEl.style.height=i?"auto":"100%",this.placeholderEl.style.width=s?"".concat(e||a,"px"):"auto",this.placeholderEl.style.height="".concat(n,"px");var c=this.contentWrapperEl.offsetHeight;this.axis.x.isOverflowing=0!==e&&a>e,this.axis.y.isOverflowing=n>c,this.axis.x.isOverflowing="hidden"!==l&&this.axis.x.isOverflowing,this.axis.y.isOverflowing="hidden"!==o&&this.axis.y.isOverflowing,this.axis.x.forceVisible="x"===this.options.forceVisible||!0===this.options.forceVisible,this.axis.y.forceVisible="y"===this.options.forceVisible||!0===this.options.forceVisible,this.hideNativeScrollbar();var h=this.axis.x.isOverflowing?this.scrollbarWidth:0,u=this.axis.y.isOverflowing?this.scrollbarWidth:0;this.axis.x.isOverflowing=this.axis.x.isOverflowing&&a>r-u,this.axis.y.isOverflowing=this.axis.y.isOverflowing&&n>c-h,this.axis.x.scrollbar.size=this.getScrollbarSize("x"),this.axis.y.scrollbar.size=this.getScrollbarSize("y"),this.axis.x.scrollbar.el&&(this.axis.x.scrollbar.el.style.width="".concat(this.axis.x.scrollbar.size,"px")),this.axis.y.scrollbar.el&&(this.axis.y.scrollbar.el.style.height="".concat(this.axis.y.scrollbar.size,"px")),this.positionScrollbar("x"),this.positionScrollbar("y"),this.toggleTrackVisibility("x"),this.toggleTrackVisibility("y")}},t.prototype.getScrollbarSize=function(t){var e,i;if(void 0===t&&(t="y"),!this.axis[t].isOverflowing||!this.contentEl)return 0;var s,r=this.contentEl[this.axis[t].scrollSizeAttr],l=null!==(i=null===(e=this.axis[t].track.el)||void 0===e?void 0:e[this.axis[t].offsetSizeAttr])&&void 0!==i?i:0,o=l/r;return s=Math.max(~~(o*l),this.options.scrollbarMinSize),this.options.scrollbarMaxSize&&(s=Math.min(s,this.options.scrollbarMaxSize)),s},t.prototype.positionScrollbar=function(e){var i,s,r;void 0===e&&(e="y");var l=this.axis[e].scrollbar;if(this.axis[e].isOverflowing&&this.contentWrapperEl&&l.el&&this.elStyles){var o=this.contentWrapperEl[this.axis[e].scrollSizeAttr],n=(null===(i=this.axis[e].track.el)||void 0===i?void 0:i[this.axis[e].offsetSizeAttr])||0,a=parseInt(this.elStyles[this.axis[e].sizeAttr],10),c=this.contentWrapperEl[this.axis[e].scrollOffsetAttr];c="x"===e&&this.isRtl&&(null===(s=t.getRtlHelpers())||void 0===s?void 0:s.isScrollOriginAtZero)?-c:c,"x"===e&&this.isRtl&&(c=(null===(r=t.getRtlHelpers())||void 0===r?void 0:r.isScrollingToNegative)?c:-c);var h=c/(o-a),u=~~((n-l.size)*h);u="x"===e&&this.isRtl?-u+(n-l.size):u,l.el.style.transform="x"===e?"translate3d(".concat(u,"px, 0, 0)"):"translate3d(0, ".concat(u,"px, 0)")}},t.prototype.toggleTrackVisibility=function(t){void 0===t&&(t="y");var e=this.axis[t].track.el,i=this.axis[t].scrollbar.el;e&&i&&this.contentWrapperEl&&(this.axis[t].isOverflowing||this.axis[t].forceVisible?(e.style.visibility="visible",this.contentWrapperEl.style[this.axis[t].overflowAttr]="scroll",this.el.classList.add("".concat(this.classNames.scrollable,"-").concat(t))):(e.style.visibility="hidden",this.contentWrapperEl.style[this.axis[t].overflowAttr]="hidden",this.el.classList.remove("".concat(this.classNames.scrollable,"-").concat(t))),this.axis[t].isOverflowing?i.style.display="block":i.style.display="none")},t.prototype.showScrollbar=function(t){void 0===t&&(t="y"),this.axis[t].isOverflowing&&!this.axis[t].scrollbar.isVisible&&(_(this.axis[t].scrollbar.el,this.classNames.visible),this.axis[t].scrollbar.isVisible=!0)},t.prototype.hideScrollbar=function(t){void 0===t&&(t="y"),this.isDragging||this.axis[t].isOverflowing&&this.axis[t].scrollbar.isVisible&&(q(this.axis[t].scrollbar.el,this.classNames.visible),this.axis[t].scrollbar.isVisible=!1)},t.prototype.hideNativeScrollbar=function(){this.offsetEl&&(this.offsetEl.style[this.isRtl?"left":"right"]=this.axis.y.isOverflowing||this.axis.y.forceVisible?"-".concat(this.scrollbarWidth,"px"):"0px",this.offsetEl.style.bottom=this.axis.x.isOverflowing||this.axis.x.forceVisible?"-".concat(this.scrollbarWidth,"px"):"0px")},t.prototype.onMouseMoveForAxis=function(t){void 0===t&&(t="y");var e=this.axis[t];e.track.el&&e.scrollbar.el&&(e.track.rect=e.track.el.getBoundingClientRect(),e.scrollbar.rect=e.scrollbar.el.getBoundingClientRect(),this.isWithinBounds(e.track.rect)?(this.showScrollbar(t),_(e.track.el,this.classNames.hover),this.isWithinBounds(e.scrollbar.rect)?_(e.scrollbar.el,this.classNames.hover):q(e.scrollbar.el,this.classNames.hover)):(q(e.track.el,this.classNames.hover),this.options.autoHide&&this.hideScrollbar(t)))},t.prototype.onMouseLeaveForAxis=function(t){void 0===t&&(t="y"),q(this.axis[t].track.el,this.classNames.hover),q(this.axis[t].scrollbar.el,this.classNames.hover),this.options.autoHide&&this.hideScrollbar(t)},t.prototype.onDragStart=function(t,e){var i;void 0===e&&(e="y"),this.isDragging=!0;var s=j(this.el),r=H(this.el),l=this.axis[e].scrollbar,o="y"===e?t.pageY:t.pageX;this.axis[e].dragOffset=o-((null===(i=l.rect)||void 0===i?void 0:i[this.axis[e].offsetAttr])||0),this.draggedAxis=e,_(this.el,this.classNames.dragging),s.addEventListener("mousemove",this.drag,!0),s.addEventListener("mouseup",this.onEndDrag,!0),null===this.removePreventClickId?(s.addEventListener("click",this.preventClick,!0),s.addEventListener("dblclick",this.preventClick,!0)):(r.clearTimeout(this.removePreventClickId),this.removePreventClickId=null)},t.prototype.onTrackClick=function(t,e){var i,s,r,l,o=this;void 0===e&&(e="y");var n=this.axis[e];if(this.options.clickOnTrack&&n.scrollbar.el&&this.contentWrapperEl){t.preventDefault();var a=H(this.el);this.axis[e].scrollbar.rect=n.scrollbar.el.getBoundingClientRect();var c=null!==(s=null===(i=this.axis[e].scrollbar.rect)||void 0===i?void 0:i[this.axis[e].offsetAttr])&&void 0!==s?s:0,h=parseInt(null!==(l=null===(r=this.elStyles)||void 0===r?void 0:r[this.axis[e].sizeAttr])&&void 0!==l?l:"0px",10),u=this.contentWrapperEl[this.axis[e].scrollOffsetAttr],d=("y"===e?this.mouseY-c:this.mouseX-c)<0?-1:1,p=-1===d?u-h:u+h,v=function(){o.contentWrapperEl&&(-1===d?u>p&&(u-=40,o.contentWrapperEl[o.axis[e].scrollOffsetAttr]=u,a.requestAnimationFrame(v)):u<p&&(u+=40,o.contentWrapperEl[o.axis[e].scrollOffsetAttr]=u,a.requestAnimationFrame(v)))};v()}},t.prototype.getContentElement=function(){return this.contentEl},t.prototype.getScrollElement=function(){return this.contentWrapperEl},t.prototype.removeListeners=function(){var t=H(this.el);this.el.removeEventListener("mouseenter",this.onMouseEnter),this.el.removeEventListener("pointerdown",this.onPointerEvent,!0),this.el.removeEventListener("mousemove",this.onMouseMove),this.el.removeEventListener("mouseleave",this.onMouseLeave),this.contentWrapperEl&&this.contentWrapperEl.removeEventListener("scroll",this.onScroll),t.removeEventListener("resize",this.onWindowResize),this.mutationObserver&&this.mutationObserver.disconnect(),this.resizeObserver&&this.resizeObserver.disconnect(),this.onMouseMove.cancel(),this.onWindowResize.cancel(),this.onStopScrolling.cancel(),this.onMouseEntered.cancel()},t.prototype.unMount=function(){this.removeListeners()},t.prototype.isWithinBounds=function(t){return this.mouseX>=t.left&&this.mouseX<=t.left+t.width&&this.mouseY>=t.top&&this.mouseY<=t.top+t.height},t.prototype.findChild=function(t,e){var i=t.matches||t.webkitMatchesSelector||t.mozMatchesSelector||t.msMatchesSelector;return Array.prototype.filter.call(t.children,(function(t){return i.call(t,e)}))[0]},t.rtlHelpers=null,t.defaultOptions={forceVisible:!1,clickOnTrack:!0,scrollbarMinSize:25,scrollbarMaxSize:0,ariaLabel:"scrollable content",tabIndex:0,classNames:{contentEl:"simplebar-content",contentWrapper:"simplebar-content-wrapper",offset:"simplebar-offset",mask:"simplebar-mask",wrapper:"simplebar-wrapper",placeholder:"simplebar-placeholder",scrollbar:"simplebar-scrollbar",track:"simplebar-track",heightAutoObserverWrapperEl:"simplebar-height-auto-observer-wrapper",heightAutoObserverEl:"simplebar-height-auto-observer",visible:"simplebar-visible",horizontal:"simplebar-horizontal",vertical:"simplebar-vertical",hover:"simplebar-hover",dragging:"simplebar-dragging",scrolling:"simplebar-scrolling",scrollable:"simplebar-scrollable",mouseEntered:"simplebar-mouse-entered"},scrollableNode:null,contentNode:null,autoHide:!0},t.getOptions=B,t.helpers=T,t}(),Y=X.helpers,F=Y.getOptions,I=Y.addClasses,U=Y.canUseDOM,$=function(e){function i(){for(var t=[],s=0;s<arguments.length;s++)t[s]=arguments[s];var r=e.apply(this,t)||this;return i.instances.set(t[0],r),r}return function(e,i){if("function"!=typeof i&&null!==i)throw new TypeError("Class extends value "+String(i)+" is not a constructor or null");function s(){this.constructor=e}t(e,i),e.prototype=null===i?Object.create(i):(s.prototype=i.prototype,new s)}(i,e),i.initDOMLoadedElements=function(){document.removeEventListener("DOMContentLoaded",this.initDOMLoadedElements),window.removeEventListener("load",this.initDOMLoadedElements),Array.prototype.forEach.call(document.querySelectorAll("[data-simplebar]"),(function(t){"init"===t.getAttribute("data-simplebar")||i.instances.has(t)||new i(t,F(t.attributes))}))},i.removeObserver=function(){var t;null===(t=i.globalObserver)||void 0===t||t.disconnect()},i.prototype.initDOM=function(){var t,e,i,s=this;if(!Array.prototype.filter.call(this.el.children,(function(t){return t.classList.contains(s.classNames.wrapper)})).length){for(this.wrapperEl=document.createElement("div"),this.contentWrapperEl=document.createElement("div"),this.offsetEl=document.createElement("div"),this.maskEl=document.createElement("div"),this.contentEl=document.createElement("div"),this.placeholderEl=document.createElement("div"),this.heightAutoObserverWrapperEl=document.createElement("div"),this.heightAutoObserverEl=document.createElement("div"),I(this.wrapperEl,this.classNames.wrapper),I(this.contentWrapperEl,this.classNames.contentWrapper),I(this.offsetEl,this.classNames.offset),I(this.maskEl,this.classNames.mask),I(this.contentEl,this.classNames.contentEl),I(this.placeholderEl,this.classNames.placeholder),I(this.heightAutoObserverWrapperEl,this.classNames.heightAutoObserverWrapperEl),I(this.heightAutoObserverEl,this.classNames.heightAutoObserverEl);this.el.firstChild;)this.contentEl.appendChild(this.el.firstChild);this.contentWrapperEl.appendChild(this.contentEl),this.offsetEl.appendChild(this.contentWrapperEl),this.maskEl.appendChild(this.offsetEl),this.heightAutoObserverWrapperEl.appendChild(this.heightAutoObserverEl),this.wrapperEl.appendChild(this.heightAutoObserverWrapperEl),this.wrapperEl.appendChild(this.maskEl),this.wrapperEl.appendChild(this.placeholderEl),this.el.appendChild(this.wrapperEl),null===(t=this.contentWrapperEl)||void 0===t||t.setAttribute("tabindex",this.options.tabIndex.toString()),null===(e=this.contentWrapperEl)||void 0===e||e.setAttribute("role","region"),null===(i=this.contentWrapperEl)||void 0===i||i.setAttribute("aria-label",this.options.ariaLabel)}if(!this.axis.x.track.el||!this.axis.y.track.el){var r=document.createElement("div"),l=document.createElement("div");I(r,this.classNames.track),I(l,this.classNames.scrollbar),r.appendChild(l),this.axis.x.track.el=r.cloneNode(!0),I(this.axis.x.track.el,this.classNames.horizontal),this.axis.y.track.el=r.cloneNode(!0),I(this.axis.y.track.el,this.classNames.vertical),this.el.appendChild(this.axis.x.track.el),this.el.appendChild(this.axis.y.track.el)}X.prototype.initDOM.call(this),this.el.setAttribute("data-simplebar","init")},i.prototype.unMount=function(){X.prototype.unMount.call(this),i.instances.delete(this.el)},i.initHtmlApi=function(){this.initDOMLoadedElements=this.initDOMLoadedElements.bind(this),"undefined"!=typeof MutationObserver&&(this.globalObserver=new MutationObserver(i.handleMutations),this.globalObserver.observe(document,{childList:!0,subtree:!0})),"complete"===document.readyState||"loading"!==document.readyState&&!document.documentElement.doScroll?window.setTimeout(this.initDOMLoadedElements):(document.addEventListener("DOMContentLoaded",this.initDOMLoadedElements),window.addEventListener("load",this.initDOMLoadedElements))},i.handleMutations=function(t){t.forEach((function(t){t.addedNodes.forEach((function(t){1===t.nodeType&&(t.hasAttribute("data-simplebar")?!i.instances.has(t)&&document.documentElement.contains(t)&&new i(t,F(t.attributes)):t.querySelectorAll("[data-simplebar]").forEach((function(t){"init"!==t.getAttribute("data-simplebar")&&!i.instances.has(t)&&document.documentElement.contains(t)&&new i(t,F(t.attributes))})))})),t.removedNodes.forEach((function(t){var e;1===t.nodeType&&("init"===t.getAttribute("data-simplebar")?!document.documentElement.contains(t)&&(null===(e=i.instances.get(t))||void 0===e||e.unMount()):Array.prototype.forEach.call(t.querySelectorAll('[data-simplebar="init"]'),(function(t){var e;!document.documentElement.contains(t)&&(null===(e=i.instances.get(t))||void 0===e||e.unMount())})))}))}))},i.instances=new WeakMap,i}(X);return U&&$.initHtmlApi(),$}();

;
(() => {
    const findAll = (root, selector) => [
        ...(root.matches && root.matches(selector) ? [root] : []),
        ...root.querySelectorAll(selector),
    ];

    const MIN_THUMB_PX = 24;

    function init(root = document) {
        findAll(root, ".scroll-area").forEach((area) => {
            if (area.dataset.scrollReady) return;
            area.dataset.scrollReady = "true";

            const horizontal = area.dataset.orientation === "horizontal";

            const viewport = document.createElement("div");
            viewport.className = "scroll-area-viewport";
            viewport.tabIndex = 0;
            viewport.setAttribute("role", "region");
            viewport.setAttribute(
                "aria-label",
                area.getAttribute("aria-label") || area.dataset.label || "Scrollable content"
            );
            while (area.firstChild) viewport.appendChild(area.firstChild);
            area.appendChild(viewport);

            const bar = document.createElement("div");
            bar.className = "scroll-area-bar";
            const thumb = document.createElement("div");
            thumb.className = "scroll-area-thumb";
            thumb.setAttribute("aria-hidden", "true");
            bar.appendChild(thumb);
            area.appendChild(bar);

            let dragging = false;
            let grabOffset = 0;

            const size = () => (horizontal ? viewport.clientWidth : viewport.clientHeight);
            const total = () => (horizontal ? viewport.scrollWidth : viewport.scrollHeight);
            const trackSize = () => (horizontal ? bar.clientWidth : bar.clientHeight);
            const position = () => (horizontal ? viewport.scrollLeft : viewport.scrollTop);
            const setPosition = (value) => {
                if (horizontal) viewport.scrollLeft = value;
                else viewport.scrollTop = value;
            };

            const update = () => {
                const track = trackSize();
                const thumbSize = Math.max(MIN_THUMB_PX, total() > 0 ? (size() / total()) * track : track);
                const maxThumb = Math.max(0, track - thumbSize);
                const maxScroll = Math.max(0, total() - size());
                const pos = maxScroll > 0 ? (position() / maxScroll) * maxThumb : 0;
                area.dataset.scrollable = String(maxScroll > 0);

                if (horizontal) {
                    thumb.style.width = `${thumbSize}px`;
                    thumb.style.transform = `translateX(${pos}px)`;
                } else {
                    thumb.style.height = `${thumbSize}px`;
                    thumb.style.transform = `translateY(${pos}px)`;
                }
            };

            const goTo = (event, offset) => {
                const rect = bar.getBoundingClientRect();
                const thumbSize = horizontal ? thumb.offsetWidth : thumb.offsetHeight;
                const pointer = horizontal ? event.clientX - rect.left : event.clientY - rect.top;
                const max = Math.max(1, (horizontal ? rect.width : rect.height) - thumbSize);
                const ratio = Math.max(0, Math.min(1, (pointer - offset) / max));
                setPosition(ratio * Math.max(0, total() - size()));
            };

            const onThumbDown = (event) => {
                dragging = true;
                const rect = thumb.getBoundingClientRect();
                grabOffset = horizontal ? event.clientX - rect.left : event.clientY - rect.top;
                thumb.setPointerCapture(event.pointerId);
                event.preventDefault();
            };

            const onThumbMove = (event) => {
                if (dragging) goTo(event, grabOffset);
            };

            const stop = () => {
                dragging = false;
            };

            const onBarDown = (event) => {
                if (event.target === thumb) return;
                const centerOffset = (horizontal ? thumb.offsetWidth : thumb.offsetHeight) / 2;
                goTo(event, centerOffset);
            };

            thumb.addEventListener("pointerdown", onThumbDown);
            thumb.addEventListener("pointermove", onThumbMove);
            thumb.addEventListener("pointerup", stop);
            thumb.addEventListener("pointercancel", stop);
            bar.addEventListener("pointerdown", onBarDown);

            viewport.addEventListener("scroll", update, { passive: true });
            const observer = new ResizeObserver(update);
            observer.observe(viewport);
            let alive = true;
            area._scrollArea = {
                update,
                destroy() {
                    // Keep the API in place after teardown so repeated calls via
                    // host._scrollArea.destroy() are harmless no-ops.
                    if (!alive) return;
                    alive = false;
                    observer.disconnect();
                    viewport.removeEventListener("scroll", update);
                    thumb.removeEventListener("pointerdown", onThumbDown);
                    thumb.removeEventListener("pointermove", onThumbMove);
                    thumb.removeEventListener("pointerup", stop);
                    thumb.removeEventListener("pointercancel", stop);
                    bar.removeEventListener("pointerdown", onBarDown);
                    while (viewport.firstChild) area.appendChild(viewport.firstChild);
                    viewport.remove();
                    bar.remove();
                    delete area.dataset.scrollReady;
                },
            };
            update();
        });
        initSimpleBars(root);
    }

    // Containers that only scroll (no JS reading scrollTop) use SimpleBar as
    // the library-wide default. Containers with their own scroll logic are
    // included too, via the scroll-element helper in their scripts.
    // Fixed/absolute overlay panels are intentionally excluded: SimpleBar's
    // wrapper (height: 100%) collapses their auto-sized content. They use the
    // shared native scrollbar styling instead.
    const SIMPLEBAR_SELECTORS = [
        ".dialog", ".sheet", ".sidebar-nav", ".code-block-content",
        ".table", ".attachment-group", ".resizable-panel",
        ".resizable-group .resizable-group",
    ].join(",");

    const initSimpleBars = (root) => {
        if (!window.SimpleBar) return;
        findAll(root, SIMPLEBAR_SELECTORS).forEach((el) => {
            if (el.dataset.simplebar || el.classList.contains("scroll-area")) return;
            new window.SimpleBar(el, { autoHide: false, forceVisible: "y" });
        });
    };

    window.ScrollArea = { init };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();

;
(() => {
    const findAll = (root, selector) => [
        ...(root.matches && root.matches(selector) ? [root] : []),
        ...root.querySelectorAll(selector),
    ];

    function init(root = document) {
        findAll(root, ".btn-group").forEach((group) => {
            if (group.dataset.buttonGroupReady) return;
            group.dataset.buttonGroupReady = "true";

            const toggles = Array.from(group.querySelectorAll(".btn[aria-pressed]"));
            if (!toggles.length) return;

            toggles.forEach((button) => {
                button.addEventListener("click", () => {
                    if (button.getAttribute("aria-pressed") === "true") return;

                    toggles.forEach((other) => {
                        other.setAttribute("aria-pressed", String(other === button));
                    });
                    group.dispatchEvent(
                        new CustomEvent("buttongroupchange", {
                            detail: { value: button, text: button.dataset.value || button.textContent.trim(), button },
                            bubbles: true,
                        })
                    );
                });
            });
        });
    }

    window.ButtonGroup = { init };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();

;
(() => {
    const findAll = (root, selector) => [
        ...(root.matches && root.matches(selector) ? [root] : []),
        ...root.querySelectorAll(selector),
    ];

    let uid = 0;

    function init(root = document) {
        findAll(root, ".collapsible").forEach((collapsible) => {
            if (collapsible.dataset.collapsibleReady) return;
            collapsible.dataset.collapsibleReady = "true";

            const trigger = collapsible.querySelector(".collapsible-trigger");
            if (!trigger) return;

            const isOpen = () => collapsible.hasAttribute("data-open");

            const setOpen = (open) => {
                if (open === isOpen()) return;
                if (open) collapsible.setAttribute("data-open", "");
                else collapsible.removeAttribute("data-open");
                trigger.setAttribute("aria-expanded", String(open));
                collapsible.dispatchEvent(
                    new CustomEvent("collapsiblechange", {
                        detail: { open },
                        bubbles: true,
                    })
                );
            };

            trigger.setAttribute("aria-expanded", String(isOpen()));
            const content = collapsible.querySelector(".collapsible-content");
            if (content) {
                const id = ++uid;
                if (!trigger.id) trigger.id = `collapsible-trigger-${id}`;
                if (!content.id) content.id = `collapsible-content-${id}`;
                trigger.setAttribute("aria-controls", content.id);
                content.setAttribute("role", "region");
                content.setAttribute("aria-labelledby", trigger.id);
            }
            trigger.addEventListener("click", () => setOpen(!isOpen()));

            collapsible.setOpen = setOpen;
            collapsible.toggle = () => setOpen(!isOpen());
        });
    }

    window.Collapsible = { init };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();

;
(() => {
    const findAll = (root, selector) => [
        ...(root.matches && root.matches(selector) ? [root] : []),
        ...root.querySelectorAll(selector),
    ];

    const reduceMotion = () =>
        window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let uid = 0;

    function init(root = document) {
        findAll(root, ".accordion").forEach((accordion) => {
            if (accordion.dataset.accordionReady) return;
            accordion.dataset.accordionReady = "true";

            const multiple = accordion.hasAttribute("data-multiple");
            const items = Array.from(accordion.querySelectorAll(".accordion-item"));

            const setOpen = (item, open) => {
                const content = item.querySelector(".accordion-content");
                const trigger = item.querySelector(".accordion-trigger");
                if (!content) return;

                const clearPending = () => {
                    if (content._accordionDone) {
                        content.removeEventListener("transitionend", content._accordionDone);
                        content._accordionDone = null;
                    }
                };

                if (open) {
                    clearPending();
                    item.setAttribute("data-open", "");
                    content.inert = false;
                    content.removeAttribute("aria-hidden");
                    if (reduceMotion()) {
                        content.style.height = "auto";
                    } else {
                        content.style.height = `${content.scrollHeight}px`;
                        const done = (event) => {
                            if (event.propertyName !== "height") return;
                            clearPending();
                            content.style.height = "auto";
                        };
                        content._accordionDone = done;
                        content.addEventListener("transitionend", done);
                    }
                } else {
                    clearPending();
                    if (content.style.height === "auto") {
                        content.style.height = `${content.scrollHeight}px`;
                        void content.offsetHeight;
                    }
                    content.style.height = "0px";
                    content.inert = true;
                    content.setAttribute("aria-hidden", "true");
                    item.removeAttribute("data-open");
                }

                if (trigger) trigger.setAttribute("aria-expanded", String(open));
            };

            items.forEach((item) => {
                const trigger = item.querySelector(".accordion-trigger");
                const content = item.querySelector(".accordion-content");
                if (!trigger) return;

                const disabled = item.hasAttribute("data-disabled") || trigger.disabled;
                const open = item.hasAttribute("data-open");
                trigger.setAttribute("aria-expanded", String(open));

                if (content) {
                    const id = ++uid;
                    if (!trigger.id) trigger.id = `accordion-trigger-${id}`;
                    if (!content.id) content.id = `accordion-content-${id}`;
                    trigger.setAttribute("aria-controls", content.id);
                    content.setAttribute("role", "region");
                    content.setAttribute("aria-labelledby", trigger.id);
                    content.inert = !open;
                    if (!open) content.setAttribute("aria-hidden", "true");
                    if (open) content.style.height = "auto";
                }

                if (disabled) {
                    item.setAttribute("data-disabled", "");
                    trigger.disabled = true;
                    trigger.setAttribute("aria-disabled", "true");
                    return;
                }

                trigger.addEventListener("click", () => {
                    const open = !item.hasAttribute("data-open");

                    if (open && !multiple) {
                        items.forEach((other) => {
                            if (other !== item) setOpen(other, false);
                        });
                    }

                    setOpen(item, open);
                    accordion.dispatchEvent(
                        new CustomEvent("accordionchange", {
                            detail: { item, open },
                            bubbles: true,
                        })
                    );
                });
            });
        });
    }

    window.Accordion = { init };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();

;
(() => {
    const findAll = (root, selector) => [
        ...(root.matches && root.matches(selector) ? [root] : []),
        ...root.querySelectorAll(selector),
    ];

    let uid = 0;

    function init(root = document) {
        findAll(root, ".tabs").forEach((tabs) => {
            if (tabs.dataset.tabsReady) return;
            tabs.dataset.tabsReady = "true";

            const list = tabs.querySelector(".tabs-list");
            const triggers = Array.from(tabs.querySelectorAll(".tabs-trigger"));
            const panels = Array.from(tabs.querySelectorAll(".tabs-content"));

            const activate = (value, emitEvent = true) => {
                triggers.forEach((trigger) => {
                    const active = trigger.dataset.value === value;
                    if (active) trigger.setAttribute("data-active", "");
                    else trigger.removeAttribute("data-active");
                    trigger.setAttribute("aria-selected", String(active));
                    trigger.tabIndex = active ? 0 : -1;
                });

                panels.forEach((panel) => {
                    if (panel.dataset.value === value) {
                        panel.setAttribute("data-active", "");
                        panel.tabIndex = 0;
                    } else {
                        panel.removeAttribute("data-active");
                        panel.tabIndex = -1;
                    }
                });

                if (emitEvent) {
                    tabs.dispatchEvent(
                        new CustomEvent("tabschange", { detail: { value }, bubbles: true })
                    );
                }
            };

            if (list) {
                list.setAttribute("role", "tablist");
                const label = list.getAttribute("aria-label") || list.dataset.label ||
                    tabs.getAttribute("aria-label") || tabs.dataset.label || "Tabs";
                list.setAttribute("aria-label", label);
            }
            const uidPrefix = `tabs-${++uid}`;
            triggers.forEach((trigger, index) => {
                trigger.setAttribute("role", "tab");
                if (!trigger.id) trigger.id = `${uidPrefix}-tab-${index}`;
                const panel = panels.find((entry) => entry.dataset.value === trigger.dataset.value);
                if (panel) {
                    if (!panel.id) panel.id = `${uidPrefix}-panel-${index}`;
                    trigger.setAttribute("aria-controls", panel.id);
                }
                trigger.addEventListener("click", () => {
                    if (!trigger.disabled) activate(trigger.dataset.value);
                });
            });
            panels.forEach((panel) => {
                panel.setAttribute("role", "tabpanel");
                const trigger = triggers.find((entry) => entry.dataset.value === panel.dataset.value);
                if (trigger) panel.setAttribute("aria-labelledby", trigger.id);
            });

            list?.addEventListener("keydown", (event) => {
                const isArrow = ["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"].includes(event.key);
                if (!isArrow && event.key !== "Home" && event.key !== "End") return;

                event.preventDefault();
                const available = triggers.filter((trigger) => !trigger.disabled);
                if (!available.length) return;

                const current = available.findIndex((trigger) => trigger.hasAttribute("data-active"));
                let next;
                if (event.key === "Home") next = 0;
                else if (event.key === "End") next = available.length - 1;
                else {
                    const step = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : -1;
                    next = (current + step + available.length) % available.length;
                }

                activate(available[next].dataset.value);
                available[next].focus();
            });

            const initial = triggers.find((trigger) => trigger.hasAttribute("data-active"));
            activate(initial ? initial.dataset.value : (triggers[0] && triggers[0].dataset.value), false);
        });
    }

    window.Tabs = { init };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();

;
(() => {
    const ICONS = {
        success: window.Icons.checkCircle,
        info: window.Icons.infoCircle,
        warning: window.Icons.alertTriangle,
        error: window.Icons.xCircle,
        loading: '<span class="spinner spinner-sm"></span>',
    };

    let viewport;
    let viewportObserver;
    let counter = 0;
    const timers = new Map();

    const schedule = (id, duration) => {
        const previous = timers.get(id);
        if (previous && previous.handle) clearTimeout(previous.handle);
        if (!(duration > 0)) {
            timers.delete(id);
            return;
        }
        const state = { remaining: duration, startedAt: 0, handle: null, paused: 0 };
        timers.set(id, state);
        state.startedAt = Date.now();
        state.handle = setTimeout(() => close(id), duration);
    };

    const pauseTimer = (id) => {
        const state = timers.get(id);
        if (!state) return;
        if (state.paused === 0 && state.handle) {
            clearTimeout(state.handle);
            state.handle = null;
            state.remaining = Math.max(0, state.remaining - (Date.now() - state.startedAt));
        }
        state.paused += 1;
    };

    const resumeTimer = (id) => {
        const state = timers.get(id);
        if (!state || state.paused === 0) return;
        state.paused -= 1;
        if (state.paused === 0 && !state.handle) {
            if (state.remaining <= 0) close(id);
            else {
                state.startedAt = Date.now();
                state.handle = setTimeout(() => close(id), state.remaining);
            }
        }
    };

    const ensureViewport = () => {
        if (viewport) return viewport;
        viewport = document.querySelector(".toast-viewport");
        if (!viewport) {
            viewport = document.createElement("div");
            viewport.className = "toast-viewport";
            document.body.appendChild(viewport);
        }
        // A toast removed by hand (including while paused) still owns a timer
        // entry; clean it up instead of letting the Map grow forever.
        if (viewportObserver) viewportObserver.disconnect();
        viewportObserver = new MutationObserver((records) => {
            records.forEach((record) => {
                record.removedNodes.forEach((node) => {
                    if (node.nodeType === 1 && node.classList.contains("toast") &&
                        !node.hasAttribute("data-leaving")) close(node);
                });
            });
        });
        viewportObserver.observe(viewport, { childList: true, subtree: true });
        return viewport;
    };

    const close = (id) => {
        const key = typeof id === "string" ? id : (id && id.id);
        const state = timers.get(key);
        if (state && state.handle) clearTimeout(state.handle);
        timers.delete(key);

        const el = typeof id === "string"
            ? document.getElementById(id)
            : id;
        if (!el || el.hasAttribute("data-leaving")) return;

        el.setAttribute("data-leaving", "");

        const remove = () => {
            clearTimeout(fallback);
            el.remove();
            if (viewport && !viewport.children.length) {
                viewport.remove();
                viewport = null;
            }
        };
        const fallback = setTimeout(remove, 300);
        el.addEventListener("animationend", remove, { once: true });
    };

    const add = (options = {}) => {
        const host = ensureViewport();
        const id = `toast-${++counter}`;
        const type = options.type || "default";
        const duration = options.duration ?? 5000;

        const el = document.createElement("div");
        el.className = "toast";
        el.id = id;
        el.setAttribute("data-type", type);
        el.setAttribute("role", type === "error" ? "alert" : "status");

        if (ICONS[type]) {
            const icon = document.createElement("span");
            icon.className = "toast-icon";
            icon.setAttribute("aria-hidden", "true");
            icon.innerHTML = ICONS[type];
            el.appendChild(icon);
        }

        const content = document.createElement("div");
        content.className = "toast-content";

        if (options.title) {
            const title = document.createElement("p");
            title.className = "toast-title";
            title.textContent = options.title;
            content.appendChild(title);
        }
        if (options.description) {
            const description = document.createElement("p");
            description.className = "toast-description";
            description.textContent = options.description;
            content.appendChild(description);
        }
        el.appendChild(content);

        if (options.actionProps) {
            const actions = document.createElement("div");
            actions.className = "toast-actions";
            const button = document.createElement("button");
            button.className = "btn btn-sm btn-secondary";
            button.type = "button";
            button.textContent = options.actionProps.children || "Action";
            if (options.actionProps.onClick) {
                button.addEventListener("click", () => {
                    options.actionProps.onClick();
                    close(id);
                });
            }
            actions.appendChild(button);
            el.appendChild(actions);
        }

        const dismiss = document.createElement("button");
        dismiss.className = "btn btn-icon btn-sm";
        dismiss.type = "button";
        dismiss.setAttribute("aria-label", "Dismiss");
        dismiss.innerHTML = window.Icons.x;
        dismiss.addEventListener("click", () => close(id));
        el.appendChild(dismiss);

        host.appendChild(el);

        el.addEventListener("pointerenter", () => pauseTimer(id));
        el.addEventListener("pointerleave", () => resumeTimer(id));
        el.addEventListener("focusin", () => pauseTimer(id));
        el.addEventListener("focusout", () => resumeTimer(id));

        schedule(id, duration);
        return id;
    };

    const promise = (promise, options = {}) => {
        if (!promise || typeof promise.then !== "function") {
            throw new TypeError("toast.promise() expects a promise");
        }
        const id = add({ ...options, type: "loading", duration: 0 });
        return promise.then(
            (value) => {
                elUpdate(id, { ...(options.success || {}), type: "success" });
                return value;
            },
            (error) => {
                elUpdate(id, { ...(options.error || {}), type: "error" });
                throw error;
            }
        );
    };

    const elUpdate = (id, options) => {
        const el = typeof id === "string" ? document.getElementById(id) : id;
        if (!el) return;
        el.setAttribute("data-type", options.type || "default");
        el.setAttribute("role", options.type === "error" ? "alert" : "status");
        const icon = el.querySelector(".toast-icon");
        if (icon && ICONS[options.type]) icon.innerHTML = ICONS[options.type];
        const title = el.querySelector(".toast-title");
        if (title && options.title) title.textContent = options.title;
        const description = el.querySelector(".toast-description");
        if (description && options.description) description.textContent = options.description;
        schedule(el.id, options.duration ?? 5000);
    };

    window.toast = { add, close, promise, update: elUpdate };
    window.Toast = window.toast;
})();

;
(() => {
    const findAll = (root, selector) => [
        ...(root.matches && root.matches(selector) ? [root] : []),
        ...root.querySelectorAll(selector),
    ];

    let uid = 0;

    const instances = new Set();
    document.addEventListener("pointerdown", (event) => {
        instances.forEach((host) => {
            if (!host.isConnected) {
                if (!host.dataset.prunePending) {
                    host.dataset.prunePending = "true";
                    setTimeout(() => {
                        delete host.dataset.prunePending;
                        if (!host.isConnected) instances.delete(host);
                    }, 1000);
                }
                return;
            }
            const api = host._combobox;
            if (api && api.isOpen() && !host.contains(event.target)) api.close();
        });
    });

    function init(root = document) {
        findAll(root, ".combobox").forEach((combobox) => {
            if (combobox.dataset.comboboxReady) return;
            combobox.dataset.comboboxReady = "true";

            const input = combobox.querySelector(".combobox-input, .combobox-chips-input");
            const content = combobox.querySelector(".combobox-content");
            if (!input || !content) return;

            const multiple = combobox.hasAttribute("data-multiple");
            const items = Array.from(combobox.querySelectorAll(".combobox-item"));
            const groups = Array.from(combobox.querySelectorAll(".combobox-group"));
            items.forEach((item) => {
                if (!item.querySelector(".combobox-check")) {
                    item.appendChild(window.Icons.create("check", "combobox-check"));
                }
            });
            const empty = combobox.querySelector(".combobox-empty");
            const chips = combobox.querySelector(".combobox-chips");
            const clearButton = combobox.querySelector(".combobox-clear");
            const scrollEl = () => content.querySelector(".simplebar-content-wrapper") || content;
            if (clearButton && !clearButton.firstElementChild) clearButton.innerHTML = window.Icons.x;
            const placeholder = input.placeholder;
            const selected = items
                .filter((item) => item.hasAttribute("data-selected"))
                .map((item) => ({ value: item.dataset.value || item.textContent.trim(), item }));
            let iconSlot = combobox.querySelector(".combobox-selected-icon");
            if (!iconSlot) {
                iconSlot = document.createElement("span");
                iconSlot.className = "combobox-selected-icon";
                iconSlot.setAttribute("aria-hidden", "true");
                input.parentNode.insertBefore(iconSlot, input);
            }
            const syncSelectedIcon = (item) => {
                iconSlot.replaceChildren();
                if (!item) return;
                if (window.Icons && typeof window.Icons.hydrate === "function") window.Icons.hydrate(item);
                const icon = [...item.querySelectorAll("svg")]
                    .find((svg) => !svg.closest(".combobox-check"));
                if (!icon) return;
                const clone = icon.cloneNode(true);
                clone.setAttribute("aria-hidden", "true");
                iconSlot.appendChild(clone);
            };

            const isOpen = () => combobox.hasAttribute("data-open");
            const syncClear = () => {
                if (clearButton) clearButton.hidden = !input.value && !selected.length;
            };

            const highlight = (item) => {
                items.forEach((i) => {
                    if (i === item) {
                        i.setAttribute("data-highlighted", "");
                        input.setAttribute("aria-activedescendant", i.id);
                    } else i.removeAttribute("data-highlighted");
                });
                if (!item) input.removeAttribute("aria-activedescendant");
            };

            const visibleItems = () => items.filter((item) => !item.hidden);

            const filter = () => {
                const query = input.value.trim().toLowerCase();
                items.forEach((item) => {
                    item.hidden = !item.textContent.trim().toLowerCase().includes(query);
                });
                groups.forEach((group) => {
                    group.hidden = !Array.from(group.querySelectorAll(".combobox-item"))
                        .some((item) => !item.hidden);
                });
                if (empty) empty.hidden = visibleItems().length > 0;
                highlight(null);
                updateHint();
            };

            const setHintIcon = (hint, direction) => {
                hint.setAttribute("data-direction", direction);
                const name = direction === "up" ? "chevronUp" : "chevronDown";
                const host = hint.querySelector("[data-icon]");
                if (host && host.dataset.icon === name) return;
                if (host) host.replaceWith(window.Icons.create(name));
                else hint.appendChild(window.Icons.create(name));
            };

            const updateHint = () => {
                let hint = content.querySelector(".combobox-hint");
                const hintHeight = hint ? hint.offsetHeight : 0;
                const overflow = scrollEl().scrollHeight - hintHeight > scrollEl().clientHeight + 1;
                if (!overflow) {
                    if (hint) hint.remove();
                    return;
                }
                if (!hint) {
                    hint = document.createElement("div");
                    hint.className = "combobox-hint";
                    hint.setAttribute("aria-hidden", "true");
                    hint.appendChild(window.Icons.create("chevronDown"));
                    content.appendChild(hint);
                }
                const atBottom = scrollEl().scrollTop + scrollEl().clientHeight >= scrollEl().scrollHeight - 1;
                setHintIcon(hint, atBottom ? "up" : "down");
            };

            const renderChips = () => {
                input.placeholder = selected.length ? "" : placeholder;
                if (!chips) return;
                chips.querySelectorAll(".combobox-chip").forEach((chip) => chip.remove());
                selected.forEach((entry, index) => {
                    const value = entry.value;
                    const chip = document.createElement("span");
                    chip.className = "combobox-chip";
                    const icon = entry.item && [...entry.item.querySelectorAll("svg")]
                        .find((svg) => !svg.closest(".combobox-check"));
                    if (icon) {
                        const clone = icon.cloneNode(true);
                        clone.setAttribute("aria-hidden", "true");
                        chip.appendChild(clone);
                    }
                    const label = document.createElement("span");
                    label.className = "combobox-chip-label";
                    label.textContent = value;
                    chip.appendChild(label);

                    const remove = document.createElement("button");
                    remove.type = "button";
                    remove.className = "combobox-chip-remove";
                    remove.setAttribute("aria-label", `Remove ${value}`);
                    remove.innerHTML = window.Icons.x;
                    remove.addEventListener("click", () => {
                        selected.splice(index, 1);
                        if (entry.item && !selected.some((other) => other.item === entry.item)) {
                            entry.item.removeAttribute("data-selected");
                            entry.item.setAttribute("aria-selected", "false");
                        }
                        renderChips();
                    });
                    chip.appendChild(remove);
                    chips.insertBefore(chip, input);
                });
            };

            const select = (item) => {
                const value = item.dataset.value || item.textContent.trim();

                if (multiple) {
                    const index = selected.findIndex((entry) => entry.item === item);
                    if (index >= 0) {
                        selected.splice(index, 1);
                        item.removeAttribute("data-selected");
                        item.setAttribute("aria-selected", "false");
                    } else {
                        selected.push({ value, item });
                        item.setAttribute("data-selected", "");
                        item.setAttribute("aria-selected", "true");
                    }
                    input.value = "";
                    renderChips();
                    filter();
                } else {
                    items.forEach((i) => {
                        i.removeAttribute("data-selected");
                        i.setAttribute("aria-selected", "false");
                    });
                    item.setAttribute("data-selected", "");
                    item.setAttribute("aria-selected", "true");
                    input.value = item.textContent.trim();
                    input.placeholder = "";
                    syncSelectedIcon(item);
                    selected.length = 0;
                    selected.push({ value, item });
                    syncClear();
                    close();
                }

                combobox.dispatchEvent(
                    new CustomEvent("comboboxchange", {
                        detail: { value, values: selected.map((entry) => entry.value) },
                        bubbles: true,
                    })
                );
            };

            const showAll = () => {
                items.forEach((item) => { item.hidden = false; });
                groups.forEach((group) => { group.hidden = false; });
                if (empty) empty.hidden = true;
                highlight(null);
                updateHint();
            };

            const open = () => {
                if (isOpen() || combobox.hasAttribute("data-disabled")) return;
                combobox.setAttribute("data-open", "");
                input.setAttribute("aria-expanded", "true");
            };

            const close = () => {
                if (!isOpen()) return;
                combobox.removeAttribute("data-open");
                input.setAttribute("aria-expanded", "false");
                highlight(null);
            };

            input.setAttribute("role", "combobox");
            input.setAttribute("aria-autocomplete", "list");
            input.setAttribute("aria-expanded", "false");
            content.setAttribute("role", "listbox");
            input.setAttribute("aria-controls", content.id || (content.id = `combobox-list-${uid}`));
            const uidPrefix = `combobox-${++uid}`;
            items.forEach((item, index) => {
                if (!item.id) item.id = `${uidPrefix}-option-${index}`;
                item.setAttribute("role", "option");
                item.setAttribute("aria-selected", String(item.hasAttribute("data-selected")));
            });

            const initialHint = content.querySelector(".combobox-hint");
            if (initialHint) setHintIcon(initialHint, initialHint.dataset.direction || "down");

            scrollEl().addEventListener("scroll", updateHint, { passive: true });
            // Open first: hint measurements need the panel laid out, otherwise
            // the hint is removed and recreated on the next frame (visible flash).
            input.addEventListener("focus", () => { open(); showAll(); });
            input.addEventListener("click", () => { open(); showAll(); });
            input.addEventListener("input", () => { open(); filter(); syncClear(); });

            if (clearButton) {
                clearButton.addEventListener("pointerdown", (event) => event.preventDefault());
                clearButton.addEventListener("click", () => {
                    input.value = "";
                    syncSelectedIcon(null);
                    selected.length = 0;
                    items.forEach((item) => {
                        item.removeAttribute("data-selected");
                        item.setAttribute("aria-selected", "false");
                    });
                    renderChips();
                    filter();
                    syncClear();
                    close();
                    input.focus();
                    combobox.dispatchEvent(new CustomEvent("comboboxchange", {
                        detail: { value: null, values: [] },
                        bubbles: true,
                    }));
                });
            }

            input.addEventListener("keydown", (event) => {
                if (event.key === "Escape") {
                    close();
                    return;
                }
                if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                    event.preventDefault();
                    const wasOpen = isOpen();
                    open();
                    if (!wasOpen) showAll();
                    const list = visibleItems();
                    if (!list.length) return;
                    const current = list.findIndex((item) => item.hasAttribute("data-highlighted"));
                    const step = event.key === "ArrowDown" ? 1 : -1;
                    highlight(list[(current + step + list.length) % list.length]);
                    return;
                }
                if (event.key === "Enter") {
                    const active = combobox.querySelector(".combobox-item[data-highlighted]");
                    if (active) {
                        event.preventDefault();
                        select(active);
                    }
                }
            });

            items.forEach((item) => {
                item.addEventListener("pointerdown", (event) => {
                    event.preventDefault();
                    select(item);
                });
            });

            if (!multiple && selected.length) syncSelectedIcon(selected[0].item);
            renderChips();
            syncClear();

            combobox._combobox = { isOpen, close };
            instances.add(combobox);
        });
    }

    window.Combobox = { init };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();

;
(() => {
    const findAll = (root, selector) => [
        ...(root.matches && root.matches(selector) ? [root] : []),
        ...root.querySelectorAll(selector),
    ];

    const SELECTOR =
        ".context-menu-item, .context-menu-sub-trigger, .context-menu-checkbox-item, .context-menu-radio-item";

    let uid = 0;

    const instances = new Set();

    const disconnectObservers = (api) => {
        (api.observers || []).forEach((observer) => observer.disconnect());
        api.observers = [];
    };

    const eachInstance = (callback) => {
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

    document.addEventListener("pointerdown", (event) => {
        eachInstance((api) => api.onOutsidePointerDown && api.onOutsidePointerDown(event));
    });
    document.addEventListener("keydown", (event) => {
        eachInstance((api) => api.onKeyDown && api.onKeyDown(event));
    });
    window.addEventListener("resize", () => eachInstance((api) => api.onViewportChange()), { passive: true });
    window.addEventListener("scroll", () => eachInstance((api) => api.onViewportChange()), { passive: true, capture: true });

    function init(root = document) {
        findAll(root, ".context-menu").forEach((menu) => {
            if (menu.dataset.contextMenuReady) return;
            menu.dataset.contextMenuReady = "true";

            const trigger = menu.querySelector(".context-menu-trigger");
            const content = menu.querySelector(":scope > .context-menu-content");
            if (!trigger || !content) return;

            const abortController = new AbortController();
            const signal = abortController.signal;
            const api = { host: menu, observers: [], abortController };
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

            const uidPrefix = `context-${++uid}`;
            if (trigger.tagName !== "BUTTON") {
                trigger.setAttribute("role", "button");
                if (!trigger.hasAttribute("tabindex")) trigger.tabIndex = 0;
            }
            trigger.setAttribute("aria-haspopup", "menu");
            trigger.setAttribute("aria-expanded", "false");
            content.setAttribute("role", "menu");
            const syncDisabled = (el) => {
                if (el.hasAttribute("data-disabled")) el.setAttribute("aria-disabled", "true");
                else el.removeAttribute("aria-disabled");
            };
            content.querySelectorAll(SELECTOR).forEach((el, index) => {
                if (!el.id) el.id = `${uidPrefix}-item-${index}`;
                if (!el.hasAttribute("role")) {
                    el.setAttribute("role",
                        el.classList.contains("context-menu-checkbox-item") ? "menuitemcheckbox" :
                        el.classList.contains("context-menu-radio-item") ? "menuitemradio" : "menuitem");
                }
                syncDisabled(el);
            });
            const observer = new MutationObserver((records) => {
                records.forEach((record) => syncDisabled(record.target));
            });
            observer.observe(content, { subtree: true, attributes: true, attributeFilter: ["data-disabled"] });
            api.observers.push(observer);

            const highlight = (item) => {
                content.querySelectorAll(SELECTOR).forEach((el) => {
                    if (el === item) {
                        el.setAttribute("data-highlighted", "");
                        content.setAttribute("aria-activedescendant", el.id);
                    } else el.removeAttribute("data-highlighted");
                });
                if (!item) content.removeAttribute("aria-activedescendant");
            };

            let lastX = 0;
            let lastY = 0;
            const open = (x, y) => {
                lastX = x;
                lastY = y;
                menu.setAttribute("data-open", "");
                trigger.setAttribute("aria-expanded", "true");
                content.tabIndex = -1;
                content.focus();
                requestAnimationFrame(() => place(lastX, lastY));
            };

            const close = () => {
                const hadFocus = content.contains(document.activeElement);
                menu.removeAttribute("data-open");
                trigger.setAttribute("aria-expanded", "false");
                highlight(null);
                menu.querySelectorAll(".context-menu-sub").forEach((sub) => {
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
                if (isOpen() && !menu.contains(event.target)) close();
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

                const items = Array.from(content.querySelectorAll(SELECTOR))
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

            content.querySelectorAll(".context-menu-item, .context-menu-checkbox-item").forEach((item) => {
                item.addEventListener("click", () => {
                    if (item.hasAttribute("data-disabled")) return;

                    if (item.classList.contains("context-menu-checkbox-item")) {
                        const checked = item.hasAttribute("data-checked");
                        if (checked) item.removeAttribute("data-checked");
                        else item.setAttribute("data-checked", "");
                        item.setAttribute("aria-checked", String(!checked));
                        menu.dispatchEvent(
                            new CustomEvent("contextmenuaction", {
                                detail: {
                                    value: item.dataset.value || item.textContent.trim(),
                                    checked: !checked,
                                },
                                bubbles: true,
                            })
                        );
                    } else {
                        menu.dispatchEvent(
                            new CustomEvent("contextmenuaction", {
                                detail: { value: item.dataset.value || item.textContent.trim() },
                                bubbles: true,
                            })
                        );
                    }
                    close();
                }, { signal });
            });

            content.querySelectorAll(".context-menu-radio-item").forEach((item) => {
                item.addEventListener("click", () => {
                    if (item.hasAttribute("data-disabled")) return;
                    const group = item.closest(".context-menu-radio-group") || content;
                    group.querySelectorAll(".context-menu-radio-item").forEach((other) => {
                        other.removeAttribute("data-checked");
                        other.setAttribute("aria-checked", "false");
                    });
                    item.setAttribute("data-checked", "");
                    item.setAttribute("aria-checked", "true");
                    menu.dispatchEvent(
                        new CustomEvent("contextmenuaction", {
                            detail: {
                                value: item.dataset.value || item.textContent.trim(),
                                checked: true,
                            },
                            bubbles: true,
                        })
                    );
                    close();
                }, { signal });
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

                subContent.querySelectorAll(".context-menu-item").forEach((item) => {
                    item.addEventListener("click", () => {
                        if (item.hasAttribute("data-disabled")) return;
                        menu.dispatchEvent(
                            new CustomEvent("contextmenuaction", {
                                detail: { value: item.dataset.value || item.textContent.trim() },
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

    const destroy = (host) => {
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

    window.ContextMenu = { init, destroy };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();

;
(() => {
    const findAll = (root, selector) => [
        ...(root.matches && root.matches(selector) ? [root] : []),
        ...root.querySelectorAll(selector),
    ];

    const SELECTOR =
        ".dropdown-menu-item, .dropdown-menu-sub-trigger, .dropdown-menu-checkbox-item, .dropdown-menu-radio-item";

    let uid = 0;

    const instances = new Set();

    const disconnectObservers = (api) => {
        (api.observers || []).forEach((observer) => observer.disconnect());
        api.observers = [];
    };

    const eachInstance = (callback) => {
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

    document.addEventListener("pointerdown", (event) => {
        eachInstance((api) => api.onOutsidePointerDown && api.onOutsidePointerDown(event));
    });
    document.addEventListener("keydown", (event) => {
        eachInstance((api) => api.onKeyDown && api.onKeyDown(event));
    });
    window.addEventListener("resize", () => eachInstance((api) => api.onViewportChange()), { passive: true });
    window.addEventListener("scroll", () => eachInstance((api) => api.onViewportChange()), { passive: true, capture: true });

    function init(root = document) {
        findAll(root, ".dropdown-menu").forEach((menu) => {
            if (menu.dataset.dropdownReady) return;
            menu.dataset.dropdownReady = "true";

            const trigger = menu.querySelector(".dropdown-menu-trigger");
            const content = menu.querySelector(":scope > .dropdown-menu-content");
            if (!trigger || !content) return;

            const abortController = new AbortController();
            const signal = abortController.signal;
            const api = { host: menu, observers: [], abortController };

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

            const uidPrefix = `dropdown-${++uid}`;
            content.setAttribute("role", "menu");
            const syncDisabled = (el) => {
                if (el.hasAttribute("data-disabled")) el.setAttribute("aria-disabled", "true");
                else el.removeAttribute("aria-disabled");
            };
            content.querySelectorAll(SELECTOR).forEach((el, index) => {
                if (!el.id) el.id = `${uidPrefix}-item-${index}`;
                if (!el.hasAttribute("role")) {
                    el.setAttribute("role",
                        el.classList.contains("dropdown-menu-checkbox-item") ? "menuitemcheckbox" :
                        el.classList.contains("dropdown-menu-radio-item") ? "menuitemradio" : "menuitem");
                }
                syncDisabled(el);
            });
            const observer = new MutationObserver((records) => {
                records.forEach((record) => syncDisabled(record.target));
            });
            observer.observe(content, { subtree: true, attributes: true, attributeFilter: ["data-disabled"] });
            api.observers.push(observer);

            const highlight = (item) => {
                content.querySelectorAll(SELECTOR).forEach((el) => {
                    if (el === item) {
                        el.setAttribute("data-highlighted", "");
                        content.setAttribute("aria-activedescendant", el.id);
                    } else el.removeAttribute("data-highlighted");
                });
                if (!item) content.removeAttribute("aria-activedescendant");
            };

            const open = () => {
                if (isOpen()) return;
                menu.setAttribute("data-open", "");
                trigger.setAttribute("aria-expanded", "true");
                content.tabIndex = -1;
                content.focus();
                requestAnimationFrame(place);
            };

            const close = () => {
                if (!isOpen()) return;
                const hadFocus = content.contains(document.activeElement);
                menu.removeAttribute("data-open");
                trigger.setAttribute("aria-expanded", "false");
                highlight(null);
                menu.querySelectorAll(".dropdown-menu-sub").forEach((sub) => {
                    sub.removeAttribute("data-open");
                    sub.querySelector(":scope > .dropdown-menu-sub-trigger")
                        ?.setAttribute("aria-expanded", "false");
                });
                if (hadFocus) trigger.focus();
            };

            trigger.setAttribute("aria-haspopup", "menu");
            trigger.setAttribute("aria-expanded", "false");

            trigger.addEventListener("click", (event) => {
                event.stopPropagation();
                if (isOpen()) close();
                else open();
            }, { signal });

            api.onOutsidePointerDown = (event) => {
                if (isOpen() && !menu.contains(event.target)) close();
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

                const items = Array.from(content.querySelectorAll(SELECTOR))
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

            content.querySelectorAll(".dropdown-menu-item, .dropdown-menu-checkbox-item").forEach((item) => {
                item.addEventListener("click", () => {
                    if (item.hasAttribute("data-disabled")) return;

                    if (item.classList.contains("dropdown-menu-checkbox-item")) {
                        const checked = item.hasAttribute("data-checked");
                        if (checked) item.removeAttribute("data-checked");
                        else item.setAttribute("data-checked", "");
                        item.setAttribute("aria-checked", String(!checked));
                        menu.dispatchEvent(
                            new CustomEvent("dropdownaction", {
                                detail: {
                                    value: item.dataset.value || item.textContent.trim(),
                                    checked: !checked,
                                },
                                bubbles: true,
                            })
                        );
                    } else {
                        menu.dispatchEvent(
                            new CustomEvent("dropdownaction", {
                                detail: { value: item.dataset.value || item.textContent.trim() },
                                bubbles: true,
                            })
                        );
                    }
                    close();
                }, { signal });
            });

            content.querySelectorAll(".dropdown-menu-radio-item").forEach((item) => {
                item.addEventListener("click", () => {
                    if (item.hasAttribute("data-disabled")) return;
                    const group = item.closest(".dropdown-menu-radio-group") || content;
                    group.querySelectorAll(".dropdown-menu-radio-item").forEach((other) => {
                        other.removeAttribute("data-checked");
                        other.setAttribute("aria-checked", "false");
                    });
                    item.setAttribute("data-checked", "");
                    item.setAttribute("aria-checked", "true");
                    menu.dispatchEvent(
                        new CustomEvent("dropdownaction", {
                            detail: {
                                value: item.dataset.value || item.textContent.trim(),
                                checked: true,
                            },
                            bubbles: true,
                        })
                    );
                    close();
                }, { signal });
            });

            content.querySelectorAll(".dropdown-menu-sub").forEach((sub) => {
                const subTrigger = sub.querySelector(":scope > .dropdown-menu-sub-trigger");
                const subContent = sub.querySelector(":scope > .dropdown-menu-sub-content");
                if (!subTrigger || !subContent) return;

                subTrigger.setAttribute("aria-haspopup", "menu");
                subTrigger.setAttribute("aria-expanded", "false");
                subContent.setAttribute("role", "menu");
                subContent.querySelectorAll(".dropdown-menu-item").forEach((el) => {
                    el.setAttribute("role", "menuitem");
                });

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

                subContent.querySelectorAll(".dropdown-menu-item").forEach((item) => {
                    item.addEventListener("click", () => {
                        if (item.hasAttribute("data-disabled")) return;
                        menu.dispatchEvent(
                            new CustomEvent("dropdownaction", {
                                detail: { value: item.dataset.value || item.textContent.trim() },
                                bubbles: true,
                            })
                        );
                        close();
                    }, { signal });
                });
            });

            api.onViewportChange = () => { if (isOpen()) place(); };
            instances.add(api);
        });
    }

    const destroy = (host) => {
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
            delete host.dataset.dropdownReady;
        }
    };

    window.DropdownMenu = { init, destroy };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();

;
(() => {
    const findAll = (root, selector) => [
        ...(root.matches && root.matches(selector) ? [root] : []),
        ...root.querySelectorAll(selector),
    ];

    const SELECTOR =
        ".menubar-item, .menubar-sub-trigger, .menubar-checkbox-item, .menubar-radio-item";

    let uid = 0;

    const instances = new Set();

    const disconnectObservers = (api) => {
        (api.observers || []).forEach((observer) => observer.disconnect());
        api.observers = [];
    };

    const eachInstance = (callback) => {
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

    document.addEventListener("pointerdown", (event) => {
        eachInstance((api) => api.onOutsidePointerDown && api.onOutsidePointerDown(event));
    });
    document.addEventListener("keydown", (event) => {
        eachInstance((api) => api.onKeyDown && api.onKeyDown(event));
    });
    window.addEventListener("resize", () => eachInstance((api) => api.onViewportChange()), { passive: true });
    window.addEventListener("scroll", () => eachInstance((api) => api.onViewportChange()), { passive: true, capture: true });

    function init(root = document) {
        findAll(root, ".menubar").forEach((menubar) => {
            if (menubar.dataset.menubarReady) return;
            menubar.dataset.menubarReady = "true";

            const abortController = new AbortController();
            const signal = abortController.signal;
            const api = { host: menubar, observers: [], abortController };
            let menus = Array.from(menubar.querySelectorAll(":scope > .menubar-menu"));
            let current = null;

            const contentOf = (menu) => menu.querySelector(":scope > .menubar-content");
            const triggerOf = (menu) => menu.querySelector(":scope > .menubar-trigger");
            menus = menus.filter((menu) => triggerOf(menu) && contentOf(menu));

            // Roving tabindex: only the active top-level trigger is a tab stop.
            const triggers = menus.map(triggerOf);
            const setActiveTrigger = (index) => {
                triggers.forEach((trigger, i) => { trigger.tabIndex = i === index ? 0 : -1; });
            };
            setActiveTrigger(0);

            const syncDisabled = (el) => {
                if (el.hasAttribute("data-disabled")) el.setAttribute("aria-disabled", "true");
                else el.removeAttribute("aria-disabled");
            };

            const uidPrefix = `menubar-${++uid}`;
            menubar.setAttribute("role", "menubar");
            menus.forEach((menu, menuIndex) => {
                const trigger = triggerOf(menu);
                if (trigger) trigger.setAttribute("role", "menuitem");
                const content = contentOf(menu);
                if (!content) return;
                content.setAttribute("role", "menu");
                content.querySelectorAll(SELECTOR).forEach((el, index) => {
                    if (!el.id) el.id = `${uidPrefix}-${menuIndex}-item-${index}`;
                    if (!el.hasAttribute("role")) {
                        el.setAttribute("role",
                            el.classList.contains("menubar-checkbox-item") ? "menuitemcheckbox" :
                            el.classList.contains("menubar-radio-item") ? "menuitemradio" : "menuitem");
                    }
                    syncDisabled(el);
                });
                const observer = new MutationObserver((records) => {
                    records.forEach((record) => syncDisabled(record.target));
                });
                observer.observe(content, { subtree: true, attributes: true, attributeFilter: ["data-disabled"] });
                api.observers.push(observer);
            });

            const highlight = (menu, item) => {
                const content = contentOf(menu);
                if (!content) return;
                content.querySelectorAll(SELECTOR).forEach((el) => {
                    if (el === item) {
                        el.setAttribute("data-highlighted", "");
                        content.setAttribute("aria-activedescendant", el.id);
                    } else el.removeAttribute("data-highlighted");
                });
                if (!item) content.removeAttribute("aria-activedescendant");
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
                const hadFocus = contentOf(menu)?.contains(document.activeElement);
                menu.removeAttribute("data-open");
                triggerOf(menu)?.setAttribute("aria-expanded", "false");
                if (hadFocus) triggerOf(menu)?.focus();
                highlight(menu, null);
                menu.querySelectorAll(".menubar-sub").forEach((sub) => {
                    sub.removeAttribute("data-open");
                    sub.querySelector(":scope > .menubar-sub-trigger")
                        ?.setAttribute("aria-expanded", "false");
                });
            };

            const openMenu = (menu) => {
                if (current === menu) return;
                if (current) closeMenu(current);
                current = menu;
                menu.setAttribute("data-open", "");
                triggerOf(menu)?.setAttribute("aria-expanded", "true");
                const content = contentOf(menu);
                if (content) {
                    content.tabIndex = -1;
                    content.focus();
                    const first = Array.from(content.querySelectorAll(SELECTOR))
                        .find((el) => !el.hasAttribute("data-disabled") && el.getClientRects().length);
                    if (first) highlight(menu, first);
                }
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

            menus.forEach((menu, menuIndex) => {
                const trigger = triggerOf(menu);
                const content = contentOf(menu);
                if (!trigger || !content) return;

                trigger.setAttribute("aria-haspopup", "menu");
                trigger.setAttribute("aria-expanded", "false");

                trigger.addEventListener("click", (event) => {
                    event.stopPropagation();
                    setActiveTrigger(menuIndex);
                    toggle(menu);
                }, { signal });

                trigger.addEventListener("pointerenter", () => {
                    if (current && current !== menu) openMenu(menu);
                }, { signal });

                content.querySelectorAll(".menubar-item, .menubar-checkbox-item").forEach((item) => {
                    item.addEventListener("click", () => {
                        if (item.hasAttribute("data-disabled")) return;

                        if (item.classList.contains("menubar-checkbox-item")) {
                            const checked = item.hasAttribute("data-checked");
                            if (checked) item.removeAttribute("data-checked");
                            else item.setAttribute("data-checked", "");
                            item.setAttribute("aria-checked", String(!checked));
                            menubar.dispatchEvent(
                                new CustomEvent("menubaraction", {
                                    detail: {
                                        value: item.dataset.value || item.textContent.trim(),
                                        checked: !checked,
                                    },
                                    bubbles: true,
                                })
                            );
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
                    }, { signal });
                });

                content.querySelectorAll(".menubar-radio-item").forEach((item) => {
                    item.addEventListener("click", () => {
                        if (item.hasAttribute("data-disabled")) return;
                        const group = item.closest(".menubar-radio-group") || content;
                        group.querySelectorAll(".menubar-radio-item").forEach((other) => {
                            other.removeAttribute("data-checked");
                            other.setAttribute("aria-checked", "false");
                        });
                        item.setAttribute("data-checked", "");
                        item.setAttribute("aria-checked", "true");
                        menubar.dispatchEvent(
                            new CustomEvent("menubaraction", {
                                detail: {
                                    value: item.dataset.value || item.textContent.trim(),
                                    checked: true,
                                },
                                bubbles: true,
                            })
                        );
                        closeMenu(menu);
                        current = null;
                    }, { signal });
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

                    subContent.querySelectorAll(".menubar-item").forEach((item) => {
                        item.addEventListener("click", () => {
                            if (item.hasAttribute("data-disabled")) return;
                            menubar.dispatchEvent(
                                new CustomEvent("menubaraction", {
                                    detail: { value: item.dataset.value || item.textContent.trim() },
                                    bubbles: true,
                                })
                            );
                            closeMenu(menu);
                            current = null;
                        }, { signal });
                    });
                });
            });

            api.onOutsidePointerDown = (event) => {
                if (current && !menubar.contains(event.target)) {
                    closeMenu(current);
                    current = null;
                }
            };

            api.onKeyDown = (event) => {
                // With nothing open, move between top-level triggers when one
                // has focus (roving focus + Home/End), before the early return.
                if (!current) {
                    const activeIndex = triggers.indexOf(document.activeElement);
                    if (activeIndex !== -1) {
                        if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
                            event.preventDefault();
                            const step = event.key === "ArrowRight" ? 1 : -1;
                            const nextIndex = (activeIndex + step + triggers.length) % triggers.length;
                            setActiveTrigger(nextIndex);
                            triggers[nextIndex].focus();
                            return;
                        }
                        if (event.key === "Home" || event.key === "End") {
                            event.preventDefault();
                            const nextIndex = event.key === "Home" ? 0 : triggers.length - 1;
                            setActiveTrigger(nextIndex);
                            triggers[nextIndex].focus();
                            return;
                        }
                    }
                    return;
                }

                if (event.key === "Escape") {
                    const trigger = triggerOf(current);
                    closeMenu(current);
                    current = null;
                    trigger?.focus();
                    return;
                }

                if (event.key === "ArrowDown" || event.key === "ArrowUp" ||
                    event.key === "Enter" || event.key === " ") {
                    const content = contentOf(current);
                    if (!content) return;
                    const items = Array.from(content.querySelectorAll(SELECTOR))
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
                    const active = items.findIndex((el) => el.hasAttribute("data-highlighted"));
                    const step = event.key === "ArrowDown" ? 1 : -1;
                    highlight(current, items[(active + step + items.length) % items.length]);
                    return;
                }

                if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
                    event.preventDefault();
                    const index = menus.indexOf(current);
                    const step = event.key === "ArrowRight" ? 1 : -1;
                    const nextIndex = (index + step + menus.length) % menus.length;
                    const next = menus[nextIndex];
                    setActiveTrigger(nextIndex);
                    openMenu(next);
                    triggerOf(next)?.focus();
                }
            };

            api.onViewportChange = () => { if (current) place(current); };
            instances.add(api);
        });
    }

    const destroy = (host) => {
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
            delete host.dataset.menubarReady;
        }
    };

    window.Menubar = { init, destroy };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();

;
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
            const clearActive = () => {
                items.forEach((other) => {
                    other.removeAttribute("data-active");
                    other.querySelector(":scope > .navigation-menu-link")
                        ?.removeAttribute("aria-current");
                });
                if (indicator) indicator.style.opacity = "0";
            };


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
                        clearActive();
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
                }, 60);
            });
            nav.addEventListener("pointerenter", () => clearTimeout(closeTimer));

            api.onOutsidePointerDown = (event) => {
                if (!nav.contains(event.target)) close();
            };

            api.onKeyDown = (event) => {
                if (event.key === "Escape") {
                    if (!current) return;
                    close();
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

;
(() => {
    const findAll = (root, selector) => [
        ...(root.matches && root.matches(selector) ? [root] : []),
        ...root.querySelectorAll(selector),
    ];

    let uid = 0;

    function init(root = document) {
        findAll(root, ".command").forEach((command) => {
            if (command.dataset.commandReady) return;
            command.dataset.commandReady = "true";

            const input = command.querySelector(".command-input");
            const items = Array.from(command.querySelectorAll(".command-item"));
            const groups = Array.from(command.querySelectorAll(".command-group"));
            const empty = command.querySelector(".command-empty");
            if (!input) return;

            const uidPrefix = `command-${++uid}`;
            items.forEach((item, index) => {
                if (!item.id) item.id = `${uidPrefix}-option-${index}`;
                item.setAttribute("role", "option");
            });
            const list = command.querySelector(".command-list");
            if (list) {
                list.setAttribute("role", "listbox");
                input.setAttribute("aria-controls", list.id || (list.id = `command-list-${uid}`));
            }
            input.setAttribute("role", "combobox");
            input.setAttribute("aria-expanded", "true");
            input.setAttribute("aria-autocomplete", "list");

            const visibleItems = () => items.filter((item) =>
                !item.hidden && !item.hasAttribute("data-disabled"));

            const highlight = (item) => {
                items.forEach((other) => {
                    if (other === item) {
                        other.setAttribute("data-highlighted", "");
                        input.setAttribute("aria-activedescendant", other.id);
                    } else other.removeAttribute("data-highlighted");
                });
                if (!item) input.removeAttribute("aria-activedescendant");
            };

            const filter = () => {
                const query = input.value.trim().toLowerCase();

                items.forEach((item) => {
                    item.hidden = !item.textContent.trim().toLowerCase().includes(query);
                });
                groups.forEach((group) => {
                    group.hidden = !Array.from(group.querySelectorAll(".command-item"))
                        .some((item) => !item.hidden);
                });
                if (empty) empty.hidden = visibleItems().length > 0;
                highlight(null);
            };

            const choose = (item) => {
                if (!item || item.hasAttribute("data-disabled")) return;
                command.dispatchEvent(
                    new CustomEvent("commandaction", {
                        detail: { value: item.dataset.value || item.textContent.trim() },
                        bubbles: true,
                    })
                );
                const modal = command.closest("[data-modal]");
                if (modal && window.Modal) window.Modal.close(modal);
            };

            input.addEventListener("input", filter);

            input.addEventListener("keydown", (event) => {
                const list = visibleItems();

                if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                    event.preventDefault();
                    if (!list.length) return;
                    const found = list.findIndex((item) => item.hasAttribute("data-highlighted"));
                    const step = event.key === "ArrowDown" ? 1 : -1;
                    const current = found < 0 ? (step === 1 ? -1 : 0) : found;
                    highlight(list[(current + step + list.length) % list.length]);
                    return;
                }

                if (event.key === "Enter") {
                    const active = command.querySelector(".command-item[data-highlighted]");
                    if (active) {
                        event.preventDefault();
                        choose(active);
                    }
                }
            });

            items.forEach((item) => {
                item.addEventListener("pointerdown", (event) => {
                    event.preventDefault();
                    choose(item);
                });
            });

            const modal = command.closest("[data-modal]");
            if (modal) {
                modal.addEventListener("modalclose", () => {
                    input.value = "";
                    filter();
                });
            }

            filter();
        });
    }

    window.Command = { init };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();

;
(() => {
    const findAll = (root, selector) => [
        ...(root.matches && root.matches(selector) ? [root] : []),
        ...root.querySelectorAll(selector),
    ];

    function init(root = document) {
        findAll(root, ".resizable-group").forEach((group) => {
            if (group.dataset.resizableReady) return;
            group.dataset.resizableReady = "true";

            const vertical = group.classList.contains("resizable-vertical");
            const children = Array.from(group.children);
            const panels = children.filter((el) => el.classList.contains("resizable-panel"));
            const handles = children.filter((el) => el.classList.contains("resizable-handle"));
            if (!panels.length || !handles.length) return;

            const MIN = 10;
            const sizes = panels.map((panel) => Number(panel.dataset.size) || 100 / panels.length);

            const meta = [];

            const resize = (beforeIndex, afterIndex, before) => {
                const combined = sizes[beforeIndex] + sizes[afterIndex];
                const lower = Math.min(MIN, combined / 2);
                const upper = Math.max(lower, combined - lower);
                const clamped = Math.max(lower, Math.min(upper, before));
                sizes[beforeIndex] = clamped;
                sizes[afterIndex] = combined - clamped;
                apply();
            };

            const updateHandleAttributes = () => {
                meta.forEach(({ handle, beforeIndex, afterIndex }) => {
                    const before = Math.round(sizes[beforeIndex]);
                    const after = Math.round(sizes[afterIndex]);
                    handle.setAttribute("aria-valuenow", String(before));
                    handle.setAttribute("aria-valuetext", `${before}% / ${after}%`);
                });
            };

            // Panels must share the space left by the handles, otherwise their
            // percentages add up to more than the group and the last one clips.
            const handlesTotal = handles.reduce((sum, handle) => {
                const rect = handle.getBoundingClientRect();
                return sum + (vertical ? rect.height : rect.width);
            }, 0);
            group.style.setProperty("--resizable-handles-total", `${handlesTotal}px`);

            const apply = () => {
                panels.forEach((panel, index) => {
                    const basis = `calc((100% - var(--resizable-handles-total)) * ${sizes[index] / 100})`;
                    if (vertical) {
                        panel.style.height = basis;
                        panel.style.width = "";
                    } else {
                        panel.style.width = basis;
                        panel.style.height = "";
                    }
                });
                updateHandleAttributes();
            };

            handles.forEach((handle) => {
                const index = children.indexOf(handle);
                let beforeIndex = -1;
                let afterIndex = -1;

                for (let i = index - 1; i >= 0; i--) {
                    const panelIndex = panels.indexOf(children[i]);
                    if (panelIndex >= 0) { beforeIndex = panelIndex; break; }
                }
                for (let i = index + 1; i < children.length; i++) {
                    const panelIndex = panels.indexOf(children[i]);
                    if (panelIndex >= 0) { afterIndex = panelIndex; break; }
                }
                if (beforeIndex < 0 || afterIndex < 0) return;

                meta.push({ handle, beforeIndex, afterIndex });
                handle.setAttribute("role", "separator");
                handle.setAttribute("aria-label", "Resize panels");
                handle.tabIndex = 0;
                handle.setAttribute("aria-orientation", vertical ? "horizontal" : "vertical");
                handle.setAttribute("aria-valuemin", String(MIN));
                handle.setAttribute("aria-valuemax", String(100 - MIN));

                let start = 0;
                let startBefore = 0;
                let dragging = false;

                handle.addEventListener("pointerdown", (event) => {
                    start = vertical ? event.clientY : event.clientX;
                    startBefore = sizes[beforeIndex];
                    dragging = true;
                    handle.setAttribute("data-dragging", "");
                    handle.setPointerCapture(event.pointerId);
                    event.preventDefault();
                });

                handle.addEventListener("pointermove", (event) => {
                    if (!dragging) return;
                    const rect = group.getBoundingClientRect();
                    const total = vertical ? rect.height : rect.width;
                    const current = vertical ? event.clientY : event.clientX;
                    const delta = ((current - start) / total) * 100;
                    resize(beforeIndex, afterIndex, startBefore + delta);
                });

                handle.addEventListener("keydown", (event) => {
                    const step = event.shiftKey ? 10 : 2;
                    const decrease = event.key === "ArrowLeft" || event.key === "ArrowUp";
                    const increase = event.key === "ArrowRight" || event.key === "ArrowDown";
                    if (!decrease && !increase) return;
                    event.preventDefault();
                    resize(beforeIndex, afterIndex,
                        sizes[beforeIndex] + (increase ? step : -step));
                });

                const stop = (event) => {
                    dragging = false;
                    handle.removeAttribute("data-dragging");
                    if (event?.pointerId != null && handle.hasPointerCapture?.(event.pointerId)) {
                        handle.releasePointerCapture(event.pointerId);
                    }
                };
                handle.addEventListener("pointerup", stop);
                handle.addEventListener("pointercancel", stop);
            });

            apply();
        });
    }

    window.Resizable = { init };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();

;
(() => {
    const findAll = (root, selector) => [
        ...(root.matches && root.matches(selector) ? [root] : []),
        ...root.querySelectorAll(selector),
    ];

    const COPY_FEEDBACK_MS = 1500;
    let loadListenerRegistered = false;
    let uid = 0;

    function copyIcon() {
        const holder = document.createElement("span");
        holder.innerHTML = window.Icons.copy;
        return holder.firstElementChild;
    }

    function init(root = document) {
        if (!window.Prism) {
            if (!loadListenerRegistered) {
                loadListenerRegistered = true;
                window.addEventListener("load", () => {
                    if (window.Prism) init(root);
                }, { once: true });
            }
            return;
        }
        window.Prism.manual = true;

        findAll(root, ".code-block").forEach((block) => {
            if (block.dataset.codeBlockReady) return;
            block.dataset.codeBlockReady = "true";

            const code = block.querySelector("code[class*='language-']");
            if (code) window.Prism.highlightElement(code);
            const content = block.querySelector(".code-block-content");
            block.querySelectorAll(".line-highlight[data-line]").forEach((band) => {
                const target = band.closest(".code-block-content") || content;
                if (!target) return;
                const style = getComputedStyle(target);
                const lineHeight = parseFloat(style.lineHeight) || 21;
                const paddingTop = parseFloat(style.paddingTop) || 0;
                const [from, rawTo] = String(band.dataset.line).split("-").map(Number);
                const to = Number.isFinite(rawTo) ? rawTo : from;
                if (!Number.isFinite(from)) return;
                band.style.insetBlockStart = `${paddingTop + Math.max(0, from - 1) * lineHeight}px`;
                band.style.blockSize = `${Math.max(1, to - from + 1) * lineHeight}px`;
            });


            const collapsedHeight = Number(block.dataset.collapsedHeight);
            if (content && collapsedHeight > 0) {
                if (!content.id) content.id = `code-block-content-${++uid}`;
                content.style.maxHeight = `${collapsedHeight}px`;
                content.style.overflowY = "hidden";

                const button = document.createElement("button");
                button.className = "code-block-show-more";
                button.type = "button";
                button.textContent = "Show more";
                button.setAttribute("aria-controls", content.id);
                button.setAttribute("aria-expanded", "false");
                button.addEventListener("click", () => {
                    const expanded = block.hasAttribute("data-expanded");
                    if (expanded) {
                        block.removeAttribute("data-expanded");
                        content.style.maxHeight = `${collapsedHeight}px`;
                        button.textContent = "Show more";
                        button.setAttribute("aria-expanded", "false");
                    } else {
                        block.setAttribute("data-expanded", "");
                        content.style.maxHeight = "";
                        button.textContent = "Show less";
                        button.setAttribute("aria-expanded", "true");
                    }
                });
                block.appendChild(button);
            }

            const copy = block.querySelector(".code-block-copy");
            if (copy) {
                copy.classList.add("btn-icon");
                copy.replaceChildren(copyIcon());
                const defaultLabel = copy.getAttribute("aria-label") || "Copy code";
                copy.setAttribute("aria-label", defaultLabel);
                let feedbackTimer;
                const feedback = (message) => {
                    clearTimeout(feedbackTimer);
                    copy.setAttribute("aria-label", message);
                    feedbackTimer = setTimeout(() => {
                        copy.setAttribute("aria-label", defaultLabel);
                    }, COPY_FEEDBACK_MS);
                };

                copy.addEventListener("click", async () => {
                    if (!code) return;
                    try {
                        await navigator.clipboard.writeText(code.textContent);
                        feedback("Copied");
                    } catch (error) {
                        // Clipboard access can be denied by the browser; report
                        // the failure in the accessible label and the console.
                        feedback("Copy failed");
                        console.warn("CodeBlock: clipboard write failed", error);
                    }
                });
            }
        });
    }

    window.CodeBlock = { init };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();

;



(() => {
    "use strict";

    const escapeHtml = (value) =>
        String(value).replace(/[&<>"']/g, (char) => ({
            "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
        })[char]);

    function content(value) {
        if (value === null || value === undefined || value === "") return "";
        if (typeof value === "string") return escapeHtml(value);
        // trustedHtml is inserted verbatim and must never receive user input.
        if (value.trustedHtml !== undefined) return value.trustedHtml;
        return escapeHtml(value.text ?? value);
    }

    function render(el, options = {}) {
        if (!el) return null;
        el.className = "card";
        if (options.className) {
            options.className.split(/\s+/).filter(Boolean).forEach((name) => el.classList.add(name));
        }

        let html = "";
        if (options.title || options.description || options.action) {
            html += '<div class="card-header">';
            if (options.title) html += '<h3 class="card-title">' + escapeHtml(options.title) + "</h3>";
            if (options.description) html += '<p class="card-description">' + escapeHtml(options.description) + "</p>";
            if (options.action) html += '<div class="card-action">' + content(options.action) + "</div>";
            html += "</div>";
        }
        if (options.content) html += '<div class="card-content">' + content(options.content) + "</div>";
        if (options.footer) html += '<div class="card-footer">' + content(options.footer) + "</div>";

        el.innerHTML = html;
        return el;
    }

    function create(options = {}) {
        return render(document.createElement("div"), options);
    }

    function init(root = document) {
        const nodes = root.matches && root.matches("[data-card]") ? [root] : [];
        if (root.querySelectorAll) nodes.push(...root.querySelectorAll("[data-card]"));
        nodes.forEach((el) => {
            if (el.dataset.cardReady) return;
            el.dataset.cardReady = "true";
            const options = {};
            ["title", "description"].forEach((key) => {
                if (el.dataset[key]) options[key] = el.dataset[key];
            });
            const contentEl = el.querySelector("[data-card-content]");
            if (contentEl) options.content = { trustedHtml: contentEl.innerHTML };
            const footerEl = el.querySelector("[data-card-footer]");
            if (footerEl) options.footer = { trustedHtml: footerEl.innerHTML };
            render(el, options);
        });
        return nodes.length;
    }

    window.Card = { create, render, init };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();

;
(() => {
    "use strict";

    // Delegated so cards inserted after initialization still respond to clicks.
    document.addEventListener("click", (event) => {
        const card = event.target.closest(".metric-card");
        if (!card) return;

        const button = event.target.closest(".metric-card-action");
        if (button) {
            card.dispatchEvent(new CustomEvent("metriccardaction", {
                bubbles: true,
                detail: { action: button.dataset.action || "", button, card },
            }));
            return;
        }
        if (card.hasAttribute("data-clickable") &&
            !event.target.closest("button, a, input, select, textarea")) {
            card.dispatchEvent(new CustomEvent("metriccardactivate", {
                bubbles: true,
                detail: { card },
            }));
        }
    });

    function init(root = document) {
        const cards = root.matches && root.matches(".metric-card") ? [root] : [];
        if (root.querySelectorAll) {
            cards.push(...root.querySelectorAll(".metric-card"));
        }

        cards.forEach((card) => {
            if (card.dataset.metricCardReady) return;
            card.dataset.metricCardReady = "true";

            if (card.hasAttribute("data-clickable")) {
                card.setAttribute("role", "button");
                card.tabIndex = 0;
                if (!card.hasAttribute("aria-label")) {
                    const title = card.querySelector(".metric-card-title, .card-title");
                    if (title) card.setAttribute("aria-label", title.textContent.trim());
                }
            }

            const fire = (name, detail) => {
                card.dispatchEvent(new CustomEvent(name, { bubbles: true, detail }));
            };

            card.addEventListener("keydown", (event) => {
                if (!card.hasAttribute("data-clickable")) return;
                if (event.key !== "Enter" && event.key !== " ") return;
                if (event.target !== card) return;
                event.preventDefault();
                fire("metriccardactivate", { card });
            });
        });

        return cards.length;
    }

    window.MetricCard = { init };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();

;












(() => {
    "use strict";

    

    const TOKEN_MAP = {
        rose: "--accent-rose",
        blue: "--accent-blue",
        sky: "--accent-sky",
        cyan: "--accent-cyan",
        green: "--accent-green",
        lilac: "--accent-lilac",
        yellow: "--accent-yellow",
        orange: "--accent-orange",
        red: "--accent-red",
        chart1: "--chart-1", chart2: "--chart-2", chart3: "--chart-3",
        chart4: "--chart-4", chart5: "--chart-5", chart6: "--chart-6",
        chart7: "--chart-7", chart8: "--chart-8", chart9: "--chart-9",
        foreground: "--foreground", mutedForeground: "--muted-foreground",
        accent: "--accent", success: "--success", destructive: "--destructive",
        bg: "--bg", surface: "--surface", border: "--border", hover: "--hover",
        fontFamily: "--font-sans", radius: "--radius", shadowMd: "--shadow-md",
    };
    const SIZE_TOKENS = { fontSizeXs: "--text-xs", fontSizeSm: "--text-sm" };

    function toPx(value, root) {
        const text = String(value || "").trim();
        if (!text) return "12px";
        if (text.endsWith("px")) return text;
        if (text.endsWith("rem") || text.endsWith("em")) return parseFloat(text) * root + "px";
        return text;
    }

    function readTokens() {
        const style = getComputedStyle(document.documentElement);
        const get = (name) => style.getPropertyValue(name).trim();
        const root = parseFloat(style.fontSize) || 16;
        const tokens = {};
        Object.entries(TOKEN_MAP).forEach(([key, cssVar]) => {
            tokens[key] = get(cssVar);
        });
        Object.entries(SIZE_TOKENS).forEach(([key, cssVar]) => {
            tokens[key] = toPx(get(cssVar), root);
        });
        return tokens;
    }

    let tokens = readTokens();
    let scopedTokens = null;
    const mountedHosts = new Set();
    const renderedCanvases = new Set();

    function refreshTokens() {
        tokens = readTokens();
        refreshCharts();
        return tokens;
    }

    function resolveColor(value) {
        const active = scopedTokens || tokens;
        if (active[value] !== undefined) return active[value];
        if (typeof value === "string" && value.startsWith("var(")) {
            const cssVar = value.slice(4, -1).trim();
            const key = Object.keys(TOKEN_MAP).find((name) => TOKEN_MAP[name] === cssVar);
            return key ? active[key] : value;
        }
        return value;
    }

    

    function tooltipBase() {
        const t = scopedTokens || tokens;
        return {
            trigger: "axis",
            backgroundColor: t.surface,
            borderColor: "transparent",
            borderWidth: 0,
            padding: [8, 12],
            textStyle: { color: t.foreground, fontSize: 12, fontFamily: t.fontFamily },
            extraCssText: `border-radius: ${t.radius}; box-shadow: ${t.shadowMd};`,
            axisPointer: { type: "line", lineStyle: { color: t.border, type: "dashed" } },
        };
    }

    function axisBase() {
        return {
            axisLine: { lineStyle: { color: tokens.border } },
            axisTick: { show: false },
            axisLabel: { color: tokens.mutedForeground, fontSize: 11, fontFamily: tokens.fontFamily },
        };
    }

    function categoryAxis(data) {
        return Object.assign({ type: "category", data: data || [] }, axisBase());
    }

    function valueAxis(max) {
        const axis = Object.assign({ type: "value" }, axisBase(), {
            splitLine: { lineStyle: { color: tokens.border, type: "dashed" } },
        });
        if (max != null) axis.max = max;
        return axis;
    }

    function legend(names) {
        return {
            top: 0,
            right: 0,
            icon: "roundRect",
            itemWidth: 8,
            itemHeight: 8,
            itemGap: 12,
            textStyle: { color: tokens.mutedForeground, fontSize: 11, fontFamily: tokens.fontFamily },
            data: names,
            inactiveColor: tokens.border,
        };
    }

    const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    })[char]);

    const safeColor = (value) =>
        /^(#[0-9a-fA-F]{3,8}|(rgb|rgba|hsl|hsla)\([0-9.,%\s]+\)|[a-zA-Z]+|var\(--[a-zA-Z0-9-]+\))$/.test(String(value || ""))
            ? value : "transparent";

    function tooltipRow(color, label, value) {
        const dot = `<span style="display:inline-block;width:8px;height:8px;border-radius:2px;background:${safeColor(color)};margin-right:6px"></span>`;
        return `<div style="display:flex;align-items:center;gap:4px;margin-top:2px;font-size:12px">${dot}${escapeHtml(label)}: <b>${escapeHtml(value)}</b></div>`;
    }

    function radius() {
        return parseFloat(tokens.radius) || 8;
    }

    function tooltipRows(rows, header) {
        return (header ? `<div style="font-size:${tokens.fontSizeXs};color:${tokens.mutedForeground};margin-bottom:4px">${escapeHtml(header)}</div>` : "") +
            rows.filter(Boolean).join("");
    }

    function baseOption() {
        return {
            backgroundColor: "transparent",
            animationDuration: 600,
            animationEasing: "cubicOut",
            textStyle: { fontFamily: tokens.fontFamily, fontSize: 11, color: tokens.mutedForeground },
            grid: { top: 28, left: 8, right: 12, bottom: 8, containLabel: true },
            tooltip: tooltipBase(),
        };
    }

    

    function seriesColor(series, name) {
        if (series.itemStyle && series.itemStyle.color) return series.itemStyle.color;
        const data = Array.isArray(series.data) ? series.data : [];
        const match = data.find((item) => item && item.name === name) || data[0];
        return match && match.itemStyle ? match.itemStyle.color : null;
    }

    function normalizeLegend(option) {
        const legends = Array.isArray(option.legend) ? option.legend : (option.legend ? [option.legend] : []);
        if (!legends.length || !Array.isArray(option.series)) return;

        const seriesColors = new Map();
        const datumColors = new Map();
        option.series.forEach((series) => {
            if (series.name && !seriesColors.has(series.name)) {
                const color = seriesColor(series, series.name);
                if (color) seriesColors.set(series.name, color);
            }
            const data = Array.isArray(series.data) ? series.data : [];
            data.forEach((item) => {
                if (item && item.name && item.itemStyle && item.itemStyle.color &&
                    !datumColors.has(item.name)) {
                    datumColors.set(item.name, item.itemStyle.color);
                }
            });
        });
        const colors = new Map([...datumColors, ...seriesColors]);

        legends.forEach((entry) => {
            entry.icon = "roundRect";
            entry.itemWidth = 8;
            entry.itemHeight = 8;
            if (!Array.isArray(entry.data)) return;
            entry.data = entry.data.map((item) => {
                const name = typeof item === "string" ? item : item.name;
                const color = colors.get(name);
                if (!color) return item;
                const solid = String(color).replace(/^(#[0-9a-f]{6})[0-9a-f]{2}$/i, "$1");
                const base = typeof item === "string" ? { name } : Object.assign({}, item);
                base.itemStyle = { color: solid };
                return base;
            });
        });
    }

    

    function render(el, option) {
        if (!el) return null;
        const opt = option || {};
        if (!el.hasAttribute("role")) el.setAttribute("role", "img");
        if (!el.hasAttribute("aria-label")) {
            const title = opt.title?.[0]?.text || opt.title?.text || el.dataset.label;
            if (title) el.setAttribute("aria-label", String(title));
        }
        if (typeof echarts === "undefined") {
            el.textContent = "ECharts unavailable";
            return null;
        }
        destroy(el);
        el._chartSource = opt;
        renderedCanvases.add(el);

        normalizeLegend(opt);
        const chart = echarts.init(el, null, { renderer: "svg" });
        chart.setOption(opt, true);
        el._chart = chart;
        el._chartDetachTimer = null;

        // Consumers should call destroy() when removing a chart element so the
        // ECharts instance and this observer are released. As a fallback, a detach
        // starts a short grace period so a transient DOM move can be reversed;
        // only a chart still detached when it expires is disposed.
        const clearDetachTimer = () => {
            if (el._chartDetachTimer) {
                clearTimeout(el._chartDetachTimer);
                el._chartDetachTimer = null;
            }
        };
        const observer = new ResizeObserver(() => {
            if (el.isConnected) {
                clearDetachTimer();
                chart.resize();
            } else if (!el._chartDetachTimer) {
                el._chartDetachTimer = setTimeout(() => {
                    el._chartDetachTimer = null;
                    if (!el.isConnected && el._chart === chart) destroy(el);
                }, 1000);
            }
        });
        observer.observe(el);
        el._chartObserver = observer;

        return {
            element: el,
            chart,
            update(next) { chart.setOption(next, true); },
            resize() { chart.resize(); },
            destroy() { destroy(el); },
        };
    }

    function destroy(el) {
        if (!el) return;
        if (el._chartDetachTimer) {
            clearTimeout(el._chartDetachTimer);
            el._chartDetachTimer = null;
        }
        if (!el._chart) return;
        if (el._chartObserver) el._chartObserver.disconnect();
        el._chart.dispose();
        el._chart = null;
        el._chartObserver = null;
        renderedCanvases.delete(el);
    }

    

    function validate(id, data) {
        const preset = window.ChartCatalog && window.ChartCatalog[id];
        if (!preset) return `Unknown chart: ${id}`;
        const keys = preset.dataKeys || [];
        const missing = keys.filter((key) => data == null || data[key] === undefined);
        if (missing.length) return `Missing data for ${id}: ${missing.join(", ")}`;
        const empty = keys.filter((key) => Array.isArray(data[key]) && data[key].length === 0);
        return empty.length ? `Empty data for ${id}: ${empty.join(", ")}` : null;
    }

    // Internal: paints a catalog preset into a canvas element.
    function paintPreset(el, id, data, colors, palette) {
        const preset = window.ChartCatalog && window.ChartCatalog[id];
        if (!preset) return null;
        const error = validate(id, data);
        if (error) throw new Error(error);
        const previous = scopedTokens;
        scopedTokens = (colors || palette) ? Object.assign({}, tokens, colors || {}) : null;
        if (scopedTokens && palette) scopedTokens.palette = palette;
        try {
            return preset.render(el, data);
        } finally {
            scopedTokens = previous;
        }
    }

    // Public: one call for the common case. Card by default, `card: false`
    // for a bare chart. Accepts the legacy positional form too.
    function mount(el, options, data, colors) {
        if (!el) return null;
        const o = typeof options === "string"
            ? { preset: options, data, colors }
            : (options || {});
        const error = validate(o.preset, o.data);
        if (error) throw new Error(error);
        const controller = window.ChartCard.render(el, o);
        el._chartMountOptions = o;
        if (controller && controller.canvas) controller.canvas._chartHost = el;
        mountedHosts.add(el);
        return controller;
    }

    function refreshCharts() {
        [...mountedHosts].forEach((host) => {
            if (!host.isConnected) return;
            try { mount(host, host._chartMountOptions); } catch (_) { /* invalid host data */ }
        });
        [...renderedCanvases].forEach((el) => {
            if (el._chartHost || !el.isConnected || !el._chart) return;
            render(el, el._chartSource);
        });
    }

    window.Chart = {
        render,
        mount,
        destroy,
        validate,
        refreshTokens,
        _paint: paintPreset,
        get catalog() { return window.ChartCatalog || {}; },
        get tokens() { return scopedTokens || tokens; },
        ui: {
            baseOption, tooltipBase, axisBase, categoryAxis, valueAxis,
            legend, tooltipRow, tooltipRows, resolveColor, radius,
            palette() { return (scopedTokens && scopedTokens.palette) || null; },
            charts(count) {
                const active = scopedTokens || tokens;
                return [1, 2, 3, 4, 5, 6, 7, 8, 9]
                    .map((n) => active["chart" + n]).slice(0, count);
            },
        },
    };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", refreshTokens);
    } else {
        refreshTokens();
    }
})();

;







(() => {
    "use strict";

    
    function fade(color, top, bottom) {
        return {
            type: "linear", x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [{ offset: 0, color: color + top }, { offset: 1, color: color + bottom }],
        };
    }

    
    function alpha(color, suffix) {
        return color + suffix;
    }

    
    function seriesColor(ui, series, index, palette) {
        const custom = ui.palette && ui.palette();
        return series.color ? ui.resolveColor(series.color)
            : (custom ? custom[index % custom.length] : palette[index % palette.length]);
    }

    
    function rowsTooltip(ui) {
        return (params) => {
            const p = params[0];
            if (!p) return "";
            return ui.tooltipRows(
                [ui.tooltipRow(p.color, p.seriesName || "", p.value)],
                p.axisValue
            );
        };
    }

    
    function seriesTooltip(ui) {
        return (params) => ui.tooltipRows(
            params.map((p) => ui.tooltipRow(p.color, p.seriesName, p.value)),
            params[0] ? params[0].axisValue : ""
        );
    }

    const CATALOG = {
        line: {
            id: "line",
            title: "Line",
            example: "Basic Line Chart",
            group: "core",
            dataKeys: ["labels", "series"],
            render(el, data) {
                const t = window.Chart.tokens;
                const ui = window.Chart.ui;
                const s = data.series[0] || { data: [] };
                const color = seriesColor(ui, s, 0, window.Chart.ui.palette() || window.Chart.ui.charts(9));

                const option = Object.assign(ui.baseOption(), {
                    xAxis: ui.categoryAxis(data.labels),
                    yAxis: ui.valueAxis(),
                    series: [{
                        name: s.name,
                        type: "line",
                        data: s.data || [],
                        smooth: true,
                        showSymbol: false,
                        symbol: "circle",
                        symbolSize: 6,
                        lineStyle: { color, width: 2.5 },
                        itemStyle: { color, borderWidth: 0 },
                        emphasis: { focus: "series" },
                    }],
                });
                option.tooltip = Object.assign(ui.tooltipBase(), {
                    formatter: rowsTooltip(ui),
                });
                return window.Chart.render(el, option);
            },
        },

        area: {
            id: "area",
            title: "Area",
            example: "Basic Area Chart",
            group: "core",
            dataKeys: ["labels", "series"],
            render(el, data) {
                const t = window.Chart.tokens;
                const ui = window.Chart.ui;
                const s = data.series[0] || { data: [] };
                const color = seriesColor(ui, s, 0, window.Chart.ui.palette() || window.Chart.ui.charts(9));

                const option = Object.assign(ui.baseOption(), {
                    xAxis: ui.categoryAxis(data.labels),
                    yAxis: ui.valueAxis(),
                    series: [{
                        name: s.name,
                        type: "line",
                        data: s.data || [],
                        smooth: true,
                        showSymbol: false,
                        lineStyle: { color, width: 2.5 },
                        itemStyle: { color, borderWidth: 0 },
                        areaStyle: { color: fade(color, "55", "05") },
                        emphasis: { focus: "series" },
                    }],
                });
                option.tooltip = Object.assign(ui.tooltipBase(), {
                    formatter: rowsTooltip(ui),
                });
                return window.Chart.render(el, option);
            },
        },

        "area-stacked": {
            id: "area-stacked",
            title: "Stacked Area",
            example: "Stacked Area Chart",
            group: "core",
            dataKeys: ["labels", "series"],
            render(el, data) {
                const t = window.Chart.tokens;
                const ui = window.Chart.ui;
                const colors = window.Chart.ui.palette() || window.Chart.ui.charts(9);

                const option = Object.assign(ui.baseOption(), {
                    xAxis: ui.categoryAxis(data.labels),
                    yAxis: ui.valueAxis(),
                    legend: ui.legend(data.series.map((s) => s.name)),
                    series: data.series.map((s, i) => {
                        const color = seriesColor(ui, s, i, colors);
                        return {
                            name: s.name,
                            type: "line",
                            stack: "total",
                            data: s.data || [],
                            smooth: true,
                            showSymbol: false,
                            lineStyle: { color, width: 1.5 },
                            itemStyle: { color, borderWidth: 0 },
                            areaStyle: { color: fade(color, "66", "18") },
                            emphasis: { focus: "series" },
                        };
                    }),
                });
                option.tooltip = Object.assign(ui.tooltipBase(), {
                    formatter: seriesTooltip(ui),
                });
                return window.Chart.render(el, option);
            },
        },

        bar: {
            id: "bar",
            title: "Bar",
            example: "Basic Bar",
            group: "core",
            dataKeys: ["labels", "series"],
            render(el, data) {
                const t = window.Chart.tokens;
                const ui = window.Chart.ui;
                const r = ui.radius();
                const s = data.series[0] || { data: [] };
                const color = seriesColor(ui, s, 0, window.Chart.ui.palette() || window.Chart.ui.charts(9));

                const option = Object.assign(ui.baseOption(), {
                    xAxis: ui.categoryAxis(data.labels),
                    yAxis: ui.valueAxis(),
                    series: [{
                        name: s.name,
                        type: "bar",
                        data: s.data || [],
                        barMaxWidth: 28,
                        itemStyle: { color, borderRadius: [r, r, 0, 0] },
                        emphasis: { focus: "series" },
                    }],
                });
                option.tooltip = Object.assign(ui.tooltipBase(), {
                    formatter: rowsTooltip(ui),
                });
                return window.Chart.render(el, option);
            },
        },

        "bar-grouped": {
            id: "bar-grouped",
            title: "Grouped Bar",
            example: "Grouped Bar Chart",
            group: "core",
            dataKeys: ["labels", "series"],
            render(el, data) {
                const t = window.Chart.tokens;
                const ui = window.Chart.ui;
                const r = ui.radius();
                const colors = window.Chart.ui.palette() || window.Chart.ui.charts(9);

                const option = Object.assign(ui.baseOption(), {
                    xAxis: ui.categoryAxis(data.labels),
                    yAxis: ui.valueAxis(),
                    legend: ui.legend(data.series.map((s) => s.name)),
                    series: data.series.map((s, i) => ({
                        name: s.name,
                        type: "bar",
                        data: s.data || [],
                        barMaxWidth: 18,
                        barGap: "12%",
                        barCategoryGap: "42%",
                        itemStyle: { color: seriesColor(ui, s, i, colors), borderRadius: [r, r, 0, 0] },
                        emphasis: { focus: "series" },
                    })),
                });
                option.tooltip = Object.assign(ui.tooltipBase(), {
                    formatter: seriesTooltip(ui),
                });
                return window.Chart.render(el, option);
            },
        },

        "bar-stacked": {
            id: "bar-stacked",
            title: "Stacked Bar",
            example: "Stacked Bar Chart",
            group: "core",
            dataKeys: ["labels", "series"],
            render(el, data) {
                const t = window.Chart.tokens;
                const ui = window.Chart.ui;
                const r = ui.radius();
                const colors = window.Chart.ui.palette() || window.Chart.ui.charts(9);

                const option = Object.assign(ui.baseOption(), {
                    xAxis: ui.categoryAxis(data.labels),
                    yAxis: ui.valueAxis(),
                    legend: ui.legend(data.series.map((s) => s.name)),
                    series: data.series.map((s, i) => ({
                        name: s.name,
                        type: "bar",
                        stack: "total",
                        data: s.data || [],
                        barMaxWidth: 32,
                        itemStyle: {
                            color: seriesColor(ui, s, i, colors),
                            borderRadius: i === data.series.length - 1 ? [r, r, 0, 0] : 0,
                        },
                        emphasis: { focus: "series" },
                    })),
                });
                option.tooltip = Object.assign(ui.tooltipBase(), {
                    formatter: seriesTooltip(ui),
                });
                return window.Chart.render(el, option);
            },
        },

        "bar-horizontal-stacked": {
            id: "bar-horizontal-stacked",
            title: "Horizontal Bar",
            example: "Stacked Horizontal Bar",
            group: "core",
            dataKeys: ["labels", "series"],
            render(el, data) {
                const t = window.Chart.tokens;
                const ui = window.Chart.ui;
                const r = ui.radius();
                const colors = window.Chart.ui.palette() || window.Chart.ui.charts(9);
                const last = data.series.length - 1;

                const yCats = data.labels.slice().reverse();
                const yAxis = ui.categoryAxis(yCats);
                yAxis.axisLabel = Object.assign({}, yAxis.axisLabel, { color: t.foreground });

                const option = Object.assign(ui.baseOption(), {
                    grid: Object.assign({}, ui.baseOption().grid, { top: 28, right: 24 }),
                    xAxis: ui.valueAxis(),
                    yAxis: yAxis,
                    legend: ui.legend(data.series.map((s) => s.name)),
                    series: data.series.map((s, i) => ({
                        name: s.name,
                        type: "bar",
                        stack: "total",
                        data: s.data.slice().reverse(),
                        barMaxWidth: 22,
                        itemStyle: {
                            color: seriesColor(ui, s, i, colors),
                            borderRadius: i === last ? [0, r, r, 0] : 0,
                        },
                        emphasis: { focus: "series" },
                    })),
                });
                option.tooltip = Object.assign(ui.tooltipBase(), {
                    formatter: seriesTooltip(ui),
                });
                return window.Chart.render(el, option);
            },
        },

        waterfall: {
            id: "waterfall",
            title: "Waterfall",
            example: "Waterfall Chart",
            group: "core",
            dataKeys: ["steps"],
            render(el, data) {
                const t = window.Chart.tokens;
                const ui = window.Chart.ui;
                const r = ui.radius();
                const steps = data.steps;

                const placeholder = [];
                const bars = [];
                const meta = [];
                const running = [];
                let cum = 0;

                steps.forEach((step) => {
                    if (step.delta == null) {
                        placeholder.push(0);
                        bars.push({ value: cum, itemStyle: { color: t.chart1, borderRadius: [r, r, 0, 0] } });
                        meta.push({ name: step.name, value: cum, color: t.chart1 });
                    } else if (step.delta >= 0) {
                        placeholder.push(cum);
                        bars.push({ value: step.delta, itemStyle: { color: t.success, borderRadius: [r, r, 0, 0] } });
                        meta.push({ name: step.name, value: step.delta, color: t.success });
                        cum += step.delta;
                    } else {
                        const next = cum + step.delta;
                        placeholder.push(next);
                        bars.push({ value: -step.delta, itemStyle: { color: t.destructive, borderRadius: [r, r, 0, 0] } });
                        meta.push({ name: step.name, value: step.delta, color: t.destructive });
                        cum = next;
                    }
                    running.push(cum);
                });

                const option = Object.assign(ui.baseOption(), {
                    xAxis: ui.categoryAxis(steps.map((s) => s.name)),
                    yAxis: ui.valueAxis(),
                    series: [
                        {
                            name: "placeholder",
                            type: "bar",
                            stack: "total",
                            silent: true,
                            itemStyle: { color: t.surface + "00" },
                            emphasis: { disabled: true },
                            data: placeholder,
                        },
                        {
                            name: "waterfall",
                            type: "bar",
                            stack: "total",
                            barMaxWidth: 36,
                            data: bars,
                        },
                    ],
                });
                option.tooltip = Object.assign(ui.tooltipBase(), {
                    formatter: (params) => {
                        const i = params[0] ? params[0].dataIndex : 0;
                        const m = meta[i];
                        if (!m) return "";
                        const sign = m.value < 0 ? "−" : "";
                        const rows = [
                            ui.tooltipRow(m.color, m.name, sign + Math.abs(m.value)),
                            '<div style="margin-top:4px;padding-top:4px;border-top:1px solid ' + t.border + '">Cumulative: <b>' + running[i] + "</b></div>",
                        ];
                        return ui.tooltipRows(rows, steps[i].name);
                    },
                });
                return window.Chart.render(el, option);
            },
        },
    };

    window.ChartCatalog = window.ChartCatalog || {};
    Object.assign(window.ChartCatalog, CATALOG);
})();

;






(() => {
    "use strict";

    const ui = () => window.Chart.ui;
    const tokens = () => window.Chart.tokens;

    window.ChartCatalog = window.ChartCatalog || {};

    Object.assign(window.ChartCatalog, {
        pie: {
            id: "pie",
            title: "Pie",
            example: "Doughnut Chart",
            group: "core",
            dataKeys: ["items", "seriesName", "valueLabel", "shareLabel"],
            render(el, data) {
                const t = tokens();
                const u = ui();
                const { items, seriesName, valueLabel, shareLabel } = data;
                const palette = window.Chart.ui.palette() || window.Chart.ui.charts(9);
                const seriesData = items.map((item, i) => ({
                    name: item.name,
                    value: item.value,
                    itemStyle: {
                        color: palette[i % palette.length],
                        borderColor: t.surface,
                        borderWidth: 2,
                    },
                }));
                const option = Object.assign(u.baseOption(), {
                    tooltip: Object.assign(u.tooltipBase(), {
                        trigger: "item",
                        formatter: (p) => u.tooltipRows([
                            u.tooltipRow(p.color, valueLabel, p.value),
                            u.tooltipRow(p.color, shareLabel, p.percent),
                        ], p.name),
                    }),
                    legend: u.legend(items.map((item) => item.name)),
                    series: [{
                        name: seriesName,
                        type: "pie",
                        radius: ["40%", "70%"],
                        center: ["50%", "56%"],
                        avoidLabelOverlap: true,
                        itemStyle: { borderRadius: u.radius() },
                        label: {
                            show: true,
                            color: t.foreground,
                            fontSize: 11,
                            fontFamily: t.fontFamily,
                            formatter: "{b}\n{d}%",
                        },
                        labelLine: { lineStyle: { color: t.border } },
                        emphasis: { scale: true, scaleSize: 6 },
                        data: seriesData,
                    }],
                });
                return window.Chart.render(el, option);
            },
        },

        scatter: {
            id: "scatter",
            title: "Scatter",
            example: "Basic Scatter Chart",
            group: "core",
            dataKeys: ["labels", "points", "seriesName", "xLabel", "yLabel"],
            render(el, data) {
                const t = tokens();
                const u = ui();
                const { labels, points, seriesName, xLabel, yLabel } = data;
                const option = Object.assign(u.baseOption(), {
                    tooltip: Object.assign(u.tooltipBase(), {
                        trigger: "item",
                        formatter: (p) => u.tooltipRows([
                            u.tooltipRow(t.chart1, xLabel, p.value[0]),
                            u.tooltipRow(t.chart3, yLabel, p.value[1]),
                        ], labels[p.dataIndex]),
                    }),
                    xAxis: Object.assign(u.valueAxis(), { scale: true, name: xLabel }),
                    yAxis: Object.assign(u.valueAxis(), { scale: true, name: yLabel }),
                    series: [{
                        name: seriesName,
                        type: "scatter",
                        symbolSize: 13,
                        itemStyle: { color: t.chart1 + "CC", borderColor: t.chart1, borderWidth: 1 },
                        emphasis: {
                            scale: 1.4,
                            itemStyle: { color: t.chart1, borderColor: t.foreground, borderWidth: 1 },
                        },
                        data: points,
                    }],
                });
                return window.Chart.render(el, option);
            },
        },

        bubble: {
            id: "bubble",
            title: "Bubble",
            example: "Bubble Chart",
            group: "core",
            dataKeys: ["labels", "groups", "amountLabel", "frequencyLabel", "ticketLabel"],
            render(el, data) {
                const t = tokens();
                const u = ui();
                const { labels, groups, amountLabel, frequencyLabel, ticketLabel } = data;
                const palette = window.Chart.ui.palette() || window.Chart.ui.charts(9);
                const series = groups.map((group, gi) => {
                    const color = palette[gi % palette.length];
                    return {
                        name: group.name,
                        type: "scatter",
                        symbolSize: (value) => Math.max(Math.sqrt(value[2]) * 1.5, 8),
                        itemStyle: {
                            color: color + "99",
                            borderColor: color,
                            borderWidth: 1.5,
                        },
                        emphasis: { focus: "series" },
                        data: group.points,
                    };
                });
                const option = Object.assign(u.baseOption(), {
                    tooltip: Object.assign(u.tooltipBase(), {
                        trigger: "item",
                        formatter: (p) => u.tooltipRows([
                            u.tooltipRow(p.color, amountLabel, p.value[0]),
                            u.tooltipRow(p.color, frequencyLabel, p.value[1]),
                            u.tooltipRow(p.color, ticketLabel, p.value[2]),
                        ], `${p.seriesName} · ${labels[p.dataIndex]}`),
                    }),
                    legend: u.legend(groups.map((group) => group.name)),
                    xAxis: Object.assign(u.valueAxis(), { scale: true, name: amountLabel }),
                    yAxis: Object.assign(u.valueAxis(), { scale: true, name: frequencyLabel }),
                    series,
                });
                return window.Chart.render(el, option);
            },
        },

        histogram: {
            id: "histogram",
            title: "Histogram",
            example: "Histogram with Custom Series",
            group: "core",
            dataKeys: [
                "bins", "min", "max", "binWidth",
                "amountLabel", "frequencyLabel", "rangeLabel", "tooltipTitle",
            ],
            render(el, data) {
                const t = tokens();
                const u = ui();
                const {
                    bins, min, max, binWidth,
                    amountLabel, frequencyLabel, rangeLabel, tooltipTitle,
                } = data;
                const option = Object.assign(u.baseOption(), {
                    tooltip: Object.assign(u.tooltipBase(), {
                        trigger: "item",
                        formatter: (p) => u.tooltipRows([
                            u.tooltipRow(t.chart1, rangeLabel, `${p.value[0]} – ${p.value[0] + binWidth}`),
                            u.tooltipRow(t.chart1, frequencyLabel, p.value[1]),
                        ], tooltipTitle),
                    }),
                    xAxis: Object.assign(
                        u.valueAxis(),
                        { min, max, interval: binWidth, name: amountLabel }
                    ),
                    yAxis: Object.assign(u.valueAxis(), { name: frequencyLabel }),
                    series: [{
                        name: frequencyLabel,
                        type: "custom",
                        encode: { x: 0, y: 1 },
                        renderItem: (params, api) => {
                            const start = api.coord([api.value(0), 0]);
                            const end = api.coord([api.value(0) + binWidth, api.value(1)]);
                            return {
                                type: "rect",
                                shape: {
                                    x: start[0] + 1,
                                    y: end[1],
                                    width: Math.max(end[0] - start[0] - 2, 1),
                                    height: Math.max(start[1] - end[1], 0),
                                },
                                style: { fill: t.chart1 + "CC", stroke: t.chart1, lineWidth: 1 },
                            };
                        },
                        data: bins,
                    }],
                });
                return window.Chart.render(el, option);
            },
        },

        boxplot: {
            id: "boxplot",
            title: "Boxplot",
            example: "Multiple Categories",
            group: "core",
            dataKeys: [
                "categories", "boxes", "outliers",
                "boxLabel", "outlierLabel",
                "minLabel", "q1Label", "medianLabel", "q3Label", "maxLabel",
                "outlierValueLabel",
            ],
            render(el, data) {
                const t = tokens();
                const u = ui();
                const {
                    categories, boxes, outliers,
                    boxLabel, outlierLabel,
                    minLabel, q1Label, medianLabel, q3Label, maxLabel,
                    outlierValueLabel,
                } = data;
                const option = Object.assign(u.baseOption(), {
                    tooltip: Object.assign(u.tooltipBase(), {
                        trigger: "item",
                        formatter: (params) => {
                            const p = Array.isArray(params) ? params[0] : params;
                            if (p.seriesType === "boxplot") {
                                const v = p.value;
                                return u.tooltipRows([
                                    u.tooltipRow(t.mutedForeground, maxLabel, v[4]),
                                    u.tooltipRow(t.chart1, q3Label, v[3]),
                                    u.tooltipRow(t.chart1, medianLabel, v[2]),
                                    u.tooltipRow(t.chart1, q1Label, v[1]),
                                    u.tooltipRow(t.mutedForeground, minLabel, v[0]),
                                ], categories[p.dataIndex]);
                            }
                            return u.tooltipRows([
                                u.tooltipRow(t.chart9, outlierValueLabel, p.value[1]),
                            ], categories[p.value[0]]);
                        },
                    }),
                    legend: u.legend([boxLabel, outlierLabel]),
                    xAxis: u.categoryAxis(categories),
                    yAxis: Object.assign(u.valueAxis(), { scale: true }),
                    series: [
                        {
                            name: boxLabel,
                            type: "boxplot",
                            data: boxes,
                            itemStyle: {
                                color: t.chart1 + "44",
                                borderColor: t.chart1,
                                borderWidth: 2,
                            },
                            emphasis: {
                                itemStyle: { color: t.chart1 + "77", borderColor: t.chart1, borderWidth: 2 },
                            },
                        },
                        {
                            name: outlierLabel,
                            type: "scatter",
                            data: outliers,
                            symbolSize: 8,
                            itemStyle: { color: t.chart9 + "CC", borderColor: t.chart9, borderWidth: 1 },
                        },
                    ],
                });
                return window.Chart.render(el, option);
            },
        },

        "heatmap-cartesian": {
            id: "heatmap-cartesian",
            title: "Heatmap",
            example: "Heatmap on Cartesian",
            group: "core",
            dataKeys: [
                "categories", "months", "matrix", "seriesName", "amountLabel",
                "visualMin", "visualMax", "highLabel", "lowLabel",
            ],
            render(el, data) {
                const t = tokens();
                const u = ui();
                const {
                    categories, months, matrix, seriesName, amountLabel,
                    visualMin, visualMax, highLabel, lowLabel,
                } = data;
                const palette = Array.isArray(data.colors) && data.colors.length
                    ? data.colors
                    : window.Chart.ui.charts(9);
                const option = Object.assign(u.baseOption(), {
                    grid: { top: 8, left: 8, right: 8, bottom: 8, containLabel: true },
                    tooltip: Object.assign(u.tooltipBase(), {
                        trigger: "item",
                        position: "top",
                        formatter: (p) => u.tooltipRows([
                            u.tooltipRow(t.chart1, amountLabel, p.value[2]),
                        ], `${categories[p.value[0]]} · ${months[p.value[1]]}`),
                    }),
                    xAxis: Object.assign(u.categoryAxis(categories), {
                        splitArea: { show: false },
                        axisLabel: { color: t.mutedForeground, fontSize: 10, fontFamily: t.fontFamily, interval: 0 },
                    }),
                    yAxis: Object.assign(u.categoryAxis(months), {
                        splitArea: { show: false },
                        axisLabel: { color: t.mutedForeground, fontSize: 10, fontFamily: t.fontFamily },
                    }),
                    visualMap: {
                        show: false,
                        min: visualMin,
                        max: visualMax,
                        inRange: { color: palette },
                    },
                    series: [{
                        name: seriesName,
                        type: "heatmap",
                        data: matrix,
                        label: {
                            show: true,
                            color: t.surface,
                            fontFamily: t.fontFamily,
                            fontSize: 10,
                            fontWeight: "bold",
                            formatter: (p) => p.value[2] == null ? "" : String(p.value[2]),
                        },
                        itemStyle: { borderColor: t.surface, borderWidth: 2, borderRadius: 2 },
                        emphasis: { itemStyle: { borderColor: t.foreground, borderWidth: 2 } },
                    }],
                });
                return window.Chart.render(el, option);
            },
        },

        candlestick: {
            id: "candlestick",
            title: "Candlestick",
            example: "Basic Candlestick",
            group: "core",
            dataKeys: [
                "labels", "ohlc", "seriesName",
                "openLabel", "closeLabel", "lowLabel", "highLabel",
            ],
            render(el, data) {
                const t = tokens();
                const u = ui();
                const { labels, ohlc, seriesName, openLabel, closeLabel, lowLabel, highLabel } = data;
                const option = Object.assign(u.baseOption(), {
                    tooltip: Object.assign(u.tooltipBase(), {
                        trigger: "axis",
                        axisPointer: {
                            type: "cross",
                            lineStyle: { color: t.border, type: "dashed" },
                            crossStyle: { color: t.border, type: "dashed" },
                            label: { backgroundColor: t.hover, color: t.foreground },
                        },
                        formatter: (params) => {
                            const p = params[0];
                            const raw = p.data || [];
                            const v = raw.length >= 4 ? raw : (p.value || []);
                            return u.tooltipRows([
                                u.tooltipRow(t.mutedForeground, openLabel, v[0]),
                                u.tooltipRow(t.mutedForeground, closeLabel, v[1]),
                                u.tooltipRow(t.chart1, lowLabel, v[2]),
                                u.tooltipRow(t.chart2, highLabel, v[3]),
                            ], labels[p.dataIndex] || p.axisValue);
                        },
                    }),
                    xAxis: u.categoryAxis(labels),
                    yAxis: Object.assign(u.valueAxis(), { scale: true }),
                    series: [{
                        name: seriesName,
                        type: "candlestick",
                        data: ohlc,
                        itemStyle: {
                            /* Gain/loss is semantic, not a categorical slot. */
                            color: t.success,
                            color0: t.destructive,
                            borderColor: t.success,
                            borderColor0: t.destructive,
                        },
                    }],
                });
                return window.Chart.render(el, option);
            },
        },
    });
})();

;





(() => {
    "use strict";

    const Chart = () => window.Chart;

    function parseHex(value) {
        const text = String(value || "").trim();
        const full = /^#([0-9a-f]{6})$/i.exec(text);
        const short = /^#([0-9a-f]{3})$/i.exec(text);
        if (full) return [0, 2, 4].map((i) => parseInt(full[1].slice(i, i + 2), 16));
        if (short) return short[1].split("").map((c) => parseInt(c + c, 16));
        return null;
    }

    function mixColor(a, b, t) {
        const left = parseHex(a), right = parseHex(b);
        if (!left || !right) return null;
        return left.map((channel, i) => Math.round(channel + (right[i] - channel) * t));
    }

    function luminance(value) {
        const rgb = parseHex(value);
        if (!rgb) return 0.5;
        const channels = rgb.map((c) => c / 255).map((c) =>
            c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
        return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
    }

    function labelColor(background, bg, foreground) {
        const perceived = luminance(background);
        const foregroundIsDark = luminance(foreground) < luminance(bg);
        const darkText = foregroundIsDark ? foreground : bg;
        const lightText = foregroundIsDark ? bg : foreground;
        return perceived > 0.4 ? darkText : lightText;
    }

    
    function regression() {
        return {
            id: "regression",
            title: "Regression",
            example: "Linear Regression",
            group: "advanced",
            dataKeys: ["points", "names"],
            render(el, data) {
                const c = Chart(), t = c.tokens, ui = c.ui;
                const d = data || {};
                const pts = Array.isArray(d.points) ? d.points : [];
                const names = Array.isArray(d.names) ? d.names : [];
                const obsName = names[0] || "";
                const fitName = names[1] || "";

                let sx = 0, sy = 0, sxx = 0, sxy = 0;
                pts.forEach(([x, y]) => { sx += x; sy += y; sxx += x * x; sxy += x * y; });
                const n = pts.length;
                const denom = n * sxx - sx * sx;
                const slope = denom ? (n * sxy - sx * sy) / denom : 0;
                const intercept = n ? (sy - slope * sx) / n : 0;
                const xs = pts.map((p) => p[0]);
                const fitted = xs.length
                    ? [Math.min(...xs), Math.max(...xs)].map((x) => [x, slope * x + intercept])
                    : [];

                const option = Object.assign(ui.baseOption(), {
                    grid: { top: 26, left: 8, right: 18, bottom: 8, containLabel: true },
                    xAxis: ui.valueAxis(),
                    yAxis: ui.valueAxis(),
                    series: [
                        {
                            name: obsName, type: "scatter", symbolSize: 9, data: pts,
                            itemStyle: { color: t.chart1 + "CC", borderColor: t.chart1, borderWidth: 1 },
                        },
                        {
                            name: fitName, type: "line", showSymbol: false, smooth: false,
                            data: fitted, z: 3,
                            lineStyle: { color: t.chart9, width: 2 }, itemStyle: { color: t.chart9 },
                        },
                    ],
                    legend: ui.legend([obsName, fitName]),
                });
                option.tooltip = Object.assign(ui.tooltipBase(), {
                    trigger: "item",
                    formatter: (p) => {
                        const fitting = p.seriesName === fitName;
                        return ui.tooltipRows([
                            ui.tooltipRow(fitting ? t.chart9 : t.chart1, fitting ? fitName : obsName, p.value[1]),
                        ], `x = ${p.value[0]}`);
                    },
                });
                return c.render(el, option);
            },
        };
    }

    
    function scatterMatrix() {
        return {
            id: "scatter-matrix",
            title: "Scatter Matrix",
            example: "Scatter Matrix",
            group: "advanced",
            dataKeys: ["points", "dimensions", "pairs"],
            render(el, data) {
                const c = Chart(), t = c.tokens, ui = c.ui;
                const d = data || {};
                const points = Array.isArray(d.points) ? d.points : [];
                const dimensions = Array.isArray(d.dimensions) ? d.dimensions : [];
                const pairs = (Array.isArray(d.pairs) ? d.pairs : []).slice(0, 3);
                const palette = window.Chart.ui.palette() || window.Chart.ui.charts(9);
                const labels = pairs.map(([xi, yi]) => `${dimensions[xi] || "X"} vs ${dimensions[yi] || "Y"}`);

                const option = Object.assign(ui.baseOption(), {
                    xAxis: ui.valueAxis(),
                    yAxis: ui.valueAxis(),
                    legend: ui.legend(labels),
                    series: pairs.map((pair, i) => ({
                        name: labels[i],
                        type: "scatter",
                        symbolSize: 7,
                        data: points.map((row) => [row[pair[0]], row[pair[1]]]),
                        itemStyle: { color: palette[i % palette.length] + "CC", borderWidth: 0 },
                    })),
                });
                option.tooltip = Object.assign(ui.tooltipBase(), {
                    trigger: "item",
                    formatter: (p) => ui.tooltipRows([
                        ui.tooltipRow(p.color, "X / Y", `${p.value[0]} / ${p.value[1]}`),
                    ], p.seriesName),
                });
                return c.render(el, option);
            },
        };
    }

    
    function correlationMatrix() {
        return {
            id: "correlation-matrix",
            title: "Correlation Matrix",
            example: "Correlation Matrix (Heatmap)",
            group: "advanced",
            dataKeys: ["dimensions", "matrix"],
            render(el, data) {
                const c = Chart(), t = c.tokens, ui = c.ui;
                const d = data || {};
                const dimensions = Array.isArray(d.dimensions) ? d.dimensions : [];
                const matrix = Array.isArray(d.matrix) ? d.matrix : [];
                const cells = [];
                matrix.forEach((row, i) => row.forEach((v, j) => {
                    const ratio = Math.max(0, Math.min(1, (Number(v) + 1) / 2));
                    const background = ratio < 0.5
                        ? mixColor(t.destructive, t.surface, ratio * 2)
                        : mixColor(t.surface, t.success, (ratio - 0.5) * 2);
                    const hex = background ? "#" + background.map((c) => c.toString(16).padStart(2, "0")).join("") : null;
                    cells.push({
                        value: [j, i, v],
                        label: { color: labelColor(hex, t.bg, t.foreground) },
                    });
                }));

                const option = Object.assign(ui.baseOption(), {
                    grid: { top: 26, left: 8, right: 12, bottom: 52, containLabel: true },
                    xAxis: ui.categoryAxis(dimensions),
                    yAxis: ui.categoryAxis(dimensions),
                    visualMap: {
                        show: false, min: -1, max: 1,
                        textStyle: { color: t.mutedForeground, fontSize: 11, fontFamily: t.fontFamily },
                        inRange: { color: [t.destructive, t.surface, t.success] },
                    },
                    series: [{
                        type: "heatmap", data: cells,
                        label: {
                            show: true, fontSize: 11, fontFamily: t.fontFamily,
                            formatter: (p) => p.value[2],
                        },
                        itemStyle: { borderColor: t.surface, borderWidth: 2 },
                        emphasis: { itemStyle: { borderColor: t.foreground, borderWidth: 2 } },
                    }],
                });
                option.tooltip = Object.assign(ui.tooltipBase(), {
                    trigger: "item",
                    formatter: (p) => ui.tooltipRows([
                        ui.tooltipRow(t.accent, "Correlation", p.value[2]),
                    ], `${dimensions[p.value[0]]} ↔ ${dimensions[p.value[1]]}`),
                });
                return c.render(el, option);
            },
        };
    }

    
    
    
    function treemap() {
        return {
            id: "treemap",
            title: "Treemap",
            example: "Basic Treemap",
            group: "advanced",
            dataKeys: ["tree"],
            render(el, data) {
                const c = Chart(), t = c.tokens, ui = c.ui;
                const tree = Array.isArray(data && data.tree) ? data.tree : [];
                const palette = window.Chart.ui.palette() || window.Chart.ui.charts(9);
                const styled = tree.map((cat, i) => Object.assign({}, cat, {
                    itemStyle: { color: palette[i % palette.length] },
                    children: (Array.isArray(cat.children) ? cat.children : []).map((ch, j) => Object.assign({}, ch, {
                        itemStyle: { color: palette[i % palette.length] + (j % 2 ? "99" : "CC") },
                    })),
                }));

                const option = Object.assign(ui.baseOption(), {
                    series: [{
                        type: "treemap", data: styled, roam: false, nodeClick: false,
                        breadcrumb: { show: false },
                        label: { show: true, color: t.surface, fontSize: 11, fontFamily: t.fontFamily, formatter: "{b}\n{c}" },
                        upperLabel: { show: true, height: 20, color: t.surface, fontSize: 11, fontFamily: t.fontFamily },
                        itemStyle: { borderColor: t.surface, borderWidth: 2, gapWidth: 2 },
                        levels: [{}, { itemStyle: { borderWidth: 2, gapWidth: 2 } }, { itemStyle: { borderWidth: 1, gapWidth: 1 } }],
                    }],
                });
                option.tooltip = Object.assign(ui.tooltipBase(), {
                    trigger: "item",
                    formatter: (p) => ui.tooltipRows([
                        ui.tooltipRow(p.color, "Amount", p.value),
                    ], p.name),
                });
                return c.render(el, option);
            },
        };
    }

    
    
    
    function sankey() {
        return {
            id: "sankey",
            title: "Sankey",
            example: "Basic Sankey",
            group: "advanced",
            dataKeys: ["nodes", "links"],
            render(el, data) {
                const c = Chart(), t = c.tokens, ui = c.ui;
                const d = data || {};
                const names = Array.isArray(d.nodes) ? d.nodes : [];
                const links = Array.isArray(d.links) ? d.links : [];
                const palette = window.Chart.ui.palette() || window.Chart.ui.charts(9);
                const nodes = names.map((name, i) => ({ name, itemStyle: { color: palette[i % palette.length] } }));

                const option = Object.assign(ui.baseOption(), {
                    series: [{
                        type: "sankey", data: nodes, links,
                        left: 8, right: 92, top: 18, bottom: 12,
                        nodeWidth: 14, nodeGap: 12, draggable: false, layoutIterations: 32,
                        label: { color: t.mutedForeground, fontSize: 11, fontFamily: t.fontFamily },
                        lineStyle: { color: "gradient", opacity: 0.35, curveness: 0.5 },
                        itemStyle: { borderWidth: 0 },
                        emphasis: { focus: "adjacency" },
                    }],
                });
                option.tooltip = Object.assign(ui.tooltipBase(), {
                    trigger: "item",
                    formatter: (p) => {
                        if (p.dataType === "edge") {
                            return ui.tooltipRows([
                                ui.tooltipRow(t.chart1, "Flow", p.data.value),
                            ], `${p.data.source} → ${p.data.target}`);
                        }
                        return ui.tooltipRows([
                            ui.tooltipRow(p.color, "Total", p.value),
                        ], p.name);
                    },
                });
                return c.render(el, option);
            },
        };
    }

    
    function funnel() {
        return {
            id: "funnel",
            title: "Funnel",
            example: "Funnel Chart",
            group: "advanced",
            dataKeys: ["steps"],
            render(el, data) {
                const c = Chart(), t = c.tokens, ui = c.ui;
                const steps = Array.isArray(data && data.steps) ? data.steps : [];
                const palette = window.Chart.ui.palette() || window.Chart.ui.charts(9);
                const values = steps.map((s) => Number(s.value) || 0);
                const max = values.length ? Math.max(...values) : 0;

                const option = Object.assign(ui.baseOption(), {
                    series: [{
                        type: "funnel", left: "6%", top: 22, bottom: 12, width: "62%",
                        min: 0, max: max || 1, minSize: "18%", maxSize: "100%",
                        sort: "descending", gap: 4, funnelAlign: "center",
                        label: {
                            show: true, position: "right", color: t.mutedForeground,
                            fontSize: 11, fontFamily: t.fontFamily, formatter: "{b}  {c}",
                        },
                        labelLine: { length: 14, lineStyle: { color: t.border } },
                        itemStyle: { borderColor: t.surface, borderWidth: 2 },
                        data: steps.map((s, i) => Object.assign({}, s, { itemStyle: { color: palette[i % palette.length] } })),
                    }],
                });
                option.tooltip = Object.assign(ui.tooltipBase(), {
                    trigger: "item",
                    formatter: (p) => ui.tooltipRows([
                        ui.tooltipRow(p.color, "Quantity", p.value),
                    ], p.name),
                });
                return c.render(el, option);
            },
        };
    }

    
    function radar() {
        return {
            id: "radar",
            title: "Radar",
            example: "Basic Radar",
            group: "advanced",
            dataKeys: ["indicators", "series"],
            render(el, data) {
                const c = Chart(), t = c.tokens, ui = c.ui;
                const d = data || {};
                const names = Array.isArray(d.indicators) ? d.indicators : [];
                const series = Array.isArray(d.series) ? d.series : [];
                const indicators = names.map((name) => ({ name }));
                const palette = window.Chart.ui.palette() || window.Chart.ui.charts(9);

                const option = Object.assign(ui.baseOption(), {
                    radar: {
                        indicator: indicators, center: ["50%", "54%"], radius: "62%", shape: "polygon",
                        axisName: { color: t.mutedForeground, fontSize: 11, fontFamily: t.fontFamily },
                        axisLine: { lineStyle: { color: t.border } },
                        splitLine: { lineStyle: { color: t.border } },
                        splitArea: { areaStyle: { color: [t.surface + "00", t.surface + "66"] } },
                    },
                    series: [{
                        type: "radar",
                        data: series.map((s, i) => {
                            const color = palette[i % palette.length];
                            return {
                                name: s.name, value: s.values,
                                itemStyle: { color },
                                lineStyle: { color, width: 2, type: i > 0 ? "dashed" : "solid" },
                                areaStyle: { color: color + (i > 0 ? "1F" : "33") },
                            };
                        }),
                    }],
                    legend: ui.legend(series.map((s) => s.name)),
                });
                option.tooltip = Object.assign(ui.tooltipBase(), {
                    trigger: "item",
                    formatter: (p) => ui.tooltipRows(
                        indicators.map((ind, i) => ui.tooltipRow(p.color, ind.name, p.value[i])),
                        p.name
                    ),
                });
                return c.render(el, option);
            },
        };
    }

    
    function gauge() {
        return {
            id: "gauge",
            title: "Gauge",
            example: "Gauge Basic Chart",
            group: "advanced",
            dataKeys: ["value", "name"],
            render(el, data) {
                const c = Chart(), t = c.tokens, ui = c.ui;
                const d = data || {};
                const value = d.value;
                const name = d.name || "";

                const option = Object.assign(ui.baseOption(), {
                    series: [{
                        type: "gauge", min: 0, max: 100, splitNumber: 10,
                        center: ["50%", "58%"], radius: "78%", startAngle: 210, endAngle: -30,
                        progress: { show: true, width: 14, roundCap: true, itemStyle: { color: t.chart1 } },
                        /* Static track tone, not an interaction state. */
                        axisLine: { lineStyle: { width: 14, color: [[1, t.bg]] } },
                        pointer: { width: 4, itemStyle: { color: t.chart1 } },
                        axisTick: { distance: -18, splitNumber: 5, lineStyle: { color: t.border, width: 1, length: 4 } },
                        splitLine: { distance: -20, length: 10, lineStyle: { color: t.border, width: 2 } },
                        axisLabel: { distance: -30, color: t.mutedForeground, fontSize: 11, fontFamily: t.fontFamily },
                        anchor: { show: true, size: 10, itemStyle: { color: t.chart1 } },
                        title: { show: true, offsetCenter: [0, "72%"], color: t.mutedForeground, fontSize: 11, fontFamily: t.fontFamily },
                        detail: { valueAnimation: true, offsetCenter: [0, "42%"], formatter: "{value}%", color: t.foreground, fontSize: 26, fontFamily: t.fontFamily },
                        data: [{ value, name }],
                    }],
                });
                option.tooltip = Object.assign(ui.tooltipBase(), {
                    trigger: "item",
                    formatter: (p) => ui.tooltipRows([
                        ui.tooltipRow(t.chart1, "Value", `${p.value}%`),
                    ], p.name),
                });
                return c.render(el, option);
            },
        };
    }

    
    
    window.ChartCatalog = window.ChartCatalog || {};
    Object.assign(window.ChartCatalog, {
        regression: regression(),
        "scatter-matrix": scatterMatrix(),
        "correlation-matrix": correlationMatrix(),
        treemap: treemap(),
        sankey: sankey(),
        funnel: funnel(),
        radar: radar(),
        gauge: gauge(),
    });
})();

;













(() => {
    "use strict";

    const EXPAND_ICON = window.Icons.expand;

    function escapeHtml(value) {
        return String(value == null ? "" : value).replace(/[&<>"']/g, (char) => ({
            "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
        })[char]);
    }

    function headerMarkup(options) {
        const h = options || {};
        const title = h.title ? `<h3 class="chart-card-title">${escapeHtml(h.title)}</h3>` : "";
        const description = h.description ? `<p class="chart-card-desc">${escapeHtml(h.description)}</p>` : "";
        const legend = h.legend ? '<div class="chart-card-legend"></div>' : "";
        const expand = h.expand
            ? `<button class="chart-card-expand btn btn-icon btn-sm" type="button" aria-label="Expand">${EXPAND_ICON}</button>`
            : "";
        if (!title && !description && !legend && !expand) return "";
        return '<header class="chart-card-header">' + title + description + legend + expand + "</header>";
    }

    function fillLegend(root, chart) {
        const slot = root.querySelector(".chart-card-legend");
        if (!slot || !chart) return;
        const option = chart.getOption();
        const explicit = Array.isArray(option.legend) && option.legend[0] &&
            Array.isArray(option.legend[0].data) && option.legend[0].data.length
            ? option.legend[0].data : null;
        const source = explicit || (Array.isArray(option.series) ? option.series
            .filter((entry) => entry && entry.name)
            .map((entry) => {
                const datum = Array.isArray(entry.data) && entry.data.find((item) =>
                    item && item.itemStyle && item.itemStyle.color);
                const color = (entry.itemStyle && entry.itemStyle.color) ||
                    (entry.lineStyle && entry.lineStyle.color) ||
                    (datum && datum.itemStyle.color) || window.Chart.tokens.chart1;
                return { name: entry.name, itemStyle: { color } };
            }) : []);
        if (!source.length) {
            slot.innerHTML = "";
            slot.hidden = true;
            return;
        }
        slot.hidden = false;
        slot.innerHTML = source.map((item) => {
            const name = typeof item === "string" ? item : item.name;
            const color = item && item.itemStyle && item.itemStyle.color || "";
            return `<button class="chart-card-legend-item" type="button" data-name="${escapeHtml(name)}" aria-pressed="true">` +
                `<i style="background:${escapeHtml(color)}"></i>${escapeHtml(name)}</button>`;
        }).join("");

        chart.setOption({ legend: { show: false, data: source.map((item) =>
            typeof item === "string" ? item : item.name) } });

        slot.onclick = (event) => {
            const button = event.target.closest(".chart-card-legend-item");
            if (!button) return;
            const on = button.getAttribute("aria-pressed") !== "true";
            button.setAttribute("aria-pressed", String(on));
            chart.dispatchAction({ type: on ? "legendSelect" : "legendUnSelect", name: button.dataset.name });
        };
    }

    function renderControls(modal, controls, options) {
        const slot = modal.querySelector(".chart-card-controls");
        if (!slot) return;
        slot.innerHTML = "";
        slot.hidden = !controls || !controls.length;
        if (slot.hidden) return;

        controls.forEach((control) => {
            const label = document.createElement("span");
            label.className = "chart-card-control-label";
            label.textContent = control.label || "";
            const values = Array.isArray(control.options) ? control.options : [];
            const current = control.value != null ? control.value : (values[0] && values[0].value);

            let field;
            if (control.type === "select") {
                field = document.createElement("select");
                field.className = "native-select";
                field.dataset.control = control.id;
                values.forEach((option) => {
                    const item = document.createElement("option");
                    item.value = option.value;
                    item.textContent = option.label != null ? option.label : option.value;
                    if (String(option.value) === String(current)) item.selected = true;
                    field.appendChild(item);
                });
            } else {
                field = document.createElement("div");
                field.className = "btn-group";
                field.setAttribute("role", "group");
                values.forEach((option) => {
                    const button = document.createElement("button");
                    button.className = "btn btn-sm btn-secondary";
                    button.type = "button";
                    button.dataset.control = control.id;
                    button.dataset.value = option.value;
                    button.setAttribute("aria-pressed", String(String(option.value) === String(current)));
                    button.textContent = option.label != null ? option.label : option.value;
                    field.appendChild(button);
                });
            }
            const wrap = document.createElement("div");
            wrap.className = "chart-card-control";
            wrap.appendChild(label);
            wrap.appendChild(field);
            slot.appendChild(wrap);
        });

        const change = (id, value, source) => {
            const detail = { control: id, value, source, options: modal._chartCardOptions || {} };
            modal.dispatchEvent(new CustomEvent("chartcardcontrolchange", { bubbles: true, detail }));
            const callback = modal._chartCardOptions && modal._chartCardOptions.onControlChange;
            if (typeof callback === "function") {
                const patch = callback(detail);
                if (patch && typeof patch === "object") update(patch);
            }
        };

        slot.onchange = (event) => {
            const field = event.target.closest("[data-control]");
            if (field && field.tagName === "SELECT") change(field.dataset.control, field.value, field);
        };
        slot.onclick = (event) => {
            const button = event.target.closest("button[data-control]");
            if (!button) return;
            slot.querySelectorAll(`button[data-control="${button.dataset.control}"]`).forEach((other) => {
                other.setAttribute("aria-pressed", String(other === button));
            });
            change(button.dataset.control, button.dataset.value, button);
        };
    }

    function paintChart(host, canvas, options) {
        try {
            const controller = window.Chart._paint(canvas, options.preset, options.data, options.colors, options.palette);
            canvas._chartCardError = null;
            if (host !== canvas) fillLegend(host, controller && controller.chart);
            return controller;
        } catch (error) {
            canvas._chartCardError = error;
            canvas.textContent = "Could not render";
            canvas.classList.add("chart-card-error");
            console.error("ChartCard:", options.preset, error);
            return null;
        }
    }

    function render(el, options) {
        if (!el) return null;
        // Replacing innerHTML detaches the old canvas; without an explicit
        // teardown its ECharts instance and ResizeObserver stay alive.
        const previousCanvas = el.querySelector(".chart-card-canvas");
        if (previousCanvas) window.Chart.destroy(previousCanvas);

        const o = options || {};
        const h = o.header || o;
        const hasCard = o.card !== false;
        const showHeader = hasCard && o.header !== false && o.header !== null;
        const fullHeader = showHeader ? headerMarkup(h) : "";
        const legendStrip = !fullHeader && h.legend
            ? '<header class="chart-card-header chart-card-legend-strip"><div class="chart-card-legend"></div></header>'
            : "";
        const header = fullHeader || legendStrip;
        el.className = hasCard ? "chart-card" + (header ? " chart-card--header" : "") : "";
        el.innerHTML = (header || "") + '<div class="chart-card-canvas"></div>';

        const canvas = el.querySelector(".chart-card-canvas");
        if (!canvas.hasAttribute("data-label") && el.dataset.label) {
            canvas.setAttribute("data-label", el.dataset.label);
        }
        const controller = paintChart(el, canvas, o);
        const error = canvas._chartCardError || null;
        const expandButton = el.querySelector(".chart-card-expand");

        const openOptions = () => ({
            preset: o.preset,
            data: o.data,
            title: h.title,
            description: h.description,
            colors: o.colors,
            controls: h.controls,
            onControlChange: h.onControlChange,
            trigger: expandButton || el,
        });

        if (expandButton) {
            expandButton.addEventListener("click", () => open(openOptions()));
        }

        return {
            element: el,
            canvas,
            chart: controller && controller.chart,
            error,
            update(next) { if (controller && controller.update) controller.update(next); },
            resize() { if (controller && controller.resize) controller.resize(); },
            open() { open(openOptions()); },
            close() { close(); },
            destroy() { window.Chart.destroy(canvas); },
        };
    }

    function getModal() {
        let modal = document.getElementById("chart-card-modal");
        if (!modal) {
            const wrapper = document.createElement("div");
            wrapper.innerHTML =
                '<div id="chart-card-modal" class="chart-card-modal" data-modal hidden>' +
                '<div class="chart-card-modal-panel" role="dialog" aria-modal="true" aria-labelledby="chart-card-modal-title">' +
                '<header class="chart-card-header">' +
                '<h3 class="chart-card-title" id="chart-card-modal-title"></h3><p class="chart-card-desc"></p>' +
                '<div class="chart-card-legend"></div>' +
                '<div class="chart-card-controls"></div></header>' +
                '<div class="chart-card-canvas"></div></div></div>';
            modal = wrapper.firstElementChild;
            modal.querySelector(".chart-card-header").insertAdjacentHTML(
                "beforeend",
                '<button class="btn btn-icon btn-sm" type="button" data-modal-close aria-label="Close"><span data-icon="x"></span></button>'
            );
            document.body.appendChild(modal);
            window.Icons.hydrate(modal);
            window.Modal.init(modal);
            modal.hidden = true;
        }
        return modal;
    }

    function open(options) {
        const o = Object.assign({}, options || {});
        const modal = getModal();
        close();
        modal._chartCardOptions = o;
        modal.querySelector(".chart-card-title").textContent = o.title || "";
        modal.querySelector(".chart-card-desc").textContent = o.description || "";
        window.Modal.open(modal, o.trigger);

        const canvas = modal.querySelector(".chart-card-canvas");
        paintChart(modal, canvas, o);
        renderControls(modal, o.controls, o);
    }

    function update(patch) {
        const modal = document.getElementById("chart-card-modal");
        if (!modal || modal.hidden || !patch) return;
        const next = Object.assign({}, modal._chartCardOptions || {}, patch);
        modal._chartCardOptions = next;
        modal.querySelector(".chart-card-title").textContent = next.title || "";
        modal.querySelector(".chart-card-desc").textContent = next.description || "";

        const canvas = modal.querySelector(".chart-card-canvas");
        window.Chart.destroy(canvas);
        canvas.classList.remove("chart-card-error");
        paintChart(modal, canvas, next);
        if ("controls" in patch) renderControls(modal, next.controls, next);
    }

    function close() {
        const modal = document.getElementById("chart-card-modal");
        if (!modal) return;
        window.Chart.destroy(modal.querySelector(".chart-card-canvas"));
        window.Modal.close(modal);
    }

    window.ChartCard = { render, open, close, update };
})();

;
/* Ambient background — el código exacto del hero provisto.
   Envuelto en un IIFE y con el canvas buscado dentro del host (en lugar de
   document.getElementById) para poder montar varias instancias. GLSL,
   uniforms, fases, velocidad, radio y cuadrícula quedan como los enviaste. */
(() => {
  "use strict";

  /* ================= Shader (GLSL literal del sitio original) ================= */
  const VERT = `#version 300 es
in vec4 a_position;
void main() { gl_Position = a_position; }`;

  const FRAG = `#version 300 es
precision mediump float;

uniform vec2 u_loop1, u_loop2, u_loop3, u_loop4;
uniform float u_pixelRatio;
uniform vec2 u_resolution;
uniform float u_scale;
uniform float u_rotation;
uniform vec4 u_color1;
uniform vec4 u_color2;
uniform vec4 u_color3;
uniform vec4 u_color4;
uniform vec4 u_color5;
uniform vec4 u_color6;
uniform float u_colorCount;
uniform float u_grain;
uniform float u_proportion;
uniform float u_softness;
uniform float u_shape;
uniform float u_shapeScale;
uniform float u_distortion;
uniform float u_swirl;
uniform float u_swirlIterations;
uniform vec2 u_offset;

out vec4 fragColor;

#define TWO_PI 6.28318530718
#define PI 3.14159265358979323846

vec2 rotate(vec2 uv, float th) {
  return mat2(cos(th), sin(th), -sin(th), cos(th)) * uv;
}

float random(vec2 st) {
  return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
}

float noise(vec2 st) {
  vec2 i = floor(st);
  vec2 f = fract(st);
  float a = random(i);
  float b = random(i + vec2(1.0, 0.0));
  float c = random(i + vec2(0.0, 1.0));
  float d = random(i + vec2(1.0, 1.0));
  vec2 u = f * f * (3.0 - 2.0 * f);
  float x1 = mix(a, b, u.x);
  float x2 = mix(c, d, u.x);
  return mix(x1, x2, u.y);
}

vec3 blend_multi(float mixer, float softness) {
  float edge = 1.0 - softness;
  vec3 col = u_color1.rgb;
  if (u_colorCount > 1.5) {
    float r1 = smoothstep(0.0 + 0.35 * edge, 0.7 - 0.35 * edge, mixer);
    col = mix(col, u_color2.rgb, r1);
  }
  if (u_colorCount > 2.5) {
    float r2 = smoothstep(0.3 + 0.35 * edge, 1.0 - 0.35 * edge, mixer);
    col = mix(col, u_color3.rgb, r2);
  }
  if (u_colorCount > 3.5) {
    col = mix(col, u_color4.rgb, smoothstep(0.4, 0.75, mixer));
  }
  if (u_colorCount > 4.5) {
    col = mix(col, u_color5.rgb, smoothstep(0.55, 0.85, mixer));
  }
  if (u_colorCount > 5.5) {
    col = mix(col, u_color6.rgb, smoothstep(0.7, 0.95, mixer));
  }
  return col;
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution.xy;
  float noise_scale = .0005 + .006 * u_scale;
  uv -= .5;
  uv *= (noise_scale * u_resolution);
  uv = rotate(uv, u_rotation * .5 * PI);
  uv /= u_pixelRatio;
  uv += .5;
  uv += u_offset;

  float n1 = noise(uv + u_loop1);
  float n2 = noise(uv * 2. - u_loop2);
  float angle = n1 * TWO_PI;
  uv.x += 4. * u_distortion * n2 * cos(angle);
  uv.y += 4. * u_distortion * n2 * sin(angle);

  float iterations_number = ceil(clamp(u_swirlIterations, 1., 30.));
  for (float i = 1.; i <= 30.0; i++) {
    if (i > iterations_number) break;
    uv.x += clamp(u_swirl, 0., 2.) / i * (u_loop3.y * cos(i * 1.5 * uv.y) - u_loop3.x * sin(i * 1.5 * uv.y));
    uv.y += clamp(u_swirl, 0., 2.) / i * (u_loop3.y * cos(i * uv.x) - u_loop3.x * sin(i * uv.x));
  }

  float proportion = clamp(u_proportion, 0., 1.);
  float shape = 0.;
  float mixer = 0.;
  if (u_shape < .5) {
    vec2 checks_shape_uv = uv * (.5 + 3.5 * u_shapeScale);
    shape = .5 + .5 * sin(checks_shape_uv.x) * cos(checks_shape_uv.y);
    mixer = shape + .48 * sign(proportion - .5) * pow(abs(proportion - .5), .5);
  } else if (u_shape < 1.5) {
    vec2 stripes_shape_uv = uv * (.25 + 3. * u_shapeScale);
    float f = fract(stripes_shape_uv.y);
    shape = smoothstep(.0, .55, f) * smoothstep(1., .45, f);
    mixer = shape + .48 * sign(proportion - .5) * pow(abs(proportion - .5), .5);
  } else {
    float sh = 1. - uv.y;
    sh -= .5;
    sh /= (noise_scale * u_resolution.y);
    sh += .5;
    float shape_scaling = .2 * (1. - u_shapeScale);
    shape = smoothstep(.45 - shape_scaling, .55 + shape_scaling, sh + .3 * (proportion - .5));
    mixer = shape;
  }

  vec3 col = blend_multi(mixer, clamp(u_softness, 0., 1.));
  fragColor = vec4(col, 1.0);

  if (u_grain > 0.0) {
    float g = random(gl_FragCoord.xy + u_loop3 * 100.0);
    fragColor.rgb += (g - 0.5) * u_grain;
  }
}`;

  /* ================= Uniforms capturados del sitio ================= */
  const U = {
    u_grain: 0,
    u_distortion: 0.2,
    u_rotation: -0.0555555559694767,
    u_offset: [0, 0.65],
    u_colorCount: 3,
    u_swirl: 0.24,
    u_shapeScale: 0.1,
    u_softness: 1,
    u_proportion: 0.5,
    u_scale: 0.5,
    u_shape: 0,           // 0 = checks
    u_swirlIterations: 8,
    u_color1: [0.5411765, 0.6392157, 0.8392157, 1],  // #8AA3D6
    u_color2: [1, 1, 1, 1],
    u_color3: [1, 1, 1, 1],
    u_color4: [0, 0, 0, 1],
    u_color5: [0, 0, 0, 1],
    u_color6: [0, 0, 0, 1],
  };

  /* Fase inicial capturada (el frame en t=0 coincide con tu captura) */
  const L1 = [0.5018723, 8.7957001];
  const L2 = [1.0738161, 8.8803482];
  const PHI3 = Math.atan2(0.492730975, 0.870181679);
  const SPEED = 0.35;   // rad/s. Sube/baja para acelerar o frenar la animación
  const R = 0.6;        // radio del recorrido del ruido (aproximado)

  const reduced = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ================= Shader ================= */
  function mountShader(host) {
    const canvas = host.querySelector('canvas');
    const gl = canvas.getContext('webgl2', { antialias: false });
    if (!gl) { console.warn('WebGL2 no disponible: se muestra el degradado CSS.'); return null; }

    const compile = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
      return s;
    };
    const prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'a_position');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const L = {};
    const uni = n => (L[n] ??= gl.getUniformLocation(prog, n));
    const set = (n, v) => {
      const l = uni(n);
      if (!l) return;
      if (typeof v === 'number') gl.uniform1f(l, v);
      else if (v.length === 2) gl.uniform2fv(l, v);
      else gl.uniform4fv(l, v);
    };
    for (const k in U) set(k, U[k]);

    function resize() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * dpr));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
      set('u_resolution', [canvas.width, canvas.height]);
      set('u_pixelRatio', dpr);
    }

    function draw(sec) {
      const t = sec * SPEED;
      set('u_loop1', [L1[0] + R * (Math.cos(t) - 1), L1[1] + R * Math.sin(t)]);
      set('u_loop2', [L2[0] + R * (Math.cos(t) - 1), L2[1] + R * Math.sin(t)]);
      set('u_loop3', [Math.sin(PHI3 + t), Math.cos(PHI3 + t)]);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    let raf = 0;
    const loop = ms => { draw(ms / 1000); raf = requestAnimationFrame(loop); };
    const start = () => { if (!raf && !reduced()) raf = requestAnimationFrame(loop); };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };

    const observer = new ResizeObserver(() => { resize(); if (reduced() || !raf) draw(0); });
    observer.observe(canvas);
    document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
    resize();
    draw(0);
    start();

    return {
      canvas,
      draw,
      setMotion() { reduced() ? (stop(), draw(0)) : start(); },
      destroy() {
        stop();
        observer.disconnect();
        gl.deleteBuffer(buf);
        gl.deleteProgram(prog);
      },
    };
  }

  /* ================= Cuadrícula (canvas 2D) ================= */
  function mountGrid(host) {
    const GRID = { color: '60, 100, 160', spacing: 90, lineOpacity: 0.1, dotOpacity: 0.04 };
    const canvases = host.querySelectorAll('canvas');
    const canvas = canvases[canvases.length - 1];
    const ctx = canvas.getContext('2d');

    function drawGrid() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      const w = canvas.clientWidth, h = canvas.clientHeight, n = GRID.spacing;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const cols = Math.ceil(w / n) + 1, rows = Math.ceil(h / n) + 1;
      const ox = (w - (cols - 1) * n) / 2, oy = (h - (rows - 1) * n) / 2;
      const pts = [];
      for (let r = 0; r < rows; r++)
        for (let c = 0; c < cols; c++) pts.push({ x: ox + c * n, y: oy + r * n });

      ctx.strokeStyle = `rgba(${GRID.color}, ${GRID.lineOpacity})`;
      ctx.lineWidth = 0.5;
      const seg = (a, b) => {
        const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
        if (d <= 20) return;
        const ux = dx / d * 10, uy = dy / d * 10;
        ctx.beginPath(); ctx.moveTo(a.x + ux, a.y + uy); ctx.lineTo(b.x - ux, b.y - uy); ctx.stroke();
      };
      for (let r = 0; r < rows; r++)
        for (let c = 0; c < cols - 1; c++) seg(pts[r * cols + c], pts[r * cols + c + 1]);
      for (let c = 0; c < cols; c++)
        for (let r = 0; r < rows - 1; r++) seg(pts[r * cols + c], pts[(r + 1) * cols + c]);

      ctx.fillStyle = `rgba(${GRID.color}, ${GRID.dotOpacity})`;
      for (const p of pts) { ctx.beginPath(); ctx.arc(p.x, p.y, 1.8, 0, Math.PI * 2); ctx.fill(); }
    }
    const onResize = () => drawGrid();
    window.addEventListener('resize', onResize);
    drawGrid();
    return { drawGrid, destroy() { window.removeEventListener('resize', onResize); } };
  }

  /* ================= Adapter mínimo como componente ================= */
  function render(element) {
    if (!element) return null;
    destroy(element);

    if (!element.classList.contains('hero')) element.classList.add('hero');
    element.classList.add('ambient-background');
    element.setAttribute('aria-label', 'Ambient background');

    let layers = element.querySelectorAll(':scope > .layer');
    if (!layers.length) {
      element.innerHTML =
        '<div class="layer" id="shader"><canvas id="shaderCanvas" aria-hidden="true"></canvas></div>' +
        '<div class="layer" id="grid"><canvas id="gridCanvas" aria-hidden="true"></canvas></div>' +
        (element.innerHTML || '<div class="content"><h1>Tu contenido aquí</h1></div>');
      layers = element.querySelectorAll(':scope > .layer');
    }

    const shaderCanvas = layers[0].querySelector('canvas');
    shaderCanvas.id = 'shaderCanvas';
    shaderCanvas.setAttribute('aria-hidden', 'true');
    if (layers[1]) {
      const gridCanvas = layers[1].querySelector('canvas') || document.createElement('canvas');
      if (!gridCanvas.parentNode) layers[1].appendChild(gridCanvas);
      gridCanvas.id = 'gridCanvas';
      gridCanvas.setAttribute('aria-hidden', 'true');
    }

    let resolveReady;
    const ready = new Promise((resolve) => { resolveReady = resolve; });
    const state = {
      element,
      shader: mountShader(element),
      grid: layers[1] ? mountGrid(element) : null,
      ready,
      readyResolve: resolveReady,
      motionQuery: null,
      motionListener: null,
      destroyed: false,
    };
    element._ambientBackground = state;

    state.motionListener = () => state.shader && state.shader.setMotion();
    if (window.matchMedia) {
      state.motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      state.motionQuery.addEventListener?.('change', state.motionListener);
    }
    resolveReady(Boolean(state.shader));

    return {
      element,
      ready,
      get canvas() { return state.shader && state.shader.canvas; },
      destroy() { destroy(element); },
    };
  }

  function create() {
    const element = document.createElement('section');
    return render(element);
  }

  function destroy(element) {
    const state = element && element._ambientBackground;
    if (!state) return;
    state.destroyed = true;
    if (state.shader) state.shader.destroy();
    if (state.grid) state.grid.destroy();
    if (state.motionQuery) state.motionQuery.removeEventListener?.('change', state.motionListener);
    if (state.readyResolve) state.readyResolve(false);
    element._ambientBackground = null;
  }

  function setFullscreen(element, active) {
    if (!element) return false;
    const next = active === undefined ? !element.classList.contains('hero--fullscreen') : Boolean(active);
    element.classList.toggle('hero--fullscreen', next);

    let control = element.querySelector('.hero-exit');
    if (next && !control) {
      control = document.createElement('button');
      control.type = 'button';
      control.className = 'btn btn-icon hero-exit';
      control.textContent = '✕';
      control.setAttribute('aria-label', 'Exit fullscreen');
      control.addEventListener('click', () => setFullscreen(element, false));
      element.appendChild(control);
    } else if (!next && control) {
      control.remove();
    }
    document.querySelectorAll('[data-ambient-fullscreen]').forEach((trigger) => {
      if (trigger.dataset.ambientFullscreen === element.id) trigger.setAttribute('aria-pressed', String(next));
    });
    return next;
  }

  function bindTriggers(root = document) {
    const triggers = [];
    if (root.matches && root.matches('[data-ambient-fullscreen]')) triggers.push(root);
    if (root.querySelectorAll) triggers.push(...root.querySelectorAll('[data-ambient-fullscreen]'));
    triggers.forEach((trigger) => {
      if (trigger.dataset.ambientFullscreenBound) return;
      trigger.dataset.ambientFullscreenBound = 'true';
      trigger.setAttribute('aria-pressed', 'false');
      trigger.addEventListener('click', () => {
        const target = document.getElementById(trigger.dataset.ambientFullscreen);
        if (target) setFullscreen(target);
      });
    });
  }

  let escapeBound = false;
  function bindEscape() {
    if (escapeBound) return;
    escapeBound = true;
    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape') return;
      const active = document.querySelector('.hero--fullscreen');
      if (active) setFullscreen(active, false);
    });
  }

  function init(root = document) {
    const hosts = [];
    if (root.matches && (root.matches('[data-ambient-background]') || root.matches('.hero'))) hosts.push(root);
    if (root.querySelectorAll) hosts.push(...root.querySelectorAll('[data-ambient-background], .hero'));
    const unique = [...new Set(hosts)];
    unique.forEach((host) => { if (!host._ambientBackground) render(host); });
    bindTriggers(root);
    bindEscape();
    return unique.length;
  }

  window.AmbientBackground = {
    render,
    create,
    init,
    destroy,
    fullscreen: setFullscreen,
    shader: { vertex: VERT, fragment: FRAG },
    uniforms: U,
    loops: { L1, L2, PHI3, SPEED, R },
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => init());
  } else {
    init();
  }
})();

