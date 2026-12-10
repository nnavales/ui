import { type ComponentApi, type ValueController } from "../../internal/component.js";
import { emit, findAll } from "../../internal/dom.js";
import { resolveLocale, type Language } from "../../internal/locale.js";
import { t } from "../../internal/i18n.js";
import { Icons } from "../icon/icons.js";
import { Select } from "../select/select.js";

export type CalendarMode = "single" | "range";
export type DateInput = Date | string | null | undefined;
export type DateRange = { start: Date | null; end: Date | null };
export type CalendarState = {
 view: Date;
 selected: DateRange;
 hover: Date | null;
 focusDate: Date | null;
};
export type CalendarSettings = {
 locale?: Language;
 mode?: CalendarMode;
 min?: DateInput;
 max?: DateInput;
 label?: string;
};
export type CalendarChangeDetail = { value: string };
export type CalendarNavigateDetail = { view: Date };
export type CalendarHoverDetail = { value: Date | null };
export type CalendarFocusMoveDetail = { value: Date };

export type CalendarController = ValueController<string | null> & {
 element: HTMLDivElement;
 /** @deprecated use getValue() */
 value(): string | null;
 render(props?: Partial<CalendarState>): void;
 preview(props: Partial<CalendarState>): void;
 moveFocus(value: Date): void;
 getView(): Date;
 destroy(): void;
};

const MONTHS: Record<Language, string[]> = {
 en: [
 "January", "February", "March", "April", "May", "June",
 "July", "August", "September", "October", "November", "December",
 ],
 es: [
 "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
 "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
 ],
};

const WEEKDAYS: Record<Language, string[]> = {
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

const HTML_ESCAPES: Record<string, string> = {
 "&": "&amp;",
 "<": "&lt;",
 ">": "&gt;",
 '"': "&quot;",
 "'": "&#39;",
};

const escapeHtml = (value: string): string =>
 String(value).replace(/[&<>"']/g, (char) => HTML_ESCAPES[char]);

const eventElement = (event: Event): Element | null =>
 event.target instanceof Element ? event.target : null;

const ICONS = {
 previous: Icons.chevronLeft,
 next: Icons.chevronRight,
};

const registry = new WeakMap<Element, CalendarController>();

type Registered = { controller: CalendarController; keys: Element[] };

const instances = new Set<Registered>();

function readMode(host: HTMLElement): CalendarMode {
 return host.dataset.mode === "range" ? "range" : "single";
}

function unregister(controller: CalendarController): void {
 for (const instance of instances) {
 if (instance.controller !== controller) continue;
 for (const keyElement of instance.keys) registry.delete(keyElement);
 instances.delete(instance);
 }
}

function mount(container: HTMLElement, settings?: CalendarSettings): CalendarController {
 const resolved = resolveLocale(container);
 const language = settings?.locale ?? resolved.language;
 const weekStart = resolved.weekStart;

 const options = {
 min: settings?.min ?? null,
 max: settings?.max ?? null,
 label: settings?.label ?? t("calendar.label", language),
 locale: language,
 mode: settings?.mode ?? readMode(container),
 };

 const min = date.parseKey(options.min);
 const max = date.parseKey(options.max);

 container.setAttribute("aria-label", options.label);
 const element = document.createElement("div");
 element.className = "calendar";
 element.dataset.mode = options.mode;
 element.setAttribute("role", "group");
 container.appendChild(element);

 let state: CalendarState = {
 view: date.today(),
 selected: { start: null, end: null },
 hover: null,
 focusDate: null,
 };

 const cellDates = new WeakMap<HTMLButtonElement, Date>();

 const syncHostValue = (): void => {
  const value = state.selected.start ? date.key(state.selected.start) : "";
  if (value) container.dataset.value = value;
  else delete container.dataset.value;
  if (container !== element) {
   if (value) element.dataset.value = value;
   else delete element.dataset.value;
  }
 };

 const onClick = (event: Event): void => {
 const target = eventElement(event);
 if (!target) return;
 const nav = target.closest<HTMLElement>(".calendar-nav-previous, .calendar-nav-next");
 if (nav) {
 const step = nav.classList.contains("calendar-nav-next") ? 1 : -1;
 const view = date.addMonths(state.view, step);
 render({ view });
 emit(container, "calendarnavigate", { view } satisfies CalendarNavigateDetail);
 return;
 }
 const day = target.closest<HTMLButtonElement>(".calendar-day");
 if (!day || day.disabled) return;
 const selected = cellDates.get(day);
 if (!selected) return;
 const view = new Date(selected.getFullYear(), selected.getMonth(), 1);
 if (options.mode === "range") {
 const { start, end } = state.selected;
 if (!start || end) {
 render({ view, selected: { start: selected, end: null }, hover: null, focusDate: selected });
 } else if (date.compare(selected, start) < 0) {
 render({ view, selected: { start: selected, end: start }, focusDate: selected });
 } else {
 render({ view, selected: { start, end: selected }, focusDate: selected });
 }
 } else {
 render({ view, selected: { start: selected, end: selected }, focusDate: selected });
 }
 emit(container, "calendarchange", { value: date.key(selected) } satisfies CalendarChangeDetail);
 syncHostValue();
 };
 element.addEventListener("click", onClick);

 const onSelectChange = (event: Event): void => {
 const target = eventElement(event);
 if (!target) return;
 const select = target.closest<HTMLElement>(".calendar-caption-month, .calendar-caption-year");
 if (!select) return;
 const detail: unknown = event instanceof CustomEvent ? event.detail : null;
 if (!detail || typeof detail !== "object" || !("value" in detail)) return;
 const raw = detail.value;
 const value = typeof raw === "number" ? raw : typeof raw === "string" ? Number(raw) : NaN;
 if (Number.isNaN(value)) return;
 const view = select.classList.contains("calendar-caption-month")
 ? new Date(state.view.getFullYear(), value, 1)
 : new Date(value, state.view.getMonth(), 1);
 render({ view });
 emit(container, "calendarnavigate", { view } satisfies CalendarNavigateDetail);
 };
 element.addEventListener("selectchange", onSelectChange);

 const onPointerOver = (event: Event): void => {
 const target = eventElement(event);
 if (!target) return;
 const day = target.closest<HTMLButtonElement>(".calendar-day");
 if (!day || day.disabled) return;
 const hovered = cellDates.get(day);
 if (!hovered) return;
 preview({ hover: hovered });
 emit(container, "calendarhover", { value: hovered } satisfies CalendarHoverDetail);
 };
 element.addEventListener("pointerover", onPointerOver);

 const onPointerLeave = (): void => {
 preview({ hover: null });
 emit(container, "calendarhover", { value: null } satisfies CalendarHoverDetail);
 };
 element.addEventListener("pointerleave", onPointerLeave);

 const onKeydown = (event: KeyboardEvent): void => {
 const target = eventElement(event);
 if (!target) return;
 const day = target.closest<HTMLButtonElement>(".calendar-day");
 if (!day) return;
 const current = cellDates.get(day);
 if (!current) return;
 const offset = (current.getDay() - weekStart + 7) % 7;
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
 const view = state.view;
 if (next.getMonth() !== view.getMonth() || next.getFullYear() !== view.getFullYear()) {
 render({ view: new Date(next.getFullYear(), next.getMonth(), 1), focusDate: next });
 } else {
 moveFocus(next);
 }
 emit(container, "calendarfocusmove", { value: next } satisfies CalendarFocusMoveDetail);
 };
 element.addEventListener("keydown", onKeydown);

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

 function findCell(value: Date): HTMLButtonElement | undefined {
 const targetKey = date.key(value);
 for (const cell of element.querySelectorAll<HTMLButtonElement>(".calendar-day")) {
 const cellDate = cellDates.get(cell);
 if (cellDate && date.key(cellDate) === targetKey) return cell;
 }
 return undefined;
 }

 function preview(props: Partial<CalendarState>): void {
 state = Object.assign({}, state, props);
 const { start, end } = rangeFor(state.selected || { start: null, end: null }, state.hover);
 const startKey = start && date.key(start);
 const endKey = end && date.key(end);

 element.querySelectorAll<HTMLButtonElement>(".calendar-day").forEach((cell) => {
 const cellDate = cellDates.get(cell);
 const dayKey = cellDate && date.key(cellDate);
 const isStart = !!dayKey && !!start && dayKey === startKey;
 const isEnd = !!dayKey && !!end && dayKey === endKey && startKey !== endKey;

 if (isStart || isEnd) cell.setAttribute("aria-pressed", "true");
 else cell.removeAttribute("aria-pressed");
 cell.classList.toggle("calendar-day-range-start", isStart);
 cell.classList.toggle("calendar-day-range-end", isEnd);
 });
 }

 function moveFocus(value: Date): void {
 state.focusDate = value;
 const active = findCell(value);
 element.querySelectorAll<HTMLButtonElement>(".calendar-day").forEach((cell) => {
 cell.tabIndex = cell === active ? 0 : -1;
 });
 if (active && element.contains(document.activeElement)) active.focus();
 }

 function render(props?: Partial<CalendarState>): void {
 const hadFocus = element.contains(document.activeElement);
 state = Object.assign({}, state, props);

 const view = state.view;
 const year = view.getFullYear();
 const month = view.getMonth();
 const locale = options.locale;
 const months = MONTHS[locale];
 const weekdayLabels = rotate(WEEKDAYS[locale], weekStart);
 const selected = state.selected || { start: null, end: null };
 const { start: rangeStart, end: rangeEnd } = rangeFor(selected, state.hover);

 const caption = renderCaption(year, month, months, locale);
 const navigation = `<div class="calendar-nav">
 <button class="btn btn-icon calendar-nav-previous" type="button" aria-label="${t('calendar.prevMonth', language)}">${ICONS.previous}</button>
 <button class="btn btn-icon calendar-nav-next" type="button" aria-label="${t('calendar.nextMonth', language)}">${ICONS.next}</button>
 </div>`;

 const first = new Date(year, month, 1);
 const offset = (first.getDay() - weekStart + 7) % 7;
 const gridStart = date.addDays(first, -offset);
 const currentKey = date.key(date.today());
 const tabStopKey = date.key(state.focusDate || selected.start || date.today());
 let days = "";
 const dates: Date[] = [];

 for (let index = 0; index < 42; index += 1) {
 const day = date.addDays(gridStart, index);
 dates.push(day);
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
 const classes = ["calendar-day"];
 if (outside) classes.push("calendar-day-outside");
 if (isStart) classes.push("calendar-day-range-start");
 if (isEnd) classes.push("calendar-day-range-end");
 const attributes = [
 `class="${classes.join(" ")}"`,
 'type="button"',
 `aria-label="${escapeHtml(label)}"`,
 isSelected ? 'aria-pressed="true"' : "",
 dayKey === currentKey ? 'aria-current="date"' : "",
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

 Select.init(element);

 element.querySelectorAll<HTMLButtonElement>(".calendar-day").forEach((cell, index) => {
 cellDates.set(cell, dates[index]);
 });

 if (hadFocus && state.focusDate) findCell(state.focusDate)?.focus();
 }

 function renderCaption(year: number, month: number, months: string[], _locale: Language): string {
 const triggerClass = "select-trigger";
 const from = min ? min.getFullYear() : today().getFullYear() - 100;
 const to = max ? max.getFullYear() : today().getFullYear() + 10;
 let years = "";
 for (let value = to; value >= from; value -= 1) {
 years += `<div class="select-item" data-value="${value}"${value === year ? ' aria-selected="true"' : ""}>${value}</div>`;
 }
 let monthOptions = "";
 months.forEach((name, index) => {
 monthOptions += `<div class="select-item" data-value="${index}"${index === month ? ' aria-selected="true"' : ""}>${escapeHtml(name)}</div>`;
 });
 return `<div class="calendar-caption">
 <div class="select calendar-caption-month">
 <button class="${triggerClass}" type="button" aria-label="${t('calendar.month', language)}">
 <span class="select-value">${escapeHtml(months[month])}</span>
 </button>
 <div class="select-content"><div class="select-group">${monthOptions}</div></div>
 </div>
 <div class="select calendar-caption-year">
 <button class="${triggerClass}" type="button" aria-label="${t('calendar.year', language)}">
 <span class="select-value">${year}</span>
 </button>
 <div class="select-content"><div class="select-group">${years}</div></div>
 </div>
 </div>`;
 }

 let destroyed = false;
 const destroy = (): void => {
 if (destroyed) return;
 destroyed = true;
 element.removeEventListener("click", onClick);
 element.removeEventListener("selectchange", onSelectChange);
 element.removeEventListener("pointerover", onPointerOver);
 element.removeEventListener("pointerleave", onPointerLeave);
 element.removeEventListener("keydown", onKeydown);
 unregister(controller);
 };

 const controller: CalendarController = {
 element,
 value() {
 return state.selected.start ? date.key(state.selected.start) : null;
 },
 getValue() {
 return state.selected.start ? date.key(state.selected.start) : null;
 },
 setValue(value) {
 const next = date.parseKey(value);
 controller.render({
 view: next ? new Date(next.getFullYear(), next.getMonth(), 1) : date.today(),
 selected: next ? { start: next, end: next } : { start: null, end: null },
 focusDate: next,
 });
 if (next) emit(container, "calendarchange", { value: date.key(next) } satisfies CalendarChangeDetail);
 syncHostValue();
 },
 render,
 preview,
 moveFocus,
 getView: () => state.view,
 destroy,
 };

 const keys = container === element ? [container] : [container, element];
 instances.add({ controller, keys });
 for (const keyElement of keys) registry.set(keyElement, controller);

 return controller;
}

const SELECTOR = "[data-calendar], .calendar-basic";

function initHost(host: HTMLElement): CalendarController {

 const value = date.parseKey(host.dataset.value);
 const controller = mount(host, {
 min: host.dataset.min,
 max: host.dataset.max,
 });

 controller.render({
 view: value ? new Date(value.getFullYear(), value.getMonth(), 1) : date.today(),
 selected: value ? { start: value, end: value } : { start: null, end: null },
 focusDate: value,
 });

 return controller;
}

function init(root: ParentNode = document): CalendarController[] {
 const elements = findAll<HTMLElement>(root, SELECTOR);
 const controllers: CalendarController[] = [];
 const seen = new Set<CalendarController>();
 for (const element of elements) {
 const existing = registry.get(element);
 if (existing) {
 if (!seen.has(existing)) { seen.add(existing); controllers.push(existing); }
 continue;
 }
 const controller = initHost(element);
 seen.add(controller);
 controllers.push(controller);
 }
 return controllers;
}

function of(element: Element | null | undefined): CalendarController | undefined {
 let node: Element | null = element ?? null;
 while (node) {
 const controller = registry.get(node);
 if (controller) return controller;
 node = node.parentElement;
 }
 return undefined;
}

function destroy(root: ParentNode = document): void {
 const inScope = (element: Element): boolean =>
 element === root || (root instanceof Node && root.contains(element));
 for (const instance of [...instances]) {
 if (instance.keys.some(inScope)) instance.controller.destroy();
 }
}

export type CalendarApi = ComponentApi<HTMLElement, CalendarController> & {
 date: typeof date;
 mount: typeof mount;
 months: typeof MONTHS;
 weekdays: typeof WEEKDAYS;
};

export type { ComponentApi };

export const Calendar: CalendarApi = {
 date,
 mount,
 init,
 of,
 destroy,
 months: MONTHS,
 weekdays: WEEKDAYS,
};
