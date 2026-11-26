(() => {
    "use strict";

    type Locale = "en" | "es";
    type DateInput = Date | string | null | undefined;
    type DateRange = { start: Date | null; end: Date | null };
    type CalendarState = {
        view: Date;
        selected: DateRange;
        hover: Date | null;
        focusDate: Date | null;
    };
    type CalendarSettings = {
        locale?: string;
        weekStart?: number;
        mode?: string;
        min?: DateInput;
        max?: DateInput;
        label?: string;
        onSelect?: (value: Date | null) => void;
        onNavigate?: (view: Date) => void;
        onHover?: (value: Date | null) => void;
        onFocusMove?: (value: Date) => void;
    };
    type CalendarController = {
        element: HTMLDivElement;
        render(props?: Partial<CalendarState>): void;
        preview(props: Partial<CalendarState>): void;
        moveFocus(value: Date): void;
        getView(): Date;
    };
    type CalendarHost = HTMLElement & {
        dataset: DOMStringMap & { calendarReady?: string };
        _calendar: CalendarController & { value: Date | null };
    };
    type IconSet = { chevronLeft: string; chevronRight: string };
    type SelectAPI = { init(root?: ParentNode): void };

    const findAll = (
        root: ParentNode & { matches?: (selector: string) => boolean },
        selector: string,
    ): Element[] => [
        ...(root.matches && root.matches(selector) ? [root as unknown as Element] : []),
        ...root.querySelectorAll(selector),
    ];

    const MONTHS: Record<Locale, string[]> = {
        en: [
            "January", "February", "March", "April", "May", "June",
            "July", "August", "September", "October", "November", "December",
        ],
        es: [
            "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
            "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
        ],
    };

    const WEEKDAYS: Record<Locale, string[]> = {
        en: ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"],
        es: ["Do", "Lu", "Ma", "Mi", "Ju", "Vi", "Sá"],
    };

    const pad = (value: number): string => String(value).padStart(2, "0");

    const key = (date: Date): string =>
        `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

    const parseKey = (value: DateInput): Date | null => {
        if (value instanceof Date) return clone(value);
        if (typeof value !== "string") return null;
        const parts = value.split("-").map(Number);
        if (parts.length !== 3 || parts.some((part) => !Number.isFinite(part))) return null;
        const date = new Date(parts[0], parts[1] - 1, parts[2]);
        return key(date) === value ? date : null;
    };

    const clone = (date: Date): Date => new Date(date.getFullYear(), date.getMonth(), date.getDate());

    const today = (): Date => clone(new Date());

    const addDays = (date: Date, amount: number): Date =>
        new Date(date.getFullYear(), date.getMonth(), date.getDate() + amount);

    const addMonths = (date: Date, amount: number): Date =>
        new Date(date.getFullYear(), date.getMonth() + amount, 1);

    const compare = (a: Date, b: Date): number => key(a).localeCompare(key(b));

    const daysInMonth = (year: number, month: number): number => new Date(year, month + 1, 0).getDate();

    const date = { pad, key, parseKey, clone, today, addDays, addMonths, compare, daysInMonth };

    const rotate = <T>(list: T[], offset: number): T[] => list.slice(offset).concat(list.slice(0, offset));

    const escapeHtml = (value: string): string =>
        String(value).replace(/[&<>"']/g, (char) => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;",
        } as Record<string, string>)[char]);

    const ICONS = {
        previous: (window as unknown as Window & { Icons: IconSet }).Icons.chevronLeft,
        next: (window as unknown as Window & { Icons: IconSet }).Icons.chevronRight,
    };

    function mount(container: HTMLElement, settings?: CalendarSettings): CalendarController {
        const options: Required<CalendarSettings> = Object.assign(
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

        let state: CalendarState = {
            view: date.today(),
            selected: { start: null, end: null },
            hover: null,
            focusDate: null,
        };

        element.addEventListener("click", (event) => {
            const nav = (event.target as Element).closest<HTMLElement>("[data-nav]");
            if (nav) {
                const step = nav.dataset.nav === "next" ? 1 : -1;
                options.onNavigate(date.addMonths(state.view, step));
                return;
            }
            const day = (event.target as Element).closest<HTMLButtonElement>(".calendar-day");
            if (day && !day.disabled) options.onSelect(date.parseKey(day.dataset.date));
        });

        element.addEventListener("selectchange", (event) => {
            const select = (event.target as Element).closest<HTMLElement>("[data-caption-select]");
            if (!select) return;
            const detail = (event as CustomEvent<{ value: string }>).detail;
            const value = Number(detail.value);
            if (select.dataset.captionSelect === "month") {
                options.onNavigate(new Date(state.view.getFullYear(), value, 1));
            } else {
                options.onNavigate(new Date(value, state.view.getMonth(), 1));
            }
        });

        element.addEventListener("pointerover", (event) => {
            const day = (event.target as Element).closest<HTMLButtonElement>(".calendar-day");
            if (day && !day.disabled) options.onHover(date.parseKey(day.dataset.date));
        });

        element.addEventListener("pointerleave", () => options.onHover(null));

        element.addEventListener("keydown", (event) => {
            const day = (event.target as Element).closest<HTMLButtonElement>(".calendar-day");
            if (!day) return;
            const current = date.parseKey(day.dataset.date) as Date;
            const offset = (current.getDay() - options.weekStart + 7) % 7;
            let next: Date | null = null;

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

        function rangeFor(selection: DateRange, hover: Date | null): DateRange {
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

        function preview(props: Partial<CalendarState>): void {
            state = Object.assign({}, state, props);
            const { start, end } = rangeFor(state.selected || { start: null, end: null }, state.hover);
            const startKey = start && date.key(start);
            const endKey = end && date.key(end);

            element.querySelectorAll<HTMLButtonElement>(".calendar-day").forEach((cell) => {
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

        function moveFocus(value: Date): void {
            state.focusDate = value;
            const focusKey = date.key(value);
            const target: { cell: HTMLButtonElement | null } = { cell: null };
            element.querySelectorAll<HTMLButtonElement>(".calendar-day").forEach((cell) => {
                const active = cell.dataset.date === focusKey;
                cell.tabIndex = active ? 0 : -1;
                if (active) target.cell = cell;
            });
            if (target.cell && element.contains(document.activeElement)) target.cell.focus();
        }

        function render(props?: Partial<CalendarState>): void {
            const hadFocus = element.contains(document.activeElement);
            state = Object.assign({}, state, props);

            const view = state.view;
            const year = view.getFullYear();
            const month = view.getMonth();
            const requested = options.locale as Locale;
            const locale = MONTHS[requested] ? requested : "en";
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

            const selectWindow = window as unknown as Window & { Select?: SelectAPI };
            if (selectWindow.Select) selectWindow.Select.init(element);

            if (hadFocus && state.focusDate) {
                const cell = element.querySelector<HTMLElement>(`[data-date="${date.key(state.focusDate)}"]`);
                if (cell) cell.focus();
            }
        }

        function renderCaption(year: number, month: number, months: string[], locale: Locale): string {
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

    function init(root: ParentNode = document): void {
        findAll(root, "[data-calendar]").forEach((node) => {
            const host = node as CalendarHost;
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
                    const selectedDate = selected as Date;
                    controller.render({
                        view: new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1),
                        selected: { start: selectedDate, end: selectedDate },
                        focusDate: selectedDate,
                    });
                    host.dispatchEvent(
                        new CustomEvent("calendarchange", {
                            detail: { value: date.key(selectedDate) },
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

    type CalendarAPI = {
        date: typeof date;
        mount: typeof mount;
        init: typeof init;
        months: typeof MONTHS;
        weekdays: typeof WEEKDAYS;
    };

    (window as unknown as Window & { Calendar: CalendarAPI }).Calendar = { date, mount, init, months: MONTHS, weekdays: WEEKDAYS };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();
