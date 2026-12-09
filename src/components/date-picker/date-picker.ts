import { createComponent, type ComponentApi, type ElementController, type OpenableController } from "../../internal/component.js";
import { emit } from "../../internal/dom.js";
import { resolveLocale, type Language } from "../../internal/locale.js";
import { t } from "../../internal/i18n.js";
import { Calendar, type CalendarChangeDetail, type CalendarController, type CalendarFocusMoveDetail, type CalendarHoverDetail, type CalendarNavigateDetail } from "../calendar/calendar.js";
import { Icons } from "../icon/icons.js";
import { Popover } from "../popover/popover.js";

export type { Language };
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

type PickerState = {
 trigger: HTMLElement;
 content: HTMLElement;
 valueElement: Element | null;
 locale: Language;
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



type Preset = {
 id: string;
 get(today: Date): [Date, Date];
};

export type ValueInput = DateInput | { start?: DateInput; end?: DateInput };

export type PickerValue = {
 start: string | null;
 end: string | null;
 value: string;
};

export type DatePickerOptions = {
 mode?: "single" | "range";
 value?: ValueInput;
 format?: string;
 min?: DateInput;
 max?: DateInput;
 locale?: Language;
 presets?: boolean;
 label?: string;
 /** @deprecated use label */
 ariaLabel?: string;
 className?: string;
};

export type DatePickerChangeDetail = PickerValue;


const states = new WeakMap<HTMLElement, PickerState>();

function stateOf(host: HTMLElement): PickerState {
 const state = states.get(host);
 if (!state) throw new Error("DatePicker: element is not initialized");
 return state;
}

let date: CalendarDate;
let months: Record<Language, string[]>;
let uid = 0;

function ensureCalendar(): boolean {
 if (date && months) return true;
 if (!Calendar) return false;
 date = Calendar.date;
 months = Calendar.months;
 return true;
}

const PRESETS: Preset[] = [
 { id: "today", get: (t) => [t, t] },
 { id: "yesterday", get: (t) => [date.addDays(t, -1), date.addDays(t, -1)] },
 { id: "last7", get: (t) => [date.addDays(t, -6), t] },
 { id: "last30", get: (t) => [date.addDays(t, -29), t] },
 {
 id: "thismonth",
 get: (t) => [new Date(t.getFullYear(), t.getMonth(), 1), t],
 },
 {
 id: "lastmonth",
 get: (t) => [
 new Date(t.getFullYear(), t.getMonth() - 1, 1),
 new Date(t.getFullYear(), t.getMonth(), 0),
 ],
 },
];
const PRESET_LABEL_KEY: Record<string, string> = {
 today: "datePicker.preset.today",
 yesterday: "datePicker.preset.yesterday",
 last7: "datePicker.preset.last7",
 last30: "datePicker.preset.last30",
 thismonth: "datePicker.preset.thisMonth",
 lastmonth: "datePicker.preset.lastMonth",
};

const ordinal = (value: number): string => {
 const mod100 = value % 100;
 if (mod100 >= 11 && mod100 <= 13) return `${value}th`;
 if (value % 10 === 1) return `${value}st`;
 if (value % 10 === 2) return `${value}nd`;
 if (value % 10 === 3) return `${value}rd`;
 return `${value}th`;
};

function format(value: Date | null | undefined, pattern: string, locale: Language): string {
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

function close(host: HTMLElement | null | undefined): void {
 const state = host ? states.get(host) : undefined;
 if (!host || !state || !host.hasAttribute("data-open")) return;
 const hadFocus = state.content.contains(document.activeElement);
 const popover = Popover.of(host);
 if (popover) popover.close();
 else {
 host.removeAttribute("data-open");
 state.trigger.setAttribute("aria-expanded", "false");
 }
 if (hadFocus) state.trigger.focus();
}

function open(host: HTMLElement | null | undefined): void {
 if (!host) return;
 const state = states.get(host);
 if (!state || host.hasAttribute("data-open")) return;
 const popover = Popover.of(host);
 if (popover) popover.open();
 else {
 host.setAttribute("data-open", "");
 state.trigger.setAttribute("aria-expanded", "true");
 }
}

function readValue(host: HTMLElement): PickerValue {
 const state = stateOf(host);
 return {
 start: state.start ? date.key(state.start) : null,
 end: state.end ? date.key(state.end) : null,
 value: display(host),
 };
}

function display(host: HTMLElement): string {
 const state = stateOf(host);
 if (!state.start) return "";
 const first = format(state.start, state.format, state.locale);
 if (state.mode === "range") {
 const second = state.end ? format(state.end, state.format, state.locale) : "...";
 return `${first} - ${second}`;
 }
 return first;
}

function render(host: HTMLElement): void {
 const state = stateOf(host);
 const text = display(host);

 if (state.valueElement) state.valueElement.textContent = text;
 const baseLabel = host.getAttribute("aria-label") || t("datePicker.chooseDate", state.locale);
 state.trigger.setAttribute("aria-label", text ? `${baseLabel}: ${text}` : baseLabel);

 state.calendar?.render({
 view: state.view,
 selected: { start: state.start, end: state.end },
 hover: state.hover,
 focusDate: state.focusDate,
 });

 state.presetButtons.forEach((button) => {
 const active = button.dataset.value === state.activePreset;
 button.setAttribute("aria-pressed", String(active));
 });
}

function fire(host: HTMLElement): void {
 emit(host, "datepickerchange", readValue(host));
}

function change(host: HTMLElement): void {
 render(host);
 fire(host);
}

function select(host: HTMLElement, value: Date): void {
 const state = stateOf(host);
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

function setValue(host: HTMLElement, input: ValueInput): void {
 const state = stateOf(host);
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

export type DatePickerController = OpenableController & {
 destroy(): void;
 getValue(): PickerValue;
 getText(): string;
 setValue(input: ValueInput): void;
};

export type DatePickerApi = ComponentApi<HTMLElement, DatePickerController> & {
 format(value: Date | null | undefined, pattern: string, locale: Language): string;
 create(options?: DatePickerOptions): HTMLElement;
 mount(container: HTMLElement | null, options?: DatePickerOptions): ElementController<DatePickerController> | null;
};

const component = createComponent<HTMLElement, DatePickerController>(".date-picker", (host) => {

 const trigger = host.querySelector<HTMLElement>(".date-picker-trigger");
 if (trigger && Icons) {
 if (!trigger.querySelector(".date-picker-icon") &&
 !trigger.querySelector("svg rect")) {
 trigger.prepend(Icons.create("calendar", "date-picker-icon"));
 }
 trigger.querySelectorAll("svg").forEach((svg) => {
 if (!svg.closest(".date-picker-icon")) svg.remove();
 });
 if (!trigger.querySelector(".date-picker-chevron")) {
 trigger.appendChild(Icons.create("chevronDown", "date-picker-chevron"));
 }
 }
 const content = host.querySelector<HTMLElement>(".date-picker-content");
 const calendarSlot = host.querySelector<HTMLElement>(".date-picker-calendar");

 let onPresetClick: ((event: Event) => void) | null = null;
 let presetTarget: HTMLElement | null = null;

 const destroy = (): void => {
 states.delete(host);
 state.calendar?.destroy();
 if (presetTarget && onPresetClick) presetTarget.removeEventListener("click", onPresetClick);
 };

 if (!trigger || !content || !calendarSlot) {
 return {
 destroy,
 open: () => {},
 close: () => {},
 toggle: () => {},
 isOpen: () => false,
 getValue: () => ({ start: null, end: null, value: '' }),
 getText: () => "",
 setValue: () => {},
 };
 }


 if (!host.id) host.id = `date-picker-${++uid}`;

 const resolved = resolveLocale(host);
 const locale = resolved.language;
 const mode: "single" | "range" = host.dataset.mode === "range" ? "range" : "single";
 const min = date.parseKey(host.dataset.min);
 const max = date.parseKey(host.dataset.max);
 const initialValue = host.dataset.value;
 const rangeParts = mode === "range" ? initialValue?.split("/") : undefined;
 const initial = date.parseKey(rangeParts?.[0] ?? initialValue);
 const initialEnd = rangeParts?.length === 2 ? date.parseKey(rangeParts[1]) : null;
 const valueElement = host.querySelector<HTMLElement>(".date-picker-value");
 const presetsSlot = host.querySelector<HTMLElement>(".date-picker-presets");
 const state: PickerState = {
 trigger,
 content,
 valueElement,
 locale,
 mode,
 format: host.dataset.format || "PPP",
 start: initial,
 end: initialEnd,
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
 states.set(host, state);

 const strings = {
  calendar: t("calendar.label", locale),
  chooseDate: t("datePicker.chooseDate", locale),
 };

 state.calendar = Calendar.mount(calendarSlot, {
 locale,
 mode,
 min,
 max,
 label: strings.calendar,
 });

 calendarSlot.addEventListener("calendarchange", (event) => {
 const value = (event as CustomEvent<CalendarChangeDetail>).detail?.value;
 const selected = value ? date.parseKey(value) : null;
 if (selected) select(host, selected);
 });

 calendarSlot.addEventListener("calendarnavigate", (event) => {
 const view = (event as CustomEvent<CalendarNavigateDetail>).detail?.view;
 if (!view) return;
 state.view = view;
 render(host);
 });

 calendarSlot.addEventListener("calendarhover", (event) => {
 const value = (event as CustomEvent<CalendarHoverDetail>).detail?.value ?? null;
 if (state.hover === value) return;
 state.hover = value;
 state.calendar?.preview({
 selected: { start: state.start, end: state.end },
 hover: state.hover,
 });
 });

 calendarSlot.addEventListener("calendarfocusmove", (event) => {
 const value = (event as CustomEvent<CalendarFocusMoveDetail>).detail?.value;
 if (!value) return;
 state.focusDate = value;
 if (date.compare(value, state.view) < 0 || date.compare(value, date.addMonths(state.view, 1)) >= 0) {
 state.view = new Date(value.getFullYear(), value.getMonth(), 1);
 render(host);
 } else {
 state.calendar?.moveFocus(value);
 }
 });

 if (presetsSlot) {
 presetsSlot.innerHTML = PRESETS.map(
 (preset) =>
 `<button class="date-picker-preset" type="button" data-value="${preset.id}">${t(PRESET_LABEL_KEY[preset.id] || preset.id, locale)}</button>`
 ).join("");
 state.presetButtons = Array.from(presetsSlot.querySelectorAll<HTMLElement>(".date-picker-preset"));
 presetTarget = presetsSlot;
 onPresetClick = (event: Event): void => {
 const target = event.target instanceof Element ? event.target : null;
 if (!target) return;
 const button = target.closest<HTMLElement>(".date-picker-preset");
 if (!button) return;
 const preset = PRESETS.find((item) => item.id === button.dataset.value);
 if (!preset) return;
 const [start, end] = preset.get(date.today());
 state.start = start;
 state.end = end;
 state.view = start;
 state.focusDate = start;
 state.activePreset = preset.id;
 change(host);
 close(host);
 };
 presetsSlot.addEventListener("click", onPresetClick);
 }

 render(host);
 return {
	destroy,
	open: () => open(host),
	close: () => close(host),
	toggle: () => (host.hasAttribute("data-open") ? close(host) : open(host)),
	isOpen: () => host.hasAttribute("data-open"),
	getValue: () => readValue(host),
	getText: () => display(host),
	setValue: (input: ValueInput) => setValue(host, input),
 };
});

function init(root: ParentNode = document): ElementController<DatePickerController>[] {
 if (!ensureCalendar()) {
 console.warn("DatePicker: Calendar is required; load calendar.js first.");
 return [];
 }
 return component.init(root);
}

function buildDatePickerElement(options: DatePickerOptions = {}): HTMLElement {
 if (!ensureCalendar()) {
 console.warn("DatePicker: Calendar is required; load calendar.js first.");
 }
 const el = document.createElement('div');
 el.className = 'date-picker popover' + (options.className ? ' ' + options.className : '');
 const mode = options.mode === 'range' ? 'range' : 'single';
 el.dataset.mode = mode;
 if (options.format) el.dataset.format = options.format;
 if (options.min != null) {
 el.dataset.min = typeof options.min === 'string' ? options.min : (date ? date.key(options.min as Date) : String(options.min));
 }
 if (options.max != null) {
 el.dataset.max = typeof options.max === 'string' ? options.max : (date ? date.key(options.max as Date) : String(options.max));
 }
 if (options.value != null) {
 if (typeof options.value === 'string' || options.value instanceof Date) {
 el.dataset.value = typeof options.value === 'string' ? options.value : (date ? date.key(options.value) : String(options.value));
 } else if (typeof options.value === 'object') {
 const sv = (options.value as { start?: DateInput; end?: DateInput }).start;
 const ev = (options.value as { start?: DateInput; end?: DateInput }).end;
 const s = sv != null ? (typeof sv === 'string' ? sv : (date ? date.key(sv as Date) : String(sv))) : '';
 const e = ev != null ? (typeof ev === 'string' ? ev : (date ? date.key(ev as Date) : String(ev))) : '';
 if (s) el.dataset.value = mode === 'range' && e ? `${s}/${e}` : s;
 }
 }
 const locale = options.locale || 'en';
 el.lang = locale;
 el.setAttribute('aria-label', options.label || options.ariaLabel || t('datePicker.chooseDate', locale));
 el.innerHTML = `
  <button class="btn date-picker-trigger" type="button" aria-expanded="false">
   <span class="date-picker-value"></span>
  </button>
  <div class="popover-content date-picker-content">
   <div class="date-picker-layout">
    ${options.presets ? '<div class="date-picker-presets"></div>' : ''}
    <div class="date-picker-main"><div class="calendar-basic date-picker-calendar"></div></div>
   </div>
  </div>`;
 return el;
}

function create(options?: DatePickerOptions): HTMLElement {
 const el = buildDatePickerElement(options);
 // Initialize Popover and DatePicker on this element
 Popover.init(el);
 init(el);
 return el;
}

function mount(container: HTMLElement | null, options?: DatePickerOptions): ElementController<DatePickerController> | null {
 if (!container) return null;
 const el = buildDatePickerElement(options);
 container.appendChild(el);
 Popover.init(el);
 const controllers = init(el);
 return controllers[0] ?? null;
}

export const DatePicker: DatePickerApi = {
 init,
 of: component.of,
 destroy: component.destroy,
 format,
 create,
 mount,
};
