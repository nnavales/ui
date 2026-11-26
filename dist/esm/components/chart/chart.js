"use strict";
(() => {
    "use strict";
    const getCatalog = () => window.ChartCatalog || {};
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
    function toPx(value, root) {
        const text = String(value || "").trim();
        if (!text)
            return "12px";
        if (text.endsWith("px"))
            return text;
        if (text.endsWith("rem") || text.endsWith("em"))
            return parseFloat(text) * root + "px";
        return text;
    }
    function readTokens() {
        const style = getComputedStyle(document.documentElement);
        const get = (name) => style.getPropertyValue(name).trim();
        const root = parseFloat(style.fontSize) || 16;
        const result = {};
        Object.entries(TOKEN_MAP).forEach(([key, cssVar]) => {
            result[key] = get(cssVar);
        });
        Object.entries(SIZE_TOKENS).forEach(([key, cssVar]) => {
            result[key] = toPx(get(cssVar), root);
        });
        return result;
    }
    let tokens = readTokens();
    let scopedTokens = null;
    const mountedHosts = new Set();
    const renderedCanvases = new Set();
    function refreshTokens() {
        tokens = readTokens();
        refreshCharts();
        return tokens;
    }
    function resolveColor(value) {
        const active = scopedTokens || tokens;
        const key = value;
        if (active[key] !== undefined)
            return active[key];
        if (typeof value === "string" && value.startsWith("var(")) {
            const cssVar = value.slice(4, -1).trim();
            const name = Object.keys(TOKEN_MAP).find((entry) => TOKEN_MAP[entry] === cssVar);
            return name ? active[name] : value;
        }
        return value;
    }
    function tooltipBase() {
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
    function axisBase() {
        return {
            axisLine: { lineStyle: { color: tokens.border } },
            axisTick: { show: false },
            axisLabel: { color: tokens.mutedForeground, fontSize: 11, fontFamily: tokens.fontFamily },
        };
    }
    function categoryAxis(data) {
        return Object.assign({ type: "category", data: data || [] }, axisBase());
    }
    function valueAxis(max) {
        const axis = Object.assign({ type: "value" }, axisBase(), {
            splitLine: { lineStyle: { color: tokens.border, type: "dashed" } },
        });
        if (max != null)
            axis.max = max;
        return axis;
    }
    function legend(names) {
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
    const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    }[char]));
    const safeColor = (value) => /^(#[0-9a-fA-F]{3,8}|(rgb|rgba|hsl|hsla)\([0-9.,%\s]+\)|[a-zA-Z]+|var\(--[a-zA-Z0-9-]+\))$/.test(String(value || ""))
        ? value : "transparent";
    function tooltipRow(color, label, value) {
        const dot = `<span style="display:inline-block;width:8px;height:8px;border-radius:2px;background:${safeColor(color)};margin-right:6px"></span>`;
        return `<div style="display:flex;align-items:center;gap:4px;margin-top:2px;font-size:12px">${dot}${escapeHtml(label)}: <b>${escapeHtml(value)}</b></div>`;
    }
    function radius() {
        return parseFloat(tokens.radius) || 8;
    }
    function tooltipRows(rows, header) {
        return (header ? `<div style="font-size:${tokens.fontSizeXs};color:${tokens.mutedForeground};margin-bottom:4px">${escapeHtml(header)}</div>` : "") +
            rows.filter(Boolean).join("");
    }
    function baseOption() {
        return {
            backgroundColor: "transparent",
            animationDuration: 600,
            animationEasing: "cubicOut",
            textStyle: { fontFamily: tokens.fontFamily, fontSize: 11, color: tokens.mutedForeground },
            grid: { top: 28, left: 8, right: 12, bottom: 8, containLabel: true },
            tooltip: tooltipBase(),
        };
    }
    function seriesColor(series, name) {
        const style = series.itemStyle;
        if (style && style.color)
            return style.color;
        const data = Array.isArray(series.data) ? series.data : [];
        const match = data.find((item) => {
            const datum = item;
            return Boolean(datum && datum.name === name);
        }) || data[0];
        const matchObj = match;
        return matchObj && matchObj.itemStyle
            ? matchObj.itemStyle.color
            : null;
    }
    function normalizeLegend(option) {
        const legends = Array.isArray(option.legend)
            ? option.legend
            : (option.legend ? [option.legend] : []);
        const seriesList = option.series;
        if (!legends.length || !Array.isArray(seriesList))
            return;
        const seriesColors = new Map();
        const datumColors = new Map();
        seriesList.forEach((seriesValue) => {
            const series = seriesValue;
            if (series.name && !seriesColors.has(series.name)) {
                const color = seriesColor(series, series.name);
                if (color)
                    seriesColors.set(series.name, color);
            }
            const data = Array.isArray(series.data) ? series.data : [];
            data.forEach((item) => {
                const datum = item;
                if (datum && datum.name && datum.itemStyle && datum.itemStyle.color &&
                    !datumColors.has(datum.name)) {
                    datumColors.set(datum.name, datum.itemStyle.color);
                }
            });
        });
        const colors = new Map([...datumColors, ...seriesColors]);
        legends.forEach((entry) => {
            entry.icon = "roundRect";
            entry.itemWidth = 8;
            entry.itemHeight = 8;
            if (!Array.isArray(entry.data))
                return;
            const items = entry.data;
            entry.data = items.map((item) => {
                const name = typeof item === "string" ? item : item.name;
                const color = colors.get(name);
                if (!color)
                    return item;
                const solid = String(color).replace(/^(#[0-9a-f]{6})[0-9a-f]{2}$/i, "$1");
                const base = typeof item === "string" ? { name } : Object.assign({}, item);
                base.itemStyle = { color: solid };
                return base;
            });
        });
    }
    function render(el, option) {
        if (!el)
            return null;
        const canvas = el;
        const opt = option || {};
        if (!canvas.hasAttribute("role"))
            canvas.setAttribute("role", "img");
        if (!canvas.hasAttribute("aria-label")) {
            const title = opt.title?.[0]?.text
                || opt.title?.text
                || canvas.dataset.label;
            if (title)
                canvas.setAttribute("aria-label", String(title));
        }
        const echarts = window.echarts;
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
        const clearDetachTimer = () => {
            if (canvas._chartDetachTimer) {
                clearTimeout(canvas._chartDetachTimer);
                canvas._chartDetachTimer = null;
            }
        };
        const observer = new ResizeObserver(() => {
            if (canvas.isConnected) {
                clearDetachTimer();
                chart.resize();
            }
            else if (!canvas._chartDetachTimer) {
                canvas._chartDetachTimer = setTimeout(() => {
                    canvas._chartDetachTimer = null;
                    if (!canvas.isConnected && canvas._chart === chart)
                        destroy(canvas);
                }, 1000);
            }
        });
        observer.observe(canvas);
        canvas._chartObserver = observer;
        return {
            element: canvas,
            chart,
            update(next) { chart.setOption(next, true); },
            resize() { chart.resize(); },
            destroy() { destroy(canvas); },
        };
    }
    function destroy(el) {
        if (!el)
            return;
        const canvas = el;
        if (canvas._chartDetachTimer) {
            clearTimeout(canvas._chartDetachTimer);
            canvas._chartDetachTimer = null;
        }
        if (!canvas._chart)
            return;
        if (canvas._chartObserver)
            canvas._chartObserver.disconnect();
        canvas._chart.dispose();
        canvas._chart = null;
        canvas._chartObserver = null;
        renderedCanvases.delete(canvas);
    }
    function validate(id, data) {
        const preset = getCatalog()[id];
        if (!preset)
            return `Unknown chart: ${id}`;
        const keys = preset.dataKeys || [];
        const missing = keys.filter((key) => data == null || data[key] === undefined);
        if (missing.length)
            return `Missing data for ${id}: ${missing.join(", ")}`;
        const bag = data;
        const empty = keys.filter((key) => Array.isArray(bag[key]) && bag[key].length === 0);
        return empty.length ? `Empty data for ${id}: ${empty.join(", ")}` : null;
    }
    // Internal: paints a catalog preset into a canvas element.
    function paintPreset(el, id, data, colors, palette) {
        const preset = getCatalog()[id];
        if (!preset)
            return null;
        const error = validate(id, data);
        if (error)
            throw new Error(error);
        const previous = scopedTokens;
        scopedTokens = (colors || palette) ? Object.assign({}, tokens, colors || {}) : null;
        if (scopedTokens && palette)
            scopedTokens.palette = palette;
        try {
            return preset.render(el, data);
        }
        finally {
            scopedTokens = previous;
        }
    }
    // Public: one call for the common case. Card by default, `card: false`
    // for a bare chart. Accepts the legacy positional form too.
    function mount(el, options, data, colors) {
        if (!el)
            return null;
        const host = el;
        const o = typeof options === "string"
            ? { preset: options, data, colors }
            : (options || {});
        const error = validate(o.preset, o.data);
        if (error)
            throw new Error(error);
        const controller = renderCard(host, o);
        host._chartMountOptions = o;
        if (controller && controller.canvas)
            controller.canvas._chartHost = host;
        mountedHosts.add(host);
        return controller;
    }
    function refreshCharts() {
        [...mountedHosts].forEach((host) => {
            if (!host.isConnected)
                return;
            try {
                mount(host, host._chartMountOptions);
            }
            catch (_) { /* invalid host data */ }
        });
        [...renderedCanvases].forEach((el) => {
            if (el._chartHost || !el.isConnected || !el._chart)
                return;
            render(el, el._chartSource);
        });
    }
    window.Chart = {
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
            charts(count) {
                const active = scopedTokens || tokens;
                return [1, 2, 3, 4, 5, 6, 7, 8, 9]
                    .map((n) => active["chart" + n]).slice(0, count);
            },
        },
    };
    const iconsApi = () => window.Icons;
    const modalApi = () => window.Modal;
    const query = (root, selector) => root.querySelector(selector);
    const EXPAND_ICON = iconsApi().expand;
    function headerMarkup(options, buttonClass = "") {
        const h = options || {};
        const title = h.title ? `<h3 class="chart-card-title">${escapeHtml(h.title)}</h3>` : "";
        const description = h.description ? `<p class="chart-card-desc">${escapeHtml(h.description)}</p>` : "";
        const legend = h.legend ? '<div class="chart-card-legend"></div>' : "";
        const expand = h.expand
            ? `<button class="chart-card-expand btn${buttonClass} btn-icon btn-sm" type="button" aria-label="Expand">${EXPAND_ICON}</button>`
            : "";
        if (!title && !description && !legend && !expand)
            return "";
        return '<header class="chart-card-header">' + title + description + legend + expand + "</header>";
    }
    function fillLegend(root, chart) {
        const slot = root.querySelector(".chart-card-legend");
        if (!slot || !chart)
            return;
        const option = chart.getOption();
        const legends = Array.isArray(option.legend) ? option.legend : null;
        const first = legends && legends[0];
        const explicit = first && Array.isArray(first.data) && first.data.length
            ? first.data : null;
        const source = explicit || (Array.isArray(option.series) ? option.series
            .filter((entry) => Boolean(entry && entry.name))
            .map((entry) => {
            const datum = Array.isArray(entry.data)
                ? entry.data.find((item) => Boolean(item && item.itemStyle && item.itemStyle.color))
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
        const canvas = root.querySelector(".chart-card-canvas");
        if (canvas && canvas._chartSource)
            canvas._chartSource.legend = legendOption;
        chart.setOption({ legend: legendOption });
        slot.onclick = (event) => {
            const button = event.target.closest(".chart-card-legend-item");
            if (!button)
                return;
            const on = button.getAttribute("aria-pressed") !== "true";
            button.setAttribute("aria-pressed", String(on));
            chart.dispatchAction({ type: on ? "legendSelect" : "legendUnSelect", name: button.dataset.name });
        };
    }
    function renderControls(modal, controls, options) {
        const slot = modal.querySelector(".chart-card-controls");
        if (!slot)
            return;
        slot.innerHTML = "";
        slot.hidden = !controls || !controls.length;
        if (!controls || !controls.length)
            return;
        controls.forEach((control) => {
            const label = document.createElement("span");
            label.className = "chart-card-control-label";
            label.textContent = control.label || "";
            const values = Array.isArray(control.options) ? control.options : [];
            const current = control.value != null ? control.value : (values[0] && values[0].value);
            let field;
            if (control.type === "select") {
                field = document.createElement("select");
                field.className = "native-select";
                field.dataset.control = control.id;
                values.forEach((option) => {
                    const item = document.createElement("option");
                    item.value = String(option.value);
                    item.textContent = option.label != null ? String(option.label) : String(option.value);
                    if (String(option.value) === String(current))
                        item.selected = true;
                    field.appendChild(item);
                });
            }
            else {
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
        const change = (id, value, source) => {
            const detail = {
                control: id,
                value,
                source,
                options: modal._chartCardOptions || {},
            };
            modal.dispatchEvent(new CustomEvent("chartcardcontrolchange", { bubbles: true, detail }));
            const callback = modal._chartCardOptions && modal._chartCardOptions.onControlChange;
            if (typeof callback === "function") {
                const patch = callback(detail);
                if (patch && typeof patch === "object")
                    update(patch);
            }
        };
        slot.onchange = (event) => {
            const field = event.target.closest("[data-control]");
            if (field && field.tagName === "SELECT")
                change(field.dataset.control, field.value, field);
        };
        slot.onclick = (event) => {
            const button = event.target.closest("button[data-control]");
            if (!button)
                return;
            slot.querySelectorAll(`button[data-control="${button.dataset.control}"]`).forEach((other) => {
                other.setAttribute("aria-pressed", String(other === button));
            });
            change(button.dataset.control, button.dataset.value, button);
        };
    }
    function paintChart(host, canvas, options) {
        try {
            const controller = paintPreset(canvas, options.preset, options.data, options.colors, options.palette);
            canvas._chartCardError = null;
            if (host !== canvas)
                fillLegend(host, controller && controller.chart);
            return controller;
        }
        catch (error) {
            canvas._chartCardError = error;
            canvas.textContent = "Could not render";
            canvas.classList.add("chart-card-error");
            console.error("Chart:", options.preset, error);
            return null;
        }
    }
    function renderCard(el, options) {
        if (!el)
            return null;
        // Replacing innerHTML detaches the old canvas; without an explicit
        // teardown its ECharts instance and ResizeObserver stay alive.
        const previousCanvas = el.querySelector(".chart-card-canvas");
        if (previousCanvas)
            destroy(previousCanvas);
        const o = options || {};
        const h = o.header || o;
        const hasCard = o.card !== false;
        const showHeader = o.header !== false && o.header !== null;
        const fullHeader = showHeader ? headerMarkup(h, hasCard ? "" : " btn-ghost") : "";
        const legendStrip = !fullHeader && h.legend
            ? '<header class="chart-card-header chart-card-legend-strip"><div class="chart-card-legend"></div></header>'
            : "";
        const header = fullHeader || legendStrip;
        el.className = (hasCard ? "chart-card" : "chart-chrome") + (header ? " chart-card--header" : "");
        el.innerHTML = (header || "") + '<div class="chart-card-canvas"></div>';
        const canvas = query(el, ".chart-card-canvas");
        if (!canvas.hasAttribute("data-label") && el.dataset.label) {
            canvas.setAttribute("data-label", el.dataset.label);
        }
        const controller = paintChart(el, canvas, o);
        const error = canvas._chartCardError || null;
        const expandButton = el.querySelector(".chart-card-expand");
        const openOptions = () => ({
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
                if (controller && controller.update)
                    controller.update(next);
            },
            resize() { if (controller && controller.resize)
                controller.resize(); },
            open() { open(openOptions()); },
            close() { close(); },
            destroy() { destroy(canvas); },
        };
    }
    function getModal() {
        let modal = document.getElementById("chart-card-modal");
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
            const created = wrapper.firstElementChild;
            modal = created;
            query(created, ".chart-card-header").insertAdjacentHTML("beforeend", '<button class="btn btn-icon btn-sm" type="button" data-modal-close aria-label="Close"><span data-icon="x"></span></button>');
            document.body.appendChild(created);
            iconsApi().hydrate(created);
            modalApi().init(created);
            created.hidden = true;
        }
        return modal;
    }
    function open(options) {
        const o = Object.assign({}, options || {});
        const modal = getModal();
        close();
        modal._chartCardOptions = o;
        query(modal, ".chart-card-title").textContent = o.title || "";
        query(modal, ".chart-card-desc").textContent = o.description || "";
        modalApi().open(modal, o.trigger);
        const canvas = query(modal, ".chart-card-canvas");
        paintChart(modal, canvas, o);
        renderControls(modal, o.controls, o);
    }
    function update(patch) {
        const modal = document.getElementById("chart-card-modal");
        if (!modal || modal.hidden || !patch)
            return;
        const next = Object.assign({}, modal._chartCardOptions || {}, patch);
        modal._chartCardOptions = next;
        query(modal, ".chart-card-title").textContent = next.title || "";
        query(modal, ".chart-card-desc").textContent = next.description || "";
        const canvas = query(modal, ".chart-card-canvas");
        destroy(canvas);
        canvas.classList.remove("chart-card-error");
        paintChart(modal, canvas, next);
        if ("controls" in patch)
            renderControls(modal, next.controls, next);
    }
    function close() {
        const modal = document.getElementById("chart-card-modal");
        if (!modal)
            return;
        destroy(modal.querySelector(".chart-card-canvas"));
        modalApi().close(modal);
    }
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", refreshTokens);
    }
    else {
        refreshTokens();
    }
})();
