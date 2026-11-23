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
            time: state.time,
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
        return state.time ? `${first}, ${state.time}` : first;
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

        if (state.timeInput) state.timeInput.value = state.time;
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
            if (typeof input.time === "string") state.time = input.time;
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
            const footer = host.querySelector("[data-picker-footer]");
            const state = {
                trigger,
                content,
                valueElement,
                locale,
                mode,
                format: host.dataset.format || "PPP",
                time: host.dataset.timeValue || "",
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
                timeInput: null,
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

            if (footer) {
                footer.replaceChildren();
                state.timeInput = null;
                if (host.hasAttribute("data-time")) {
                    const row = document.createElement("div");
                    row.className = "date-picker-row";
                    const label = document.createElement("label");
                    label.className = "date-picker-label";
                    label.textContent = locale === "es" ? "Hora" : "Time";
                    const input = document.createElement("input");
                    input.className = secondary ? "input input-secondary" : "input";
                    input.type = "time";
                    input.id = `${host.id}-time`;
                    label.htmlFor = input.id;
                    input.value = state.time;
                    row.append(label, input);
                    footer.appendChild(row);
                    state.timeInput = input;
                }

                if (state.timeInput) {
                    state.timeInput.addEventListener("change", () => {
                        state.time = state.timeInput.value;
                        change(host);
                    });
                }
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
