




(() => {
    "use strict";

    type OptionPrimitive = string | number | boolean | null | undefined;
    type OptionFn = (...args: unknown[]) => unknown;
    type OptionValue = OptionPrimitive | OptionValue[] | OptionObject | OptionFn;

    interface OptionObject {
        [key: string]: OptionValue;
    }

    interface ChartOption extends OptionObject {
        title?: OptionValue;
        tooltip?: OptionValue;
        legend?: OptionValue;
        series?: OptionValue;
        xAxis?: OptionValue;
        yAxis?: OptionValue;
        grid?: OptionValue;
    }

    type ChartData = Record<string, unknown>;
    type Tokens = Record<string, string>;
    type ScopedTokens = Tokens & { palette?: string[] };
    type TokenOverrides = Record<string, string>;

    interface EChartsInstance {
        getOption(): ChartOption;
        setOption(option: ChartOption, notMerge?: boolean): void;
        dispatchAction(action: { type: string; name?: string }): void;
        resize(): void;
        dispose(): void;
    }

    interface EChartsLib {
        init(el: HTMLElement, theme: null, opts: { renderer: string }): EChartsInstance;
    }

    interface ChartController {
        element: HTMLElement;
        chart: EChartsInstance;
        update(next: ChartOption): void;
        resize(): void;
        destroy(): void;
    }

    interface Preset {
        dataKeys?: string[] | null;
        render(el: HTMLElement, data: ChartData): ChartController | null;
        [key: string]: unknown;
    }

    type Catalog = Record<string, Preset | undefined>;

    type MountOptions = CardOptions;

    type ChartCanvas = HTMLElement & {
        _chartSource?: ChartOption;
        _chart?: EChartsInstance | null;
        _chartDetachTimer?: ReturnType<typeof setTimeout> | null;
        _chartObserver?: ResizeObserver | null;
        _chartHost?: HTMLElement | null;
        _chartMountOptions?: MountOptions;
        _chartCardError?: unknown;
    };

    type ChartUI = {
        baseOption(): ChartOption;
        tooltipBase(): OptionObject;
        axisBase(): OptionObject;
        categoryAxis(data: OptionValue[] | null | undefined): OptionObject;
        valueAxis(max?: number | string | null): OptionObject;
        legend(names: OptionValue[] | null | undefined): OptionObject;
        tooltipRow(color: OptionValue, label: unknown, value: unknown): string;
        tooltipRows(rows: string[], header?: unknown): string;
        resolveColor(value: unknown): unknown;
        radius(): number;
        palette(): string[] | null;
        charts(count: number): string[];
    };

    type ChartAPI = {
        render: typeof render;
        mount: typeof mount;
        destroy: typeof destroy;
        validate: typeof validate;
        refreshTokens: typeof refreshTokens;
        _paint: typeof paintPreset;
        open: typeof open;
        close: typeof close;
        update: typeof update;
        readonly catalog: Catalog;
        readonly tokens: Tokens | ScopedTokens;
        ui: ChartUI;
    };

    const getCatalog = (): Catalog =>
        (window as unknown as { ChartCatalog?: Catalog }).ChartCatalog || {};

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
    type TokenKey = keyof typeof TOKEN_MAP;
    type SizeTokenKey = keyof typeof SIZE_TOKENS;

    function toPx(value: unknown, root: number): string {
        const text = String(value || "").trim();
        if (!text) return "12px";
        if (text.endsWith("px")) return text;
        if (text.endsWith("rem") || text.endsWith("em")) return parseFloat(text) * root + "px";
        return text;
    }

    function readTokens(): Tokens {
        const style = getComputedStyle(document.documentElement);
        const get = (name: string): string => style.getPropertyValue(name).trim();
        const root = parseFloat(style.fontSize) || 16;
        const result: Tokens = {};
        (Object.entries(TOKEN_MAP) as [TokenKey, string][]).forEach(([key, cssVar]) => {
            result[key] = get(cssVar);
        });
        (Object.entries(SIZE_TOKENS) as [SizeTokenKey, string][]).forEach(([key, cssVar]) => {
            result[key] = toPx(get(cssVar), root);
        });
        return result;
    }

    let tokens: Tokens = readTokens();
    let scopedTokens: ScopedTokens | null = null;
    const mountedHosts = new Set<HTMLElement>();
    const renderedCanvases = new Set<ChartCanvas>();

    function refreshTokens(): Tokens {
        tokens = readTokens();
        refreshCharts();
        return tokens;
    }

    function resolveColor(value: unknown): unknown {
        const active = scopedTokens || tokens;
        const key = value as string;
        if (active[key] !== undefined) return active[key];
        if (typeof value === "string" && value.startsWith("var(")) {
            const cssVar = value.slice(4, -1).trim();
            const name = Object.keys(TOKEN_MAP).find(
                (entry) => TOKEN_MAP[entry as TokenKey] === cssVar
            );
            return name ? active[name] : value;
        }
        return value;
    }

    function tooltipBase(): OptionObject {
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

    function axisBase(): OptionObject {
        return {
            axisLine: { lineStyle: { color: tokens.border } },
            axisTick: { show: false },
            axisLabel: { color: tokens.mutedForeground, fontSize: 11, fontFamily: tokens.fontFamily },
        };
    }

    function categoryAxis(data: OptionValue[] | null | undefined): OptionObject {
        return Object.assign({ type: "category", data: data || [] }, axisBase());
    }

    function valueAxis(max?: number | string | null): OptionObject {
        const axis = Object.assign({ type: "value" }, axisBase(), {
            splitLine: { lineStyle: { color: tokens.border, type: "dashed" } },
        });
        if (max != null) axis.max = max;
        return axis;
    }

    function legend(names: OptionValue[] | null | undefined): OptionObject {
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

    const escapeHtml = (value: unknown): string => String(value ?? "").replace(/[&<>"']/g, (char) => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    } as Record<string, string>)[char]);

    const safeColor = (value: OptionValue): OptionValue =>
        /^(#[0-9a-fA-F]{3,8}|(rgb|rgba|hsl|hsla)\([0-9.,%\s]+\)|[a-zA-Z]+|var\(--[a-zA-Z0-9-]+\))$/.test(String(value || ""))
            ? value : "transparent";

    function tooltipRow(color: OptionValue, label: unknown, value: unknown): string {
        const dot = `<span style="display:inline-block;width:8px;height:8px;border-radius:2px;background:${safeColor(color)};margin-right:6px"></span>`;
        return `<div style="display:flex;align-items:center;gap:4px;margin-top:2px;font-size:12px">${dot}${escapeHtml(label)}: <b>${escapeHtml(value)}</b></div>`;
    }

    function radius(): number {
        return parseFloat(tokens.radius) || 8;
    }

    function tooltipRows(rows: string[], header?: unknown): string {
        return (header ? `<div style="font-size:${tokens.fontSizeXs};color:${tokens.mutedForeground};margin-bottom:4px">${escapeHtml(header)}</div>` : "") +
            rows.filter(Boolean).join("");
    }

    function baseOption(): ChartOption {
        return {
            backgroundColor: "transparent",
            animationDuration: 600,
            animationEasing: "cubicOut",
            textStyle: { fontFamily: tokens.fontFamily, fontSize: 11, color: tokens.mutedForeground },
            grid: { top: 28, left: 8, right: 12, bottom: 8, containLabel: true },
            tooltip: tooltipBase(),
        };
    }

    function seriesColor(series: OptionObject, name: unknown): OptionValue {
        const style = series.itemStyle as OptionObject | undefined;
        if (style && style.color) return style.color;
        const data = Array.isArray(series.data) ? series.data : [];
        const match = data.find((item) => {
            const datum = item as OptionObject | null | undefined;
            return Boolean(datum && datum.name === name);
        }) || data[0];
        const matchObj = match as OptionObject | null | undefined;
        return matchObj && matchObj.itemStyle
            ? (matchObj.itemStyle as OptionObject).color
            : null;
    }

    function normalizeLegend(option: ChartOption): void {
        const legends: OptionObject[] = Array.isArray(option.legend)
            ? option.legend as OptionObject[]
            : (option.legend ? [option.legend as OptionObject] : []);
        const seriesList = option.series as OptionValue[] | undefined;
        if (!legends.length || !Array.isArray(seriesList)) return;

        const seriesColors = new Map<OptionValue, OptionValue>();
        const datumColors = new Map<OptionValue, OptionValue>();
        seriesList.forEach((seriesValue) => {
            const series = seriesValue as OptionObject;
            if (series.name && !seriesColors.has(series.name)) {
                const color = seriesColor(series, series.name);
                if (color) seriesColors.set(series.name, color);
            }
            const data = Array.isArray(series.data) ? series.data : [];
            data.forEach((item) => {
                const datum = item as OptionObject | null | undefined;
                if (datum && datum.name && datum.itemStyle && (datum.itemStyle as OptionObject).color &&
                    !datumColors.has(datum.name)) {
                    datumColors.set(datum.name, (datum.itemStyle as OptionObject).color);
                }
            });
        });
        const colors = new Map([...datumColors, ...seriesColors]);

        legends.forEach((entry) => {
            entry.icon = "roundRect";
            entry.itemWidth = 8;
            entry.itemHeight = 8;
            if (!Array.isArray(entry.data)) return;
            const items = entry.data as OptionValue[];
            entry.data = items.map((item) => {
                const name = typeof item === "string" ? item : (item as OptionObject).name;
                const color = colors.get(name);
                if (!color) return item;
                const solid = String(color).replace(/^(#[0-9a-f]{6})[0-9a-f]{2}$/i, "$1");
                const base: OptionObject = typeof item === "string" ? { name } : Object.assign({}, item as OptionObject);
                base.itemStyle = { color: solid };
                return base;
            });
        });
    }

    function render(el: HTMLElement | null | undefined, option?: ChartOption | null): ChartController | null {
        if (!el) return null;
        const canvas = el as ChartCanvas;
        const opt = option || {};
        if (!canvas.hasAttribute("role")) canvas.setAttribute("role", "img");
        if (!canvas.hasAttribute("aria-label")) {
            const title = ((opt.title as OptionObject | undefined)?.[0] as OptionObject | undefined)?.text
                || (opt.title as OptionObject | undefined)?.text
                || canvas.dataset.label;
            if (title) canvas.setAttribute("aria-label", String(title));
        }
        const echarts = (window as unknown as { echarts?: EChartsLib }).echarts;
        if (typeof echarts === "undefined") {
            canvas.textContent = "ECharts unavailable";
            return null;
        }
        destroy(canvas);
        canvas._chartSource = opt;
        renderedCanvases.add(canvas);

        normalizeLegend(opt);
        const chart = echarts.init(canvas, null, { renderer: "svg" });
        chart.setOption(opt, true);
        canvas._chart = chart;
        canvas._chartDetachTimer = null;

        // Consumers should call destroy() when removing a chart element so the
        // ECharts instance and this observer are released. As a fallback, a detach
        // starts a short grace period so a transient DOM move can be reversed;
        // only a chart still detached when it expires is disposed.
        const clearDetachTimer = (): void => {
            if (canvas._chartDetachTimer) {
                clearTimeout(canvas._chartDetachTimer);
                canvas._chartDetachTimer = null;
            }
        };
        const observer = new ResizeObserver(() => {
            if (canvas.isConnected) {
                clearDetachTimer();
                chart.resize();
            } else if (!canvas._chartDetachTimer) {
                canvas._chartDetachTimer = setTimeout(() => {
                    canvas._chartDetachTimer = null;
                    if (!canvas.isConnected && canvas._chart === chart) destroy(canvas);
                }, 1000);
            }
        });
        observer.observe(canvas);
        canvas._chartObserver = observer;

        return {
            element: canvas,
            chart,
            update(next: ChartOption) { chart.setOption(next, true); },
            resize() { chart.resize(); },
            destroy() { destroy(canvas); },
        };
    }

    function destroy(el: HTMLElement | null | undefined): void {
        if (!el) return;
        const canvas = el as ChartCanvas;
        if (canvas._chartDetachTimer) {
            clearTimeout(canvas._chartDetachTimer);
            canvas._chartDetachTimer = null;
        }
        if (!canvas._chart) return;
        if (canvas._chartObserver) canvas._chartObserver.disconnect();
        canvas._chart.dispose();
        canvas._chart = null;
        canvas._chartObserver = null;
        renderedCanvases.delete(canvas);
    }

    function validate(id: string | null | undefined, data: ChartData | null | undefined): string | null {
        const preset = getCatalog()[id as string];
        if (!preset) return `Unknown chart: ${id}`;
        const keys = preset.dataKeys || [];
        const missing = keys.filter((key) => data == null || data[key] === undefined);
        if (missing.length) return `Missing data for ${id}: ${missing.join(", ")}`;
        const bag = data as ChartData;
        const empty = keys.filter((key) => Array.isArray(bag[key]) && (bag[key] as unknown[]).length === 0);
        return empty.length ? `Empty data for ${id}: ${empty.join(", ")}` : null;
    }

    // Internal: paints a catalog preset into a canvas element.
    function paintPreset(
        el: HTMLElement,
        id: string | null | undefined,
        data: ChartData | null | undefined,
        colors?: TokenOverrides | null,
        palette?: string[] | null,
    ): ChartController | null {
        const preset = getCatalog()[id as string];
        if (!preset) return null;
        const error = validate(id, data);
        if (error) throw new Error(error);
        const previous = scopedTokens;
        scopedTokens = (colors || palette) ? Object.assign({}, tokens, colors || {}) : null;
        if (scopedTokens && palette) scopedTokens.palette = palette;
        try {
            return preset.render(el, data as ChartData);
        } finally {
            scopedTokens = previous;
        }
    }

    // Public: one call for the common case. Card by default, `card: false`
    // for a bare chart. Accepts the legacy positional form too.
    function mount(
        el: HTMLElement | null | undefined,
        options?: string | MountOptions | null,
        data?: ChartData | null,
        colors?: TokenOverrides | null,
    ): CardController | ChartController | null {
        if (!el) return null;
        const host = el as ChartCanvas;
        const o: MountOptions = typeof options === "string"
            ? { preset: options, data, colors }
            : (options || {});
        const error = validate(o.preset, o.data as ChartData | null);
        if (error) throw new Error(error);
        const controller = renderCard(host, o);
        host._chartMountOptions = o;
        if (controller && controller.canvas) (controller.canvas as ChartCanvas)._chartHost = host;
        mountedHosts.add(host);
        return controller;
    }

    function refreshCharts(): void {
        [...mountedHosts].forEach((host) => {
            if (!host.isConnected) return;
            try { mount(host, (host as ChartCanvas)._chartMountOptions); } catch (_) { /* invalid host data */ }
        });
        [...renderedCanvases].forEach((el) => {
            if (el._chartHost || !el.isConnected || !el._chart) return;
            render(el, el._chartSource);
        });
    }

    (window as unknown as { Chart: ChartAPI }).Chart = {
        render,
        mount,
        destroy,
        validate,
        refreshTokens,
        _paint: paintPreset,
        open,
        close,
        update,
        get catalog() { return getCatalog(); },
        get tokens() { return scopedTokens || tokens; },
        ui: {
            baseOption, tooltipBase, axisBase, categoryAxis, valueAxis,
            legend, tooltipRow, tooltipRows, resolveColor, radius,
            palette() { return (scopedTokens && scopedTokens.palette) || null; },
            charts(count: number) {
                const active = scopedTokens || tokens;
                return [1, 2, 3, 4, 5, 6, 7, 8, 9]
                    .map((n) => active["chart" + n]).slice(0, count);
            },
        },
    };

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
    type CardOptions = {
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
    type CardController = {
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

    const iconsApi = () => (window as unknown as {
        Icons: { expand: string; hydrate(root?: ParentNode): void };
    }).Icons;
    const modalApi = () => (window as unknown as {
        Modal: {
            init(root?: ParentNode): void;
            open(host: HTMLElement | null | undefined, trigger?: HTMLElement | null): void;
            close(host: HTMLElement | null | undefined): void;
        };
    }).Modal;
    const query = <T extends Element>(root: ParentNode, selector: string): T =>
        root.querySelector<T>(selector) as T;

    const EXPAND_ICON = iconsApi().expand;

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
                    (datum && datum.itemStyle.color) || tokens.chart1;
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

    function renderCard(el: HTMLElement | null | undefined, options?: CardOptions): CardController | null {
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
            iconsApi().hydrate(created);
            modalApi().init(created);
            created.hidden = true;
        }
        return modal;
    }

    function open(options?: CardOptions): void {
        const o: CardOptions = Object.assign({}, options || {});
        const modal = getModal();
        close();
        modal._chartCardOptions = o;
        query<HTMLElement>(modal, ".chart-card-title").textContent = o.title || "";
        query<HTMLElement>(modal, ".chart-card-desc").textContent = o.description || "";
        modalApi().open(modal, o.trigger);

        const canvas = query<ChartCanvas>(modal, ".chart-card-canvas");
        paintChart(modal, canvas, o);
        renderControls(modal, o.controls, o);
    }

    function update(patch: Partial<CardOptions> | undefined): void {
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

    function close(): void {
        const modal = document.getElementById("chart-card-modal") as ModalHost | null;
        if (!modal) return;
        destroy(modal.querySelector(".chart-card-canvas"));
        modalApi().close(modal);
    }


    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", refreshTokens);
    } else {
        refreshTokens();
    }
})();
