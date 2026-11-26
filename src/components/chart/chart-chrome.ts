import { Icons } from "../icon/icons.js";
import { Modal } from "../modal/modal.js";
import { destroy, escapeHtml, getScopedTokens, paintPreset } from "./chart.js";
import type { ChartCanvas, ChartController, ChartData, ChartOption, EChartsInstance, OptionObject, TokenOverrides } from "./chart.js";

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
type ControlChangeDetail = {
    control: string | undefined;
    value: string | number | undefined;
    source: HTMLElement;
    options: CardOptions;
};
export type CardOptions = {
    title?: string;
    description?: string;
    legend?: boolean;
    expand?: boolean;
    controls?: Control[];
    onControlChange?: (detail: ControlChangeDetail) => Partial<CardOptions> | void;
    preset?: string;
    data?: unknown;
    colors?: TokenOverrides | null;
    palette?: unknown;
    card?: boolean;
    header?: CardOptions | boolean | null;
    trigger?: HTMLElement | null;
};
type ModalHost = HTMLElement & { _chartCardOptions?: CardOptions };
export type CardController = {
    element: HTMLElement;
    canvas: ChartCanvas;
    chart: EChartsInstance | null | undefined;
    error: unknown;
    update(next: Partial<CardOptions>): void;
    resize(): void;
    open(): void;
    close(): void;
    destroy(): void;
};

const query = <T extends Element>(root: ParentNode, selector: string): T =>
    root.querySelector<T>(selector) as T;

const EXPAND_ICON = Icons.expand;

function headerMarkup(options: CardOptions | undefined, buttonClass = ""): string {
    const h = options || {};
    const title = h.title ? `<h3 class="chart-card-title">${escapeHtml(h.title)}</h3>` : "";
    const description = h.description ? `<p class="chart-card-desc">${escapeHtml(h.description)}</p>` : "";
    const legend = h.legend ? '<div class="chart-card-legend"></div>' : "";
    const expand = h.expand
        ? `<button class="chart-card-expand btn${buttonClass} btn-icon btn-sm" type="button" aria-label="Expand">${EXPAND_ICON}</button>`
        : "";
    if (!title && !description && !legend && !expand) return "";
    return '<header class="chart-card-header">' + title + description + legend + expand + "</header>";
}

function fillLegend(root: HTMLElement, chart: EChartsInstance | null | undefined): void {
    const slot = root.querySelector<HTMLElement>(".chart-card-legend");
    if (!slot || !chart) return;
    const option = chart.getOption();
    const legends = Array.isArray(option.legend) ? option.legend as OptionObject[] : null;
    const first = legends && legends[0];
    const explicit = first && Array.isArray(first.data) && first.data.length
        ? first.data as LegendItem[] : null;
    const source: LegendItem[] = explicit || (Array.isArray(option.series) ? (option.series as SeriesEntry[])
        .filter((entry): entry is SeriesEntry & { name: string } => Boolean(entry && entry.name))
        .map((entry): LegendItem => {
            const datum = Array.isArray(entry.data)
                ? entry.data.find((item): item is DataItem & { itemStyle: { color: string } } =>
                    Boolean(item && item.itemStyle && item.itemStyle.color))
                : undefined;
            const color = (entry.itemStyle && entry.itemStyle.color) ||
                (entry.lineStyle && entry.lineStyle.color) ||
                (datum && datum.itemStyle.color) || getScopedTokens().chart1;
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
        const color = (typeof item !== "string" && item.itemStyle && item.itemStyle.color) || "";
        return `<button class="chart-card-legend-item" type="button" data-name="${escapeHtml(name)}" aria-pressed="true">` +
            `<i style="background:${escapeHtml(color)}"></i>${escapeHtml(name)}</button>`;
    }).join("");

    const names = source.map((item) => typeof item === "string" ? item : item.name);
    const legendOption = { show: false, data: names };
    const canvas = root.querySelector<ChartCanvas>(".chart-card-canvas");
    if (canvas && canvas._chartSource) canvas._chartSource.legend = legendOption;
    chart.setOption({ legend: legendOption });

    slot.onclick = (event: MouseEvent) => {
        const button = (event.target as Element).closest<HTMLButtonElement>(".chart-card-legend-item");
        if (!button) return;
        const on = button.getAttribute("aria-pressed") !== "true";
        button.setAttribute("aria-pressed", String(on));
        chart.dispatchAction({ type: on ? "legendSelect" : "legendUnSelect", name: button.dataset.name });
    };
}

function renderControls(modal: ModalHost, controls: Control[] | undefined, options: CardOptions): void {
    const slot = modal.querySelector<HTMLElement>(".chart-card-controls");
    if (!slot) return;
    slot.innerHTML = "";
    slot.hidden = !controls || !controls.length;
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
            field.dataset.control = control.id;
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
                button.className = "btn btn-sm btn-secondary";
                button.type = "button";
                button.dataset.control = control.id;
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
            options: modal._chartCardOptions || {},
        };
        modal.dispatchEvent(new CustomEvent("chartcardcontrolchange", { bubbles: true, detail }));
        const callback = modal._chartCardOptions && modal._chartCardOptions.onControlChange;
        if (typeof callback === "function") {
            const patch = callback(detail);
            if (patch && typeof patch === "object") update(patch);
        }
    };

    slot.onchange = (event: Event) => {
        const field = (event.target as Element).closest<HTMLSelectElement>("[data-control]");
        if (field && field.tagName === "SELECT") change(field.dataset.control, field.value, field);
    };
    slot.onclick = (event: MouseEvent) => {
        const button = (event.target as Element).closest<HTMLButtonElement>("button[data-control]");
        if (!button) return;
        slot.querySelectorAll(`button[data-control="${button.dataset.control}"]`).forEach((other) => {
            other.setAttribute("aria-pressed", String(other === button));
        });
        change(button.dataset.control, button.dataset.value, button);
    };
}

function paintChart(host: HTMLElement, canvas: ChartCanvas, options: CardOptions): ChartController | null {
    try {
        const controller = paintPreset(
            canvas, options.preset, options.data as ChartData | null,
            options.colors, options.palette as string[] | null);
        canvas._chartCardError = null;
        if (host !== canvas) fillLegend(host, controller && controller.chart);
        return controller;
    } catch (error) {
        canvas._chartCardError = error;
        canvas.textContent = "Could not render";
        canvas.classList.add("chart-card-error");
        console.error("Chart:", options.preset, error);
        return null;
    }
}

export function renderCard(el: HTMLElement | null | undefined, options?: CardOptions): CardController | null {
    if (!el) return null;
    // Replacing innerHTML detaches the old canvas; without an explicit
    // teardown its ECharts instance and ResizeObserver stay alive.
    const previousCanvas = el.querySelector<HTMLElement>(".chart-card-canvas");
    if (previousCanvas) destroy(previousCanvas);

    const o = options || {};
    const h = (o.header as CardOptions | undefined) || o;
    const hasCard = o.card !== false;
    const showHeader = o.header !== false && o.header !== null;
    const fullHeader = showHeader ? headerMarkup(h, hasCard ? "" : " btn-ghost") : "";
    const legendStrip = !fullHeader && h.legend
        ? '<header class="chart-card-header chart-card-legend-strip"><div class="chart-card-legend"></div></header>'
        : "";
    const header = fullHeader || legendStrip;
    el.className = (hasCard ? "chart-card" : "chart-chrome") + (header ? " chart-card--header" : "");
    el.innerHTML = (header || "") + '<div class="chart-card-canvas"></div>';

    const canvas = query<ChartCanvas>(el, ".chart-card-canvas");
    if (!canvas.hasAttribute("data-label") && el.dataset.label) {
        canvas.setAttribute("data-label", el.dataset.label);
    }
    const controller = paintChart(el, canvas, o);
    const error = canvas._chartCardError || null;
    const expandButton = el.querySelector<HTMLButtonElement>(".chart-card-expand");

    const openOptions = (): CardOptions => ({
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
        update(next) {
            if (controller && controller.update) controller.update(next as unknown as ChartOption);
        },
        resize() { if (controller && controller.resize) controller.resize(); },
        open() { open(openOptions()); },
        close() { close(); },
        destroy() { destroy(canvas); },
    };
}

function getModal(): ModalHost {
    let modal = document.getElementById("chart-card-modal") as ModalHost | null;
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
        const created = wrapper.firstElementChild as ModalHost;
        modal = created;
        query<HTMLElement>(created, ".chart-card-header").insertAdjacentHTML(
            "beforeend",
            '<button class="btn btn-icon btn-sm" type="button" data-modal-close aria-label="Close"><span data-icon="x"></span></button>'
        );
        document.body.appendChild(created);
        Icons.hydrate(created);
        Modal.init(created);
        created.hidden = true;
    }
    return modal;
}

export function open(options?: CardOptions): void {
    const o: CardOptions = Object.assign({}, options || {});
    const modal = getModal();
    close();
    modal._chartCardOptions = o;
    query<HTMLElement>(modal, ".chart-card-title").textContent = o.title || "";
    query<HTMLElement>(modal, ".chart-card-desc").textContent = o.description || "";
    Modal.open(modal, o.trigger);

    const canvas = query<ChartCanvas>(modal, ".chart-card-canvas");
    paintChart(modal, canvas, o);
    renderControls(modal, o.controls, o);
}

export function update(patch: Partial<CardOptions> | undefined): void {
    const modal = document.getElementById("chart-card-modal") as ModalHost | null;
    if (!modal || modal.hidden || !patch) return;
    const next: CardOptions = Object.assign({}, modal._chartCardOptions || {}, patch);
    modal._chartCardOptions = next;
    query<HTMLElement>(modal, ".chart-card-title").textContent = next.title || "";
    query<HTMLElement>(modal, ".chart-card-desc").textContent = next.description || "";

    const canvas = query<ChartCanvas>(modal, ".chart-card-canvas");
    destroy(canvas);
    canvas.classList.remove("chart-card-error");
    paintChart(modal, canvas, next);
    if ("controls" in patch) renderControls(modal, next.controls, next);
}

export function close(): void {
    const modal = document.getElementById("chart-card-modal") as ModalHost | null;
    if (!modal) return;
    destroy(modal.querySelector(".chart-card-canvas"));
    Modal.close(modal);
}
