import { emit } from "../../internal/dom.js";
import { createComponent } from "../../internal/component.js";
import { resolveLocale } from "../../internal/locale.js";
import { t } from "../../internal/i18n.js";
import { Icons } from "../icon/icons.js";
import { Modal } from "../modal/modal.js";
import { ChartInternal } from "./chart.js";
import type { ChartCanvas, EChartsInstance, TokenOverrides, ChartOption, CanvasController } from "./chart.js";
import { geometryOf, type ChartGeometry } from "./chart-style.js";

type LegendEntry = { name?: string; data?: LegendItem[]; itemStyle?: { color?: string } };
type LegendItem = string | LegendEntry;
type DataItem = { name?: string; itemStyle?: { color?: string } };
type SeriesEntry = {
 name?: string;
 itemStyle?: { color?: string };
 lineStyle?: { color?: string };
 data?: DataItem[];
};
type ControlOption = { value: string | number; label?: string | number };
type Control = {
 id: string;
 label?: string;
 type?: string;
 value?: string | number | null;
 options?: ControlOption[];
};
export type ControlChangeDetail = {
 control: string | undefined;
 value: string | number | undefined;
 source: HTMLElement;
 options: ChartCardOptions;
};
export type ChartCardOptions = ChartGeometry & {
 title?: string;
 titleAlign?: "left" | "center";
 description?: string;
 legend?: boolean;
 expand?: boolean;
 controls?: Control[];
 onControlChange?: (detail: ControlChangeDetail) => Partial<ChartCardOptions> | void;
 preset?: string;
 option?: ChartOption;
 data?: unknown;
 colors?: TokenOverrides | null;
 palette?: unknown;
 /** Show data labels inside charts when supported (bar/pie). Default false. */
 showLabels?: boolean;
 card?: boolean;
 className?: string;
 header?: ChartCardOptions | boolean | null;
 trigger?: HTMLElement | null;
};
export type ChartCardController = {
 element: HTMLElement;
 canvas: ChartCanvas;
 chart: EChartsInstance | null | undefined;
 error: unknown;
 update(next: Partial<ChartCardOptions>): void;
 resize(): void;
 open(): void;
 close(): void;
 destroy(): void;
};

const EXPAND_ICON = Icons.expand;
const CARD_SELECTOR = ".chart-card, .chart-chrome";
export { CARD_SELECTOR };

const HTML_ESCAPES: Record<string, string> = {
 "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
};
const escapeHtml = (value: unknown): string =>
 String(value).replace(/[&<>"']/g, (char) => HTML_ESCAPES[char]);

function query<T extends Element>(root: ParentNode, selector: string): T | null {
 return root.querySelector<T>(selector);
}

function eventElement(target: EventTarget | null): Element | null {
 return target instanceof Element ? target : null;
}

function controlId(control: HTMLElement): string | undefined {
 return control.getAttribute("name") || control.getAttribute("id") || undefined;
}

function controlValue(control: HTMLElement): string | number | undefined {
 const value = control.getAttribute("data-value");
 if (value !== null) return value;
 if ("value" in control && typeof control.value === "string") return control.value;
 return undefined;
}

function controlField(control: HTMLElement): HTMLElement {
 if (control.matches("select, button, output, input")) return control;
 return control.querySelector<HTMLElement>("select, button, output, input") || control;
}

function headerMarkup(options: ChartCardOptions | undefined, buttonClass = "", lang: "en" | "es" = "en"): string {
 const h = options || {};
 const titleStyle = h.titleAlign === "center" ? ' style="text-align:center"' : "";
 const title = h.title ? `<h3 class="chart-card-title"${titleStyle}>${escapeHtml(h.title)}</h3>` : "";
 const description = h.description ? `<p class="chart-card-desc">${escapeHtml(h.description)}</p>` : "";
 const legend = h.legend ? '<div class="chart-card-legend"></div>' : "";
 const expand = h.expand
 ? `<button class="chart-card-expand btn${buttonClass} btn-icon " type="button" aria-label="${t('chart.expand', lang)}">${EXPAND_ICON}</button>`
 : "";
 if (!title && !description && !legend && !expand) return "";
 return '<header class="chart-card-header">' + title + description + legend + expand + "</header>";
}

function isObj(value: unknown): value is Record<string, unknown> {
 return typeof value === "object" && value !== null && !Array.isArray(value);
}

function strOf(value: unknown): string | undefined {
 return typeof value === "string" ? value : undefined;
}

function toLegendItem(item: unknown): LegendItem | null {
 if (typeof item === "string") return item;
 if (isObj(item)) {
 const name = strOf(item.name);
 const color = isObj(item.itemStyle) ? strOf(item.itemStyle.color) : undefined;
 return { name, itemStyle: color ? { color } : undefined };
 }
 return null;
}

function toSeriesEntry(value: unknown): SeriesEntry | null {
 if (!isObj(value)) return null;
 const name = strOf(value.name);
 const itemColor = isObj(value.itemStyle) ? strOf(value.itemStyle.color) : undefined;
 const lineColor = isObj(value.lineStyle) ? strOf(value.lineStyle.color) : undefined;
 const data: DataItem[] = [];
 if (Array.isArray(value.data)) {
 for (const item of value.data) {
 if (!isObj(item)) continue;
 const datumColor = isObj(item.itemStyle) ? strOf(item.itemStyle.color) : undefined;
 data.push({ name: strOf(item.name), itemStyle: datumColor ? { color: datumColor } : undefined });
 }
 }
 return {
 name,
 itemStyle: itemColor ? { color: itemColor } : undefined,
 lineStyle: lineColor ? { color: lineColor } : undefined,
 data,
 };
}


function fillLegend(root: HTMLElement, chart: EChartsInstance | null | undefined): void {
 const slot = root.querySelector<HTMLElement>(".chart-card-legend");
 if (!slot || !chart) return;
 const option: unknown = chart.getOption();
 const opt = isObj(option) ? option : {};
 const legendRaw = Array.isArray(opt.legend) ? opt.legend[0] : opt.legend;
 const legend = isObj(legendRaw) ? legendRaw : null;
 let explicit: LegendItem[] | null = null;
 if (legend && Array.isArray(legend.data) && legend.data.length) {
 explicit = legend.data.map(toLegendItem).filter((item): item is LegendItem => item !== null);
 if (!explicit.length) explicit = null;
 }
 const series: SeriesEntry[] = Array.isArray(opt.series)
 ? opt.series.map(toSeriesEntry).filter((entry): entry is SeriesEntry => entry !== null)
 : [];
 const fallback = getComputedStyle(root).getPropertyValue("--accent-blue").trim() || ChartInternal.tokens.chart1;
 const colors = new Map<string, string>();
 series.forEach((entry) => {
 if (!entry.name) return;
 const datum = Array.isArray(entry.data)
 ? entry.data.find((item): item is DataItem & { itemStyle: { color: string } } =>
 Boolean(item && item.itemStyle && item.itemStyle.color))
 : undefined;
 const color = (entry.itemStyle && entry.itemStyle.color) ||
 (entry.lineStyle && entry.lineStyle.color) ||
 (datum && datum.itemStyle.color);
 if (color) colors.set(entry.name, color);
 });
 const explicitColors = new Map<string, string>();
 if (explicit) {
 explicit.forEach((item) => {
 const name = typeof item === "string" ? item : item.name;
 if (!name) return;
 const color = typeof item === "string" ? "" : (item.itemStyle && item.itemStyle.color) || "";
 explicitColors.set(name, color);
 });
 }
 const names = explicit
 ? [...explicitColors.keys()]
 : series.filter((entry): entry is SeriesEntry & { name: string } => Boolean(entry.name)).map((entry) => entry.name);
 const source: LegendItem[] = names.map((name) => ({
 name,
 itemStyle: { color: explicitColors.get(name) || colors.get(name) || fallback },
 }));
 if (!source.length) {
 slot.innerHTML = "";
 slot.hidden = true;
 return;
 }
 slot.hidden = false;
 slot.innerHTML = source.map((item, idx) => {
 const name = typeof item === "string" ? item : (item.name || `Series ${idx + 1}`);
 const color = (typeof item !== "string" && item.itemStyle && item.itemStyle.color) || "";
 return `<button class="chart-card-legend-item" type="button" name="${escapeHtml(name)}" aria-pressed="true">` +
 `<i style="background:${escapeHtml(color)}"></i>${escapeHtml(name)}</button>`;
 }).join("");

 const legendNames = source.map((item) => typeof item === "string" ? item : item.name);
 const legendOption = { show: false, data: legendNames };
 chart.setOption({ legend: legendOption });

 slot.onclick = (event: MouseEvent) => {
 const button = eventElement(event.target)?.closest<HTMLButtonElement>(".chart-card-legend-item");
 if (!button) return;
 const on = button.getAttribute("aria-pressed") !== "true";
 button.setAttribute("aria-pressed", String(on));
 chart.dispatchAction({ type: on ? "legendSelect" : "legendUnSelect", name: button.name });
 };
}

// --- Modal (chart-card-modal) state, no properties on elements. ---
const modalOptions = new WeakMap<HTMLElement, ChartCardOptions>();

function renderControls(modal: HTMLElement, controls: Control[] | undefined, options: ChartCardOptions): void {
 const slot = modal.querySelector<HTMLElement>(".chart-card-controls");
 if (!slot) return;
 slot.innerHTML = "";
 slot.hidden = !controls || !controls.length;
 slot.onchange = null;
 slot.onclick = null;
 if (!controls || !controls.length) return;

 controls.forEach((control) => {
 const label = document.createElement("span");
 label.className = "chart-card-control-label";
 label.textContent = control.label || "";
 const values = Array.isArray(control.options) ? control.options : [];
 const current = control.value != null ? control.value : (values[0] && values[0].value);

 let field: HTMLSelectElement | HTMLDivElement;
 if (control.type === "select") {
 field = document.createElement("select");
 field.className = "native-select";
 field.id = control.id;
 field.name = control.id;
 values.forEach((option) => {
 const item = document.createElement("option");
 item.value = String(option.value);
 item.textContent = option.label != null ? String(option.label) : String(option.value);
 if (String(option.value) === String(current)) item.selected = true;
 field.appendChild(item);
 });
 } else {
 field = document.createElement("div");
 field.className = "btn-group";
 field.setAttribute("role", "group");
 values.forEach((option) => {
 const button = document.createElement("button");
 button.className = "btn btn-secondary";
 button.type = "button";
 button.name = control.id;
 button.dataset.value = String(option.value);
 button.setAttribute("aria-pressed", String(String(option.value) === String(current)));
 button.textContent = option.label != null ? String(option.label) : String(option.value);
 field.appendChild(button);
 });
 }
 const wrap = document.createElement("div");
 wrap.className = "chart-card-control";
 wrap.appendChild(label);
 wrap.appendChild(field);
 slot.appendChild(wrap);
 });

 const change = (
 id: string | undefined,
 value: string | number | undefined,
 source: HTMLElement,
 ): void => {
 const detail: ControlChangeDetail = {
 control: id,
 value,
 source,
 options: modalOptions.get(modal) || options,
 };
 emit(modal, "chartchange", detail);
 const callback = (modalOptions.get(modal) || options).onControlChange;
 if (typeof callback === "function") {
 const patch = callback(detail);
 if (patch && typeof patch === "object") update(patch);
 }
 };

 slot.onchange = (event: Event) => {
 const target = eventElement(event.target);
 const control = target?.closest<HTMLElement>(".chart-card-control");
 if (!control) return;
 const field = controlField(control);
 change(controlId(field), controlValue(field), field);
 };
 slot.onclick = (event: MouseEvent) => {
 const target = eventElement(event.target);
 if (!target?.closest(".chart-card-control")) return;
 const button = target.closest<HTMLButtonElement>("button");
 if (!button || !slot.contains(button)) return;
 const id = controlId(button);
 const group = button.closest(".btn-group") ?? slot;
 group.querySelectorAll<HTMLButtonElement>("button").forEach((other) => {
 if (controlId(other) === id) other.setAttribute("aria-pressed", String(other === button));
 });
 change(id, controlValue(button), button);
 };
}

interface PaintResult { controller: CanvasController | null; error: unknown; }

function paintChart(host: HTMLElement, canvas: ChartCanvas, options: ChartCardOptions): PaintResult {
 try {
 const geometry = geometryOf(options);
 const controller = options.option
 ? ChartInternal.render(canvas, { ...options.option, ...geometry } as ChartOption)
 : ChartInternal.paintPreset(
 canvas, options.preset, options.data ?? null,
 options.colors, paletteOf(options.palette), options.showLabels, geometry, options.legend === false ? false : undefined);
 canvas.classList.remove("chart-card-error");
 if (host !== canvas) fillLegend(host, controller && controller.chart);
 return { controller, error: null };
 } catch (error) {
 canvas.textContent = t("chart.renderError", resolveLocale(host).language);
 canvas.classList.add("chart-card-error");
 console.error("Chart:", options.preset || "option", error);
 return { controller: null, error };
 }
}

function paletteOf(value: unknown): string[] | null {
 if (!Array.isArray(value)) return null;
 return value.filter((entry): entry is string => typeof entry === "string");
}

// --- Card component (canonical createComponent). ---
const pendingCardOptions = new WeakMap<HTMLElement, ChartCardOptions>();

interface CardState { cleanups: (() => void)[]; }
const cardStates = new WeakMap<HTMLElement, CardState>();

function buildCard(el: HTMLElement, o: ChartCardOptions): ChartCardController {
 const canvas = el.querySelector<ChartCanvas>(".chart-card-canvas");
 if (!canvas) throw new Error("chart-card-canvas missing");
 let painted = { ...o };
 const state: CardState = { cleanups: [] };
 cardStates.set(el, state);

 const paintResult = paintChart(el, canvas, o);
 let currentController = paintResult.controller;
 let currentError = paintResult.error;
 const onChartRender = (e: Event) => {
 const ctrl = (e as CustomEvent<CanvasController>).detail;
 if (ctrl && ctrl.element === canvas) {
 currentController = ctrl;
 currentError = null;
 fillLegend(el, ctrl.chart);
 }
 };
 canvas.addEventListener('chartrender', onChartRender);
 const expandButton = el.querySelector<HTMLButtonElement>(".chart-card-expand");

 const openOptions = (): ChartCardOptions => ({
 ...geometryOf(painted),
 preset: painted.preset,
 option: painted.option,
 data: painted.data,
 title: painted.title,
 description: painted.description,
 colors: painted.colors,
 palette: painted.palette,
 showLabels: painted.showLabels,
 controls: painted.controls,
 onControlChange: painted.onControlChange,
 trigger: expandButton || el,
 });

 state.cleanups.push(() => canvas.removeEventListener('chartrender', onChartRender));
 if (expandButton) {
 const onExpand = (): void => { open(openOptions()); };
 expandButton.addEventListener("click", onExpand);
 state.cleanups.push(() => expandButton.removeEventListener("click", onExpand));
 }

 let destroyed = false;

 return {
 element: el,
 canvas,
 get chart() { return currentController?.chart ?? null; },
 get error() { return currentError; },
 update(next: Partial<ChartCardOptions>) {
 painted = { ...painted, ...next };
 const title = el.querySelector<HTMLElement>(".chart-card-title");
 if (title) title.textContent = painted.title || "";
 const description = el.querySelector<HTMLElement>(".chart-card-desc");
 if (description) description.textContent = painted.description || "";
 const r = paintChart(el, canvas, painted);
 currentController = r.controller;
 currentError = r.error;
 },
 resize() { currentController?.resize?.(); },
 open() { open(openOptions()); },
 close() { close(); },
 destroy() {
 if (destroyed) return;
 destroyed = true;
 for (const cleanup of state.cleanups) cleanup();
 const legend = el.querySelector<HTMLElement>(".chart-card-legend");
 if (legend) legend.onclick = null;
 cardStates.delete(el);
 ChartInternal.destroy(canvas);
 },
 };
}

function mountCardElement(el: HTMLElement): ChartCardController {
 const raw = pendingCardOptions.get(el) || {};
 pendingCardOptions.delete(el);
 const o: ChartCardOptions = { ...raw };
 if (typeof raw.header === "object" && raw.header !== null) {
 o.title = o.title ?? raw.header.title;
 o.description = o.description ?? raw.header.description;
 o.legend = o.legend ?? raw.header.legend;
 o.expand = o.expand ?? raw.header.expand;
 }
 const h: ChartCardOptions = (typeof raw.header === "object" && raw.header !== null) ? { ...raw.header, title: o.title, description: o.description, legend: o.legend, expand: o.expand } : o;
 const hasCard = o.card !== false;
 const showHeader = raw.header !== false && raw.header !== null;
 const lang = resolveLocale(el).language;
 const fullHeader = showHeader ? headerMarkup(h, hasCard ? "" : " btn-ghost", lang) : "";
 const legendStrip = !fullHeader && h.legend
 ? '<header class="chart-card-header chart-card-legend-strip"><div class="chart-card-legend"></div></header>'
 : "";
 const header = fullHeader || legendStrip;
 el.className = (hasCard ? "chart-card" : "chart-chrome") + (header ? " chart-card--header" : "");
 if (o.className) {
 o.className.split(/\s+/).filter(Boolean).forEach((name) => el.classList.add(name));
 }
 // Replacing innerHTML detaches the old canvas; without an explicit
 // teardown its ECharts instance and ResizeObserver stay alive.
 const previousCanvas = el.querySelector<ChartCanvas>(".chart-card-canvas");
 if (previousCanvas) ChartInternal.destroy(previousCanvas);
 el.innerHTML = (header || "") + '<div class="chart-card-canvas"></div>';

 const canvas = query<ChartCanvas>(el, ".chart-card-canvas");
 if (!canvas) throw new Error("chart-card-canvas missing");
 if (!canvas.hasAttribute("aria-label")) {
 const label = el.getAttribute("aria-label");
 if (label) canvas.setAttribute("aria-label", label);
 }
 return buildCard(el, o);
}

const cardComponent = createComponent<HTMLElement, ChartCardController>(CARD_SELECTOR, mountCardElement);
export { cardComponent };

export function renderCard(el: HTMLElement | null | undefined, options?: ChartCardOptions): ChartCardController | null {
 if (!el) return null;
 cardComponent.destroy(el);
 pendingCardOptions.set(el, options || {});
 if (!el.matches(CARD_SELECTOR)) el.classList.add("chart-card");
 return cardComponent.init(el)[0] ?? null;
}

function getModal(): HTMLElement {
 let modal = document.getElementById("chart-card-modal");
 if (!modal) {
 const wrapper = document.createElement("div");
 wrapper.innerHTML =
 '<div id="chart-card-modal" class="chart-card-modal modal" hidden>' +
 '<div class="chart-card-modal-panel" role="dialog" aria-modal="true" aria-labelledby="chart-card-modal-title">' +
 '<header class="chart-card-header">' +
 '<h3 class="chart-card-title" id="chart-card-modal-title"></h3><p class="chart-card-desc"></p>' +
 '<div class="chart-card-legend"></div>' +
 '<div class="chart-card-controls"></div></header>' +
 '<div class="chart-card-canvas"></div></div></div>';
 const created = wrapper.firstElementChild;
 if (!(created instanceof HTMLElement)) throw new Error("chart-card-modal creation failed");
 modal = created;
 const header = query<HTMLElement>(created, ".chart-card-header");
 header?.insertAdjacentHTML(
 "beforeend",
 `<button class="btn btn-icon modal-close" type="button" aria-label="${t('common.close', resolveLocale(document.documentElement).language)}"><span data-icon="x"></span></button>`
 );
 document.body.appendChild(created);
 Icons.hydrate(created);
 Modal.init(created);
 const modalCanvas = created.querySelector('.chart-card-canvas');
 if (modalCanvas) {
 modalCanvas.addEventListener('chartrender', (e: Event) => {
 const ctrl = (e as CustomEvent<CanvasController>).detail;
 if (ctrl && ctrl.element === modalCanvas) fillLegend(created, ctrl.chart);
 });
 }
 created.hidden = true;
 }
 return modal;
}

export function open(options?: ChartCardOptions): void {
 const o: ChartCardOptions = Object.assign({}, options || {});
 const modal = getModal();
 close();
 modalOptions.set(modal, o);
 const title = query<HTMLElement>(modal, ".chart-card-title");
 if (title) {
  title.textContent = o.title || "";
  title.style.textAlign = o.titleAlign === "center" ? "center" : "";
 }
 const desc = query<HTMLElement>(modal, ".chart-card-desc");
 if (desc) desc.textContent = o.description || "";
 Modal.open(modal, o.trigger);

 const canvas = query<ChartCanvas>(modal, ".chart-card-canvas");
 if (!canvas) return;
 paintChart(modal, canvas, o);
 renderControls(modal, o.controls, o);
}

export function update(patch: Partial<ChartCardOptions> | undefined): void {
 const modal = document.getElementById("chart-card-modal");
 if (!modal || modal.hidden || !patch) return;
 const next: ChartCardOptions = Object.assign({}, modalOptions.get(modal) || {}, patch);
 modalOptions.set(modal, next);
 const title = query<HTMLElement>(modal, ".chart-card-title");
 if (title) {
  title.textContent = next.title || "";
  title.style.textAlign = next.titleAlign === "center" ? "center" : "";
 }
 const desc = query<HTMLElement>(modal, ".chart-card-desc");
 if (desc) desc.textContent = next.description || "";

 const canvas = query<ChartCanvas>(modal, ".chart-card-canvas");
 if (!canvas) return;
 ChartInternal.destroy(canvas);
 canvas.classList.remove("chart-card-error");
 paintChart(modal, canvas, next);
 if ("controls" in patch) renderControls(modal, next.controls, next);
}

export function close(): void {
 const modal = document.getElementById("chart-card-modal");
 if (!modal) return;
 ChartInternal.destroy(modal.querySelector(".chart-card-canvas"));
 const slot = modal.querySelector<HTMLElement>(".chart-card-controls");
 if (slot) { slot.onchange = null; slot.onclick = null; }
 const legend = modal.querySelector<HTMLElement>(".chart-card-legend");
 if (legend) legend.onclick = null;
 Modal.close(modal);
}
