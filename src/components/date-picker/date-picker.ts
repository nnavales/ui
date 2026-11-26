(() => {
    "use strict";

    type Locale = "en" | "es";
    type DateInput = string | Date | null | undefined;

    type CalendarDate = {
        pad(value: number): string;
        key(value: Date): string;
        parseKey(value: DateInput): Date | null;
        clone(value: Date): Date;
        today(): Date;
        addDays(value: Date, amount: number): Date;
        addMonths(value: Date, amount: number): Date;
        compare(a: Date, b: Date): number;
        daysInMonth(year: number, month: number): number;
    };

    type Selection = { start: Date | null; end: Date | null };

    type CalendarController = {
        element: HTMLElement;
        render(props: {
            view?: Date;
            selected?: Selection;
            hover?: Date | null;
            focusDate?: Date | null;
        }): void;
        preview(props: { selected?: Selection; hover?: Date | null }): void;
        moveFocus(value: Date): void;
        getView(): Date;
    };

    type CalendarSettings = {
        locale: Locale;
        mode: "single" | "range";
        min: Date | null;
        max: Date | null;
        weekStart: number;
        label: string;
        onSelect(value: Date): void;
        onNavigate(view: Date): void;
        onHover(value: Date | null): void;
        onFocusMove(value: Date): void;
    };

    type CalendarAPI = {
        date: CalendarDate;
        months: Record<Locale, string[]>;
        mount(container: Element, settings: CalendarSettings): CalendarController;
        init(root?: ParentNode): void;
    };

    type IconsAPI = {
        create(name: string, className?: string): HTMLElement;
    };

    type PopoverController = {
        open(): void;
        close(): void;
    };

    type PickerState = {
        trigger: HTMLElement;
        content: HTMLElement;
        valueElement: Element | null;
        locale: Locale;
        mode: "single" | "range";
        format: string;
        start: Date | null;
        end: Date | null;
        view: Date;
        focusDate: Date | null;
        hover: Date | null;
        activePreset: string | null;
        presetButtons: HTMLElement[];
        calendar: CalendarController | null;
    };

    type PickerHost = HTMLElement & {
        _datePicker: PickerState;
        _popover?: PopoverController;
    };

    type Preset = {
        id: string;
        en: string;
        es: string;
        get(today: Date): [Date, Date];
    };

    type ValueInput = DateInput | { start?: DateInput; end?: DateInput };

    type PickerValue = {
        start: string | null;
        end: string | null;
        value: string;
    };

    type DatePickerAPI = {
        init(root?: ParentNode): void;
        open(host: PickerHost | null | undefined): void;
        close(host: PickerHost | null | undefined): void;
        getValue(host: PickerHost): PickerValue;
        setValue(host: PickerHost, input: ValueInput): void;
        format(value: Date | null | undefined, pattern: string, locale: Locale): string;
    };

    type ExtendedWindow = Window & {
        Calendar: CalendarAPI;
        Icons?: IconsAPI;
        DatePicker: DatePickerAPI;
    };

    const findAll = (
        root: ParentNode & { matches?: (selector: string) => boolean },
        selector: string,
    ): Element[] => [
        ...(root.matches && root.matches(selector) ? [root as unknown as Element] : []),
        ...root.querySelectorAll(selector),
    ];

    const win = window as unknown as ExtendedWindow;

    let date: CalendarDate;
    let months: Record<Locale, string[]>;
    let uid = 0;

    function ensureCalendar(): boolean {
        if (date && months) return true;
        const calendar = win.Calendar;
        if (!calendar) return false;
        date = calendar.date;
        months = calendar.months;
        return true;
    }

    const PRESETS: Preset[] = [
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

    const ordinal = (value: number): string => {
        const mod100 = value % 100;
        if (mod100 >= 11 && mod100 <= 13) return `${value}th`;
        if (value % 10 === 1) return `${value}st`;
        if (value % 10 === 2) return `${value}nd`;
        if (value % 10 === 3) return `${value}rd`;
        return `${value}th`;
    };

    function format(value: Date | null | undefined, pattern: string, locale: Locale): string {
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

        const replacements: Record<string, string> = {
            yyyy: String(year),
            MMMM: names[month],
            MMM: short,
            MM: date.pad(month + 1),
            dd: date.pad(day),
            d: String(day),
        };
        return pattern.replace(/yyyy|MMMM|MMM|MM|dd|d/g, (token) => replacements[token]);
    }

    function close(host: PickerHost | null | undefined): void {
        const state = host && host._datePicker;
        if (!host || !state || !host.hasAttribute("data-open")) return;
        const hadFocus = state.content.contains(document.activeElement);
        if (host._popover) host._popover.close();
        else {
            host.removeAttribute("data-open");
            state.trigger.setAttribute("aria-expanded", "false");
        }
        if (hadFocus) state.trigger.focus();
    }

    function open(host: PickerHost | null | undefined): void {
        if (!host || !host._datePicker || host.hasAttribute("data-open")) return;
        if (host._popover) host._popover.open();
        else {
            const state = host._datePicker;
            host.setAttribute("data-open", "");
            state.trigger.setAttribute("aria-expanded", "true");
        }
    }

    function readValue(host: PickerHost): PickerValue {
        const state = host._datePicker;
        return {
            start: state.start ? date.key(state.start) : null,
            end: state.end ? date.key(state.end) : null,
            value: display(host),
        };
    }

    function display(host: PickerHost): string {
        const state = host._datePicker;
        if (!state.start) return "";
        const first = format(state.start, state.format, state.locale);
        if (state.mode === "range") {
            const second = state.end ? format(state.end, state.format, state.locale) : "...";
            return `${first} - ${second}`;
        }
        return first;
    }

    function render(host: PickerHost): void {
        const state = host._datePicker;
        const text = display(host);

        if (state.valueElement) state.valueElement.textContent = text;
        const baseLabel = host.dataset.label || "Choose a date";
        state.trigger.setAttribute("aria-label", text ? `${baseLabel}: ${text}` : baseLabel);

        state.calendar?.render({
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

    function emit(host: PickerHost): void {
        host.dispatchEvent(
            new CustomEvent("datepickerchange", { detail: readValue(host), bubbles: true })
        );
    }

    function change(host: PickerHost): void {
        render(host);
        emit(host);
    }

    function select(host: PickerHost, value: Date): void {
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

    function setValue(host: PickerHost, input: ValueInput): void {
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

    function init(root: ParentNode = document): void {
        if (!ensureCalendar()) {
            console.warn("DatePicker: window.Calendar is required; load calendar.js first.");
            return;
        }
        findAll(root, "[data-date-picker]").forEach((node) => {
            const host = node as PickerHost;
            if (host._datePicker) return;

            const trigger = host.querySelector<HTMLElement>("[data-picker-trigger]");
            if (trigger && win.Icons) {
                if (!trigger.querySelector(".date-picker-icon") &&
                    !trigger.querySelector("svg rect")) {
                    trigger.prepend(win.Icons.create("calendar", "date-picker-icon"));
                }
                trigger.querySelectorAll("svg").forEach((svg) => {
                    if (!svg.closest(".date-picker-icon")) svg.remove();
                });
                if (!trigger.querySelector(".date-picker-chevron")) {
                    trigger.appendChild(win.Icons.create("chevronDown", "date-picker-chevron"));
                }
            }
            const content = host.querySelector<HTMLElement>("[data-picker-content]");
            const calendarSlot = host.querySelector<HTMLElement>("[data-picker-calendar]");
            if (!trigger || !content || !calendarSlot) return;

            const secondary = host.classList.contains("date-picker-secondary");
            if (secondary) calendarSlot.classList.add("calendar-basic-secondary");

            if (!host.id) host.id = `date-picker-${++uid}`;

            const locale: Locale = host.dataset.locale === "es" ? "es" : "en";
            const mode: "single" | "range" = host.dataset.mode === "range" ? "range" : "single";
            const min = date.parseKey(host.dataset.min);
            const max = date.parseKey(host.dataset.max);
            const initial = date.parseKey(host.dataset.value) || date.parseKey(host.dataset.start);
            const valueElement = host.querySelector<HTMLElement>("[data-picker-value]");
            const presetsSlot = host.querySelector<HTMLElement>("[data-picker-presets]");
            const state: PickerState = {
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

            state.calendar = win.Calendar.mount(calendarSlot, {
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
                    state.calendar?.preview({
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
                        state.calendar?.moveFocus(value);
                    }
                },
            });

            if (presetsSlot && host.hasAttribute("data-presets")) {
                presetsSlot.innerHTML = PRESETS.map(
                    (preset) =>
                        `<button class="date-picker-preset" type="button" data-preset="${preset.id}">${preset[locale]}</button>`
                ).join("");
                state.presetButtons = Array.from(presetsSlot.querySelectorAll<HTMLElement>("[data-preset]"));
                presetsSlot.addEventListener("click", (event) => {
                    const button = (event.target as Element).closest<HTMLElement>("[data-preset]");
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

    win.DatePicker = { init, open, close, getValue: readValue, setValue, format };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => init());
    } else {
        init();
    }
})();
