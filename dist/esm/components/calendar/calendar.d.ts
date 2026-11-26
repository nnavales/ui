export type Locale = "en" | "es";
export type DateInput = Date | string | null | undefined;
export type DateRange = {
    start: Date | null;
    end: Date | null;
};
export type CalendarState = {
    view: Date;
    selected: DateRange;
    hover: Date | null;
    focusDate: Date | null;
};
export type CalendarSettings = {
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
export type CalendarController = {
    element: HTMLDivElement;
    render(props?: Partial<CalendarState>): void;
    preview(props: Partial<CalendarState>): void;
    moveFocus(value: Date): void;
    getView(): Date;
};
export type CalendarHost = HTMLElement & {
    dataset: DOMStringMap & {
        calendarReady?: string;
    };
    _calendar: CalendarController & {
        value: Date | null;
    };
};
declare const MONTHS: Record<Locale, string[]>;
declare const WEEKDAYS: Record<Locale, string[]>;
declare const pad: (value: number) => string;
declare const key: (date: Date) => string;
declare const parseKey: (value: DateInput) => Date | null;
declare const clone: (date: Date) => Date;
declare const today: () => Date;
declare const addDays: (date: Date, amount: number) => Date;
declare const addMonths: (date: Date, amount: number) => Date;
declare const compare: (a: Date, b: Date) => number;
declare const daysInMonth: (year: number, month: number) => number;
declare const date: {
    pad: typeof pad;
    key: typeof key;
    parseKey: typeof parseKey;
    clone: typeof clone;
    today: typeof today;
    addDays: typeof addDays;
    addMonths: typeof addMonths;
    compare: typeof compare;
    daysInMonth: typeof daysInMonth;
};
declare function mount(container: HTMLElement, settings?: CalendarSettings): CalendarController;
declare function init(root?: ParentNode): void;
export type CalendarAPI = {
    date: typeof date;
    mount: typeof mount;
    init: typeof init;
    months: typeof MONTHS;
    weekdays: typeof WEEKDAYS;
};
export declare const Calendar: CalendarAPI;
export {};
