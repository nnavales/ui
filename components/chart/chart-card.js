












(() => {
    "use strict";

    const EXPAND_ICON =
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3H5a2 2 0 0 0-2 2v3"></path><path d="M16 3h3a2 2 0 0 1 2 2v3"></path><path d="M21 16v3a2 2 0 0 1-2 2h-3"></path><path d="M3 16v3a2 2 0 0 0 2 2h3"></path></svg>';

    function escapeHtml(value) {
        return String(value == null ? "" : value).replace(/[&<>"']/g, (char) => ({
            "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
        })[char]);
    }

    function headerMarkup(options) {
        const h = options || {};
        const title = h.title ? `<h3 class="chart-card-title">${escapeHtml(h.title)}</h3>` : "";
        const description = h.description ? `<p class="chart-card-desc">${escapeHtml(h.description)}</p>` : "";
        const legend = h.legend ? '<div class="chart-card-legend"></div>' : "";
        const expand = h.expand
            ? `<button class="chart-card-expand btn btn-icon btn-sm btn-ghost" type="button" aria-label="Expand">${EXPAND_ICON}</button>`
            : "";
        if (!title && !description && !legend && !expand) return "";
        return '<header class="chart-card-header">' + title + description + legend + expand + "</header>";
    }

    function fillLegend(root, chart) {
        const slot = root.querySelector(".chart-card-legend");
        if (!slot || !chart) return;
        const option = chart.getOption();
        const source = Array.isArray(option.legend) && option.legend[0];
        if (!source || !Array.isArray(source.data) || !source.data.length) {
            slot.innerHTML = "";
            slot.hidden = true;
            return;
        }
        slot.hidden = false;
        slot.innerHTML = source.data.map((item) => {
            const name = typeof item === "string" ? item : item.name;
            const color = item && item.itemStyle && item.itemStyle.color || "";
            return `<button class="chart-card-legend-item" type="button" data-name="${escapeHtml(name)}" aria-pressed="true">` +
                `<i style="background:${escapeHtml(color)}"></i>${escapeHtml(name)}</button>`;
        }).join("");

        chart.setOption({ legend: { show: false } });

        slot.onclick = (event) => {
            const button = event.target.closest(".chart-card-legend-item");
            if (!button) return;
            const on = button.getAttribute("aria-pressed") !== "true";
            button.setAttribute("aria-pressed", String(on));
            chart.dispatchAction({ type: on ? "legendSelect" : "legendUnSelect", name: button.dataset.name });
        };
    }

    function renderControls(modal, controls, options) {
        const slot = modal.querySelector(".chart-card-controls");
        if (!slot) return;
        slot.innerHTML = "";
        slot.hidden = !controls || !controls.length;
        if (slot.hidden) return;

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
                    item.value = option.value;
                    item.textContent = option.label != null ? option.label : option.value;
                    if (String(option.value) === String(current)) item.selected = true;
                    field.appendChild(item);
                });
            } else {
                field = document.createElement("div");
                field.className = "btn-group";
                field.setAttribute("role", "group");
                values.forEach((option) => {
                    const button = document.createElement("button");
                    button.className = "btn btn-sm";
                    button.type = "button";
                    button.dataset.control = control.id;
                    button.dataset.value = option.value;
                    button.setAttribute("aria-pressed", String(String(option.value) === String(current)));
                    button.textContent = option.label != null ? option.label : option.value;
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
            const detail = { control: id, value, source, options: modal._chartCardOptions || {} };
            modal.dispatchEvent(new CustomEvent("chartcardcontrolchange", { bubbles: true, detail }));
            const callback = modal._chartCardOptions && modal._chartCardOptions.onControlChange;
            if (typeof callback === "function") {
                const patch = callback(detail);
                if (patch && typeof patch === "object") update(patch);
            }
        };

        slot.onchange = (event) => {
            const field = event.target.closest("[data-control]");
            if (field && field.tagName === "SELECT") change(field.dataset.control, field.value, field);
        };
        slot.onclick = (event) => {
            const button = event.target.closest("button[data-control]");
            if (!button) return;
            slot.querySelectorAll(`button[data-control="${button.dataset.control}"]`).forEach((other) => {
                other.setAttribute("aria-pressed", String(other === button));
            });
            change(button.dataset.control, button.dataset.value, button);
        };
    }

    function paintChart(host, canvas, options) {
        try {
            const controller = window.Chart.mount(canvas, options.preset, options.data, options.colors);
            canvas._chartCardError = null;
            if (host !== canvas) fillLegend(host, controller && controller.chart);
            return controller;
        } catch (error) {
            canvas._chartCardError = error;
            canvas.textContent = "Could not render";
            canvas.classList.add("chart-card-error");
            console.error("ChartCard:", options.preset, error);
            return null;
        }
    }

    function render(el, options) {
        if (!el) return null;
        // Replacing innerHTML detaches the old canvas; without an explicit
        // teardown its ECharts instance and ResizeObserver stay alive.
        const previousCanvas = el.querySelector(".chart-card-canvas");
        if (previousCanvas) window.Chart.destroy(previousCanvas);
        const o = options || {};
        const hasHeader = o.header !== false && o.header !== null;
        el.className = "chart-card" + (hasHeader ? " chart-card--header" : " chart-card--bare");
        el.innerHTML = (hasHeader ? headerMarkup(o.header) + '<div class="separator"></div>' : "") +
            '<div class="chart-card-canvas"></div>';

        const canvas = el.querySelector(".chart-card-canvas");
        const controller = paintChart(el, canvas, o);
        const error = canvas._chartCardError || null;

        const expand = el.querySelector(".chart-card-expand");
        if (expand) {
            expand.addEventListener("click", () => open({
                preset: o.preset,
                data: o.data,
                title: o.header && o.header.title,
                description: o.header && o.header.description,
                colors: o.colors,
                controls: o.header && o.header.controls,
                onControlChange: o.header && o.header.onControlChange,
                trigger: expand,
            }));
        }

        return {
            element: el,
            canvas,
            chart: controller && controller.chart,
            error,
            destroy() { window.Chart.destroy(canvas); },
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
                '<div class="separator"></div>' +
                '<div class="chart-card-canvas"></div></div></div>';
            modal = wrapper.firstElementChild;
            modal.querySelector(".chart-card-header").insertAdjacentHTML(
                "beforeend",
                '<button class="btn btn-icon btn-sm btn-ghost" type="button" data-modal-close aria-label="Close">✕</button>'
            );
            document.body.appendChild(modal);
            window.Modal.init(modal);
            modal.hidden = true;
        }
        return modal;
    }

    function open(options) {
        const o = Object.assign({}, options || {});
        const modal = getModal();
        close();
        modal._chartCardOptions = o;
        modal.querySelector(".chart-card-title").textContent = o.title || "";
        modal.querySelector(".chart-card-desc").textContent = o.description || "";
        window.Modal.open(modal, o.trigger);

        const canvas = modal.querySelector(".chart-card-canvas");
        paintChart(modal, canvas, o);
        renderControls(modal, o.controls, o);
    }

    function update(patch) {
        const modal = document.getElementById("chart-card-modal");
        if (!modal || modal.hidden || !patch) return;
        const next = Object.assign({}, modal._chartCardOptions || {}, patch);
        modal._chartCardOptions = next;
        modal.querySelector(".chart-card-title").textContent = next.title || "";
        modal.querySelector(".chart-card-desc").textContent = next.description || "";

        const canvas = modal.querySelector(".chart-card-canvas");
        window.Chart.destroy(canvas);
        canvas.classList.remove("chart-card-error");
        paintChart(modal, canvas, next);
        if ("controls" in patch) renderControls(modal, next.controls, next);
    }

    function close() {
        const modal = document.getElementById("chart-card-modal");
        if (!modal) return;
        window.Chart.destroy(modal.querySelector(".chart-card-canvas"));
        window.Modal.close(modal);
    }

    window.ChartCard = { render, open, close, update };
})();
