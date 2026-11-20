/* Quant UI — Showcase behavior.
   Only orchestrates existing components: builds nav/command items out of Item and
   Command markup, renders Chart/Sparkline demos, and wires preview-only controls. */

window.Docs = (() => {
    "use strict";

    const PAGES = [
        { id: "inicio", label: "Inicio" },
        { id: "resumen", label: "Resumen" },
        { id: "muestra", label: "En acción" },
        { id: "fundamentos", label: "Fundamentos" },
        { id: "componentes", label: "Explorador" },
        { id: "catalogo", label: "Índice de componentes" },
    ];

    const COMPONENTS = [
        { id: "typography", label: "Typography", group: "Fundamentos" },
        { id: "button", label: "Button", group: "Acciones" },
        { id: "button-group", label: "Button Group", group: "Acciones" },
        { id: "input-group", label: "Input Group", group: "Formularios" },
        { id: "badge", label: "Badge", group: "Datos" },
        { id: "spinner", label: "Spinner", group: "Feedback" },
        { id: "label", label: "Label", group: "Formularios" },
        { id: "input", label: "Input", group: "Formularios" },
        { id: "field", label: "Field", group: "Formularios" },
        { id: "checkbox", label: "Checkbox", group: "Formularios" },
        { id: "select", label: "Select", group: "Formularios" },
        { id: "native-select", label: "Native Select", group: "Formularios" },
        { id: "switch", label: "Switch", group: "Formularios" },
        { id: "textarea", label: "Textarea", group: "Formularios" },
        { id: "radio", label: "Radio", group: "Formularios" },
        { id: "slider", label: "Slider", group: "Formularios" },
        { id: "separator", label: "Separator", group: "Datos" },
        { id: "kbd", label: "Kbd", group: "Datos" },
        { id: "skeleton", label: "Skeleton", group: "Feedback" },
        { id: "progress", label: "Progress", group: "Feedback" },
        { id: "avatar", label: "Avatar", group: "Datos" },
        { id: "card", label: "Card", group: "Datos" },
        { id: "alert", label: "Alert", group: "Feedback" },
        { id: "empty", label: "Empty", group: "Feedback" },
        { id: "item", label: "Item", group: "Datos" },
        { id: "breadcrumb", label: "Breadcrumb", group: "Navegación" },
        { id: "table", label: "Table", group: "Datos" },
        { id: "scroll-area", label: "Scroll Area", group: "Datos" },
        { id: "marker", label: "Marker", group: "Datos" },
        { id: "attachment", label: "Attachment", group: "Datos" },
        { id: "pagination", label: "Pagination", group: "Navegación" },
        { id: "tooltip", label: "Tooltip", group: "Overlays" },
        { id: "popover", label: "Popover", group: "Overlays" },
        { id: "collapsible", label: "Collapsible", group: "Overlays" },
        { id: "accordion", label: "Accordion", group: "Overlays" },
        { id: "tabs", label: "Tabs", group: "Navegación" },
        { id: "dialog", label: "Dialog", group: "Overlays" },
        { id: "sheet", label: "Sheet", group: "Overlays" },
        { id: "drawer", label: "Drawer", group: "Overlays" },
        { id: "hover-card", label: "Hover Card", group: "Overlays" },
        { id: "calendar", label: "Calendar", group: "Formularios" },
        { id: "date-picker", label: "Date Picker", group: "Formularios" },
        { id: "carousel", label: "Carousel", group: "Datos" },
        { id: "toast", label: "Toast", group: "Feedback" },
        { id: "combobox", label: "Combobox", group: "Formularios" },
        { id: "context-menu", label: "Context Menu", group: "Navegación" },
        { id: "dropdown-menu", label: "Dropdown Menu", group: "Navegación" },
        { id: "menubar", label: "Menubar", group: "Navegación" },
        { id: "navigation-menu", label: "Navigation Menu", group: "Navegación" },
        { id: "command", label: "Command", group: "Overlays" },
        { id: "resizable", label: "Resizable", group: "Datos" },
        { id: "code-block", label: "Code Block", group: "Datos" },
        { id: "heatmap", label: "Heatmap", group: "Charts" },
        { id: "metric-card", label: "Metric Card", group: "Datos" },
        { id: "chart-gallery", label: "Chart Gallery", group: "Charts" },
    ];

    const NAV_GROUPS = [
        { label: "Página", ids: PAGES.map((p) => p.id) },
        { label: "Fundamentos", ids: ["typography", "button", "badge", "card", "avatar", "table"] },
        { label: "Formularios", ids: ["input", "textarea", "select", "checkbox", "radio", "switch", "slider", "field", "input-group"] },
        { label: "Navegación", ids: ["tabs", "breadcrumb", "pagination", "dropdown-menu", "command"] },
        { label: "Overlays", ids: ["dialog", "sheet", "drawer", "tooltip", "popover", "toast"] },
        { label: "Datos", ids: ["metric-card", "item", "alert", "empty", "skeleton", "progress"] },
        { label: "Charts", ids: ["chart", "chart-gallery", "heatmap"] },
    ];

    const byId = Object.fromEntries([...PAGES, ...COMPONENTS].map((item) => [item.id, item]));
    const hrefById = {};

    // Pages can override this to point at their own component pages instead of the legacy catalogue.
    const linkFor = (id, isPage) => {
        if (window.DocsLink) return window.DocsLink(id, isPage);
        return isPage ? `#${id}` : `./pages/${id}.html`;
    };

    const ICON = {
        search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><path d="m21 21-4.3-4.3"></path></svg>',
        arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"></path><path d="m12 5 7 7-7 7"></path></svg>',
    };

    function buildNav() {
        const nav = document.getElementById("docs-nav");
        if (!nav || nav.childElementCount) return;
        const current = window.DocsLink
            ? location.pathname.split("/").pop().replace(/\.html$/, "")
            : "inicio";

        NAV_GROUPS.forEach((group) => {
            const wrapper = document.createElement("div");
            wrapper.className = "item-group";

            const label = document.createElement("p");
            label.className = "item-header";
            label.style.paddingInlineStart = "var(--spacing-2)";
            label.textContent = group.label;
            wrapper.appendChild(label);

            group.ids.forEach((id) => {
                const item = byId[id];
                if (!item) return;
                const link = document.createElement("a");
                link.className = "item item-link";
                const isPage = PAGES.some((p) => p.id === id);
                link.href = linkFor(id, isPage);
                hrefById[id] = link.href;
                if (id !== "catalogo") link.setAttribute("data-nav-id", id);
                link.innerHTML =
                    '<div class="item-content"><p class="item-title"></p></div>' +
                    (PAGES.some((p) => p.id === id) ? "" : '<span class="item-actions" style="color: var(--fg2)">' + ICON.arrow + "</span>");
                link.querySelector(".item-title").textContent = item.label;
                if (id === current) link.setAttribute("data-active", "");
                wrapper.appendChild(link);
            });

            nav.appendChild(wrapper);
        });
    }

    function buildCommand() {
        const list = document.getElementById("docs-command-list");
        if (!list || list.querySelector(".command-group")) return;
        list.innerHTML = "";

        const addGroup = (label, items) => {
            if (!items.length) return;
            const group = document.createElement("div");
            group.className = "command-group";
            const title = document.createElement("div");
            title.className = "command-label";
            title.textContent = label;
            group.appendChild(title);
            items.forEach(({ id, label: text }) => {
                const item = document.createElement("div");
                item.className = "command-item";
                const isPage = PAGES.some((p) => p.id === id);
                item.dataset.value = id;
                item.dataset.section = id;
                hrefById[id] = linkFor(id, isPage);
                item.innerHTML =
                    '<span class="command-item-icon">' + ICON.search + "</span>" +
                    "<span></span>" +
                    (PAGES.some((p) => p.id === id) ? '<span class="command-shortcut">sección</span>' : '<span class="command-shortcut">catálogo</span>');
                item.children[1].textContent = text;
                group.appendChild(item);
            });
            list.appendChild(group);
        };

        addGroup("En esta página", PAGES);
        const groups = [...new Set(COMPONENTS.map((item) => item.group))];
        groups.forEach((group) => {
            addGroup(group, COMPONENTS.filter((item) => item.group === group));
        });

        const empty = document.createElement("div");
        empty.className = "command-empty";
        empty.textContent = "Sin resultados.";
        list.appendChild(empty);
    }

    function renderCharts() {
        if (!window.Chart || !Chart.ui) return;
        const ui = Chart.ui;
        const color = (token) => ui.resolveColor(token);
        const months = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];

        const cashflow = document.querySelector('[data-demo-chart="cashflow"]');
        if (cashflow) {
            const income = [12000, 13200, 10100, 13400, 9000, 23000, 21000, 18000, 22000, 24000, 21000, 26000];
            const expense = [7000, 8200, 6900, 9100, 6200, 12400, 11800, 9900, 12100, 13200, 11900, 14500];
            const option = ui.baseOption();
            option.grid = { top: 28, left: 4, right: 8, bottom: 4, containLabel: true };
            option.legend = ui.legend(["Ingresos", "Egresos"]);
            option.xAxis = ui.categoryAxis(months);
            option.yAxis = ui.valueAxis();
            option.tooltip = ui.tooltipBase();
            option.tooltip.formatter = (params) =>
                ui.tooltipRows(
                    params.map((p) => ui.tooltipRow(p.color, p.seriesName, "$ " + Number(p.value).toLocaleString("es-AR"))),
                    params[0] ? params[0].name : ""
                );
            option.series = [
                { name: "Ingresos", type: "bar", data: income, barMaxWidth: 18, itemStyle: { color: color("green"), borderRadius: [5, 5, 0, 0] } },
                { name: "Egresos", type: "bar", data: expense, barMaxWidth: 18, itemStyle: { color: color("red"), borderRadius: [5, 5, 0, 0] } },
            ];
            Chart.render(cashflow, option);
        }

        const mini = document.querySelector('[data-demo-chart="mini"]');
        if (mini) {
            const option = ui.baseOption();
            option.grid = { top: 8, left: 4, right: 4, bottom: 4, containLabel: false };
            option.xAxis = Object.assign(ui.categoryAxis(months), { show: false });
            option.yAxis = Object.assign(ui.valueAxis(), { show: false });
            option.tooltip = ui.tooltipBase();
            option.series = [{
                name: "Ventas",
                type: "line",
                smooth: true,
                showSymbol: false,
                data: [130, 125, 118, 140, 95, 230, 200, 185, 215, 205, 235, 260],
                lineStyle: { color: color("cyan"), width: 2 },
                itemStyle: { color: color("cyan") },
                areaStyle: {
                    color: {
                        type: "linear", x: 0, y: 0, x2: 0, y2: 1,
                        colorStops: [{ offset: 0, color: color("cyan") + "40" }, { offset: 1, color: color("cyan") + "00" }],
                    },
                },
            }];
            Chart.render(mini, option);
        }
    }

    function initBackground() {
        document.querySelectorAll("[data-bg]").forEach((button) => {
            button.addEventListener("click", () => {
                const alt = button.dataset.bg === "bg2";
                document.body.classList.toggle("bg-alt", alt);
                document.body.classList.toggle("bg-1", !alt);
                document.querySelectorAll("[data-bg]").forEach((other) => {
                    other.setAttribute("aria-pressed", String(other === button));
                });
                if (window.Chart) Chart.refreshTokens();
            });
        });
    }

    function initExplorer() {
        const input = document.getElementById("component-filter");
        const cards = Array.from(document.querySelectorAll("#component-grid > .card"));
        const count = document.getElementById("component-count");
        const empty = document.getElementById("component-empty");
        const filterButtons = Array.from(document.querySelectorAll("[data-filter]"));
        let category = "all";

        const apply = () => {
            const query = (input ? input.value : "").trim().toLowerCase();
            let visible = 0;
            cards.forEach((card) => {
                const matchText = !query || card.dataset.name.includes(query);
                const matchCategory = category === "all" || card.dataset.category === category;
                const show = matchText && matchCategory;
                card.hidden = !show;
                if (show) visible += 1;
            });
            if (count) count.textContent = visible + (visible === 1 ? " componente" : " componentes");
            if (empty) empty.hidden = visible !== 0;
        };

        if (input) input.addEventListener("input", apply);
        filterButtons.forEach((button) => {
            button.addEventListener("click", () => {
                category = button.dataset.filter;
                filterButtons.forEach((other) => other.setAttribute("aria-pressed", String(other === button)));
                apply();
            });
        });
        apply();
    }

    function initCommand() {
        const dialog = document.getElementById("docs-command");
        if (!dialog) return;

        document.addEventListener("keydown", (event) => {
            if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
                event.preventDefault();
                if (window.Modal) {
                    const trigger = document.querySelector('[data-modal-open="docs-command"]');
                    window.Modal.open(dialog, trigger || dialog);
                } else {
                    dialog.setAttribute("data-open", "");
                }
            }
        });

        dialog.addEventListener("commandaction", (event) => {
            const id = event.detail.value;
            const target = document.getElementById(id);
            if (target) {
                target.scrollIntoView({ behavior: "smooth", block: "start" });
                history.replaceState(null, "", `#${id}`);
            } else {
                window.location.href = hrefById[id] || linkFor(id, false);
            }
        });
    }

    function initNavHighlight() {
        const links = Array.from(document.querySelectorAll("[data-nav-id]"));
        const sections = links
            .map((link) => document.getElementById(link.dataset.navId))
            .filter(Boolean);
        if (!("IntersectionObserver" in window) || !sections.length) return;

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    links.forEach((link) => {
                        if (link.dataset.navId === entry.target.id) link.setAttribute("data-active", "");
                        else link.removeAttribute("data-active");
                    });
                });
            },
            { rootMargin: "-25% 0px -65% 0px", threshold: 0 }
        );
        sections.forEach((section) => observer.observe(section));
    }

    function initToasts() {
        const copy = {
            default: { title: "Evento creado", description: "Domingo 3 de diciembre, 9:00" },
            success: { type: "success", title: "Cambios guardados", description: "Tu perfil fue actualizado." },
            info: { type: "info", title: "Nueva versión", description: "Recargá para ver las novedades." },
            warning: { type: "warning", title: "Almacenamiento", description: "Te quedan 1 GB libres." },
            error: { type: "error", title: "Error al subir", description: "No se pudo subir el archivo." },
        };
        document.querySelectorAll("[data-toast]").forEach((button) => {
            button.addEventListener("click", () => {
                if (window.toast) window.toast.add(copy[button.dataset.toast] || copy.default);
            });
        });
    }

    function initBackToTop() {
        const button = document.getElementById("docs-top");
        if (!button) return;
        const update = () => {
            if (window.scrollY > 600) button.setAttribute("data-visible", "");
            else button.removeAttribute("data-visible");
        };
        window.addEventListener("scroll", update, { passive: true });
        update();
        button.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
    }

    function init() {
        renderCharts();
        initBackground();
        initExplorer();
        initCommand();
        initNavHighlight();
        initToasts();
        initBackToTop();
    }

    return { PAGES, COMPONENTS, buildNav, buildCommand, init };
})();
