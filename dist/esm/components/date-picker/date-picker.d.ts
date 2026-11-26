type Locale = "en" | "es";
type DateInput = string | Date | null | undefined;
type Selection = {
    start: Date | null;
    end: Date | null;
};
type CalendarController = {
    element: HTMLElement;
    render(props: {
        view?: Date;
        selected?: Selection;
        hover?: Date | null;
        focusDate?: Date | null;
    }): void;
    preview(props: {
        selected?: Selection;
        hover?: Date | null;
    }): void;
    moveFocus(value: Date): void;
    getView(): Date;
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
type ValueInput = DateInput | {
    start?: DateInput;
    end?: DateInput;
};
type PickerValue = {
    start: string | null;
    end: string | null;
    value: string;
};
declare function format(value: Date | null | undefined, pattern: string, locale: Locale): string;
declare function close(host: PickerHost | null | undefined): void;
declare function open(host: PickerHost | null | undefined): void;
declare function readValue(host: PickerHost): PickerValue;
declare function setValue(host: PickerHost, input: ValueInput): void;
declare function init(root?: ParentNode): void;
export declare const DatePicker: {
    init: typeof init;
    open: typeof open;
    close: typeof close;
    getValue: typeof readValue;
    setValue: typeof setValue;
    format: typeof format;
};
export {};
