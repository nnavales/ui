/* Chart Gallery — preview-only browser for the chart catalog. */

(() => {
    "use strict";

    const GROUPS = [
        { id: "core", label: "Core" },
        { id: "advanced", label: "Analítica avanzada" },
    ];

    const CONTROLS = {
        bar: {
            controls: [
                {
                    id: "chart",
                    type: "buttons",
                    label: "Tipo",
                    value: "bar",
                    options: [
                        { value: "bar", label: "Barras" },
                        { value: "bar-grouped", label: "Agrupado" },
                        { value: "bar-stacked", label: "Apilado" },
                    ],
                },
            ],
            onControlChange(detail) {
                const id = detail.value;
                return {
                    preset: id,
                    data: (window.ChartData || {})[id],
                    title: (window.ChartCatalog[id] || {}).title || id,
                };
            },
        },
    };

    function init(root) {
        const host = typeof root === "string" ? document.querySelector(root) : root;
        if (!host) return null;

        const catalog = window.ChartCatalog || {};
        const counts = GROUPS.map((g) =>
            Object.values(catalog).filter((p) => p.group === g.id).length
        );

        host.innerHTML =
            '<div class="chart-toolbar"><div class="chart-tabs" role="tablist">' +
            GROUPS.map((g, i) =>
                `<button class="chart-tab${i === 0 ? " data-active" : ""}" type="button" role="tab" data-group="${g.id}" aria-selected="${i === 0}">${g.label} <span class="chart-tab-count">${counts[i]}</span></button>`
            ).join("") +
            '</div></div><div class="chart-gallery"></div>';

        const grid = host.querySelector(".chart-gallery");
        let active = GROUPS[0].id;
        let cards = [];

        function draw() {
            cards.forEach((card) => card.destroy());
            cards = [];
            grid.innerHTML = "";
            Object.values(catalog).filter((p) => p.group === active).forEach((preset) => {
                const el = document.createElement("div");
                grid.appendChild(el);
                cards.push(window.ChartCard.render(el, {
                    preset: preset.id,
                    data: (window.ChartData || {})[preset.id],
                    header: Object.assign({
                        title: preset.title,
                        description: preset.example,
                        legend: true,
                        expand: true,
                    }, CONTROLS[preset.id] || {}),
                }));
            });
        }

        host.addEventListener("click", (event) => {
            const tab = event.target.closest(".chart-tab");
            if (!tab || tab.dataset.group === active) return;
            active = tab.dataset.group;
            host.querySelectorAll(".chart-tab").forEach((el) => {
                const on = el === tab;
                if (on) el.setAttribute("data-active", "");
                else el.removeAttribute("data-active");
                el.setAttribute("aria-selected", String(on));
            });
            draw();
        });

        draw();
        return { element: host, setGroup(id) { active = id; draw(); }, redraw: draw };
    }

    window.ChartGallery = { init };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => {
            const host = document.querySelector("[data-chart-gallery]");
            if (host) init(host);
        });
    } else {
        const host = document.querySelector("[data-chart-gallery]");
        if (host) init(host);
    }
})();
