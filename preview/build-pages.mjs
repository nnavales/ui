/* Build one standalone page per component from the catalogue's real section markup.
   Run: node preview/build-pages.mjs */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SOURCE = path.join(HERE, "index.html");
const OUT = path.join(HERE, "pages");

const CATEGORY = {
    typography: "Fundamentos",
    button: "Acciones", "button-group": "Acciones", "input-group": "Formularios",
    badge: "Datos", spinner: "Feedback", label: "Formularios", input: "Formularios",
    field: "Formularios", checkbox: "Formularios", select: "Formularios",
    "native-select": "Formularios", switch: "Formularios", textarea: "Formularios",
    radio: "Formularios", slider: "Formularios", separator: "Datos", kbd: "Datos",
    skeleton: "Feedback", progress: "Feedback", avatar: "Datos", card: "Datos",
    alert: "Feedback", empty: "Feedback", item: "Datos", breadcrumb: "Navegación",
    table: "Datos", "scroll-area": "Datos", marker: "Datos", attachment: "Datos",
    pagination: "Navegación", tooltip: "Overlays", popover: "Overlays",
    collapsible: "Overlays", accordion: "Overlays", tabs: "Navegación",
    dialog: "Overlays", sheet: "Overlays", drawer: "Overlays", "hover-card": "Overlays",
    calendar: "Formularios", "date-picker": "Formularios", carousel: "Datos",
    toast: "Feedback", combobox: "Formularios", "context-menu": "Navegación",
    "dropdown-menu": "Navegación", menubar: "Navegación", "navigation-menu": "Navegación",
    command: "Overlays", resizable: "Datos", "code-block": "Datos",
    heatmap: "Charts", "metric-card": "Datos", "chart-gallery": "Charts",
};

const html = fs.readFileSync(SOURCE, "utf8");
const mainStart = html.indexOf("<main>");
const mainEnd = html.indexOf("</main>");
const body = html.slice(mainStart + "<main>".length, mainEnd);

// Split on top-level section openings (the catalogue has no nested <section>).
const parts = body.split(/(?=<section class="section" id=")/).filter((part) => part.trim());
const sections = parts.map((part) => {
    const id = part.match(/^<section class="section" id="([^"]+)"/)?.[1];
    if (!id) return null;

    const title = (part.match(/<h[12] class="section__title">([\s\S]*?)<\/h[12]>/)?.[1] || id)
        .replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
    const desc = (part.match(/<p class="section__desc">([\s\S]*?)<\/p>/)?.[1] || "")
        .replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();

    let content = part.replace(/^<section class="section" id="[^"]+">/, "").replace(/<\/section>\s*$/, "");
    content = content.replace(/<div class="section__head">[\s\S]*?<\/div>\s*/, "");
    content = content.trim();

    return { id, title, desc, content, category: CATEGORY[id] || "Componentes" };
}).filter(Boolean);

if (!sections.length) throw new Error("No sections found in " + SOURCE);
fs.mkdirSync(OUT, { recursive: true });

const esc = (value) => String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;")
    .replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const ALL_SCRIPTS = [
    "calendar/calendar.js", "carousel/carousel.js", "select/select.js", "popover/popover.js",
    "date-picker/date-picker.js", "textarea/textarea.js", "slider/slider.js",
    "progress/progress.js", "scroll-area/scroll-area.js", "button-group/button-group.js",
    "collapsible/collapsible.js", "accordion/accordion.js", "tabs/tabs.js", "modal/modal.js",
    "toast/toast.js", "combobox/combobox.js", "context-menu/context-menu.js",
    "dropdown-menu/dropdown-menu.js", "menubar/menubar.js", "navigation-menu/navigation-menu.js",
    "command/command.js", "resizable/resizable.js", "code-block/code-block.js",
    "heatmap/heatmap.js", "card/card.js", "metric-card/metric-card.js",
    "sparkline/sparkline.js",
];

const PRISM = [
    "prism-core.min.js", "prism-clike.min.js", "prism-markup.min.js", "prism-css.min.js",
    "prism-javascript.min.js", "prism-typescript.min.js", "prism-jsx.min.js", "prism-tsx.min.js",
    "prism-json.min.js", "prism-bash.min.js", "prism-python.min.js", "prism-sql.min.js",
    "prism-rust.min.js", "prism-go.min.js", "prism-diff-lang.min.js", "prism-diff-highlight.min.js",
    "prism-line-highlight.min.js", "prism-line-numbers.min.js",
];

const HEATMAP_SETUP = `
if (document.getElementById("preview-heatmap") && window.Heatmap) {
    Heatmap.render(document.getElementById("preview-heatmap"), {
        year: 2026,
        title: "Egresos por categoría 2026",
        isIncome: false,
        dimension: "category",
        categories: ["Comida", "Transporte", "Vivienda", "Suscripciones"],
        values: {
            Comida: {
                "2026-01": 1300, "2026-02": 2100, "2026-03": 6400,
                "2026-04": { value: 980, composition: [
                    { key: "Supermercado", value: 700 }, { key: "Delivery", value: 280 }
                ] }
            },
            Transporte: { "2026-01": 420, "2026-03": 1750, "2026-11": 3100 },
            Vivienda: { "2026-01": 1000000, "2026-06": 1200000, "2026-12": 1150000 },
            Suscripciones: { "2026-02": 250, "2026-09": 390 }
        }
    });
}`;

const SECTION_SETUP = `
const slider = document.querySelector("#slider-controlled");
if (slider) {
    const value = document.querySelector("#slider-controlled-value");
    slider.addEventListener("sliderchange", (event) => {
        slider.setValues(event.detail.values);
        if (value) value.textContent = event.detail.values.join(", ");
    });
    const set = document.querySelector("#slider-controlled-set");
    if (set) set.addEventListener("click", () => slider.setValues([80]));
}
const progressDemo = document.querySelector("#progress-demo");
if (progressDemo) {
    const button = document.querySelector("#progress-demo-button");
    if (button) button.addEventListener("click", () => progressDemo.setValue(progressDemo.getValue() + 20));
}
${HEATMAP_SETUP}`;

const prismTags = PRISM
    .map((file) => `        <script src="../../src/components/code-block/vendor/${file}"></script>`)
    .join("\n");

function shell({ title, description, content, breadcrumb, extraScripts, setup }) {
    const scriptTags = ALL_SCRIPTS
        .filter((file) => fs.existsSync(path.join(HERE, "..", "src", "components", file)))
        .map((file) => `        <script src="../../src/components/${file}"></script>`)
        .join("\n");

    return `<!doctype html>
<html lang="es">
    <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta name="color-scheme" content="dark" />
        <title>${esc(title)} — Quant UI</title>
        <link rel="stylesheet" href="../../src/index.css" />
        <link rel="stylesheet" href="../showcase.css" />
        <link rel="stylesheet" href="../pages.css" />
        <script>
            window.DocsLink = (id, isPage) =>
                isPage ? "../showcase.html#" + id : id + ".html";
        </script>
        <script src="../showcase.js"></script>
    </head>
    <body class="bg-1">
        <div class="dialog command-dialog" id="docs-command" data-modal role="dialog" aria-modal="true" aria-label="Buscar componentes" style="--dialog-width: 560px">
            <div class="command">
                <div class="command-search">
                    <span class="command-search-icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><path d="m21 21-4.3-4.3"></path></svg>
                    </span>
                    <input class="input command-input" type="text" placeholder="Buscar componentes o secciones..." aria-label="Buscar componentes" />
                </div>
                <div class="command-list" id="docs-command-list"><div class="command-empty">Sin resultados.</div></div>
            </div>
        </div>
        <script>Docs.buildCommand();</script>

        <header class="docs-header">
            <div class="docs-header__inner">
                <a class="docs-brand" href="../showcase.html#inicio" aria-label="Quant UI, inicio">
                    <span class="avatar" aria-hidden="true">q</span>
                    <span>Quant UI</span>
                    <span class="badge badge-outline">v1.0</span>
                </a>
                <button class="btn btn-secondary docs-search" type="button" data-modal-open="docs-command" aria-label="Buscar componentes">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"></circle><path d="m21 21-4.3-4.3"></path></svg>
                    <span class="docs-search__label">Buscar componentes...</span>
                    <span class="kbd">⌘</span><span class="kbd">K</span>
                </button>
                <div class="docs-header__actions">
                    <div class="btn-group" role="group" aria-label="Fondo de preview">
                        <button class="btn btn-secondary btn-sm" type="button" data-bg="bg1" aria-pressed="true">bg1</button>
                        <button class="btn btn-secondary btn-sm" type="button" data-bg="bg2" aria-pressed="false">bg2</button>
                    </div>
                    <a class="btn btn-ghost btn-icon" href="../showcase.html" aria-label="Volver al inicio" title="Volver al inicio">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><path d="M9 22V12h6v10"></path></svg>
                    </a>
                </div>
            </div>
        </header>

        <div class="docs-shell">
            <aside class="docs-sidebar">
                <p class="docs-sidebar__label">En esta página</p>
                <nav id="docs-nav" aria-label="Secciones"></nav>
                <div class="docs-sidebar__foot">
                    <a class="btn btn-ghost btn-sm btn-block" href="./index.html">Índice de componentes →</a>
                </div>
            </aside>
            <script>Docs.buildNav();</script>

            <main class="docs-main component-page">
                ${breadcrumb}
                ${content}
            </main>
        </div>

        <button class="btn btn-icon btn-secondary docs-top" type="button" id="docs-top" aria-label="Volver arriba" title="Volver arriba">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m18 15-6-6-6 6"></path></svg>
        </button>

${scriptTags}
${extraScripts}
        <script>Docs.init();</script>
        <script>
${setup}
        </script>
    </body>
</html>
`;
}

const indexCards = sections.map((section) => `
                        <a class="card" href="./${section.id}.html">
                            <div class="card-header">
                                <h3 class="card-title">${esc(section.title)}</h3>
                                <p class="card-description">${esc(section.desc || "Componente del sistema.")}</p>
                            </div>
                            <div class="card-content"><span class="badge badge-outline">${esc(section.category)}</span></div>
                        </a>`).join("");

const indexPage = shell({
    title: "Componentes",
    description: "Todos los componentes del sistema, cada uno en su página.",
    breadcrumb: `<nav class="breadcrumb" aria-label="Ruta">
                        <ol class="breadcrumb-list">
                            <li class="breadcrumb-item"><a class="breadcrumb-link" href="../showcase.html#inicio">Inicio</a></li>
                            <li class="breadcrumb-item"><span class="breadcrumb-current">Componentes</span></li>
                        </ol>
                    </nav>
                    <div class="component-hero">
                        <p class="docs-eyebrow">Biblioteca</p>
                        <h1>Componentes</h1>
                        <p>${sections.length} páginas, una por componente. Cada una muestra sus variantes, estados y ejemplos reales.</p>
                        <div class="demo-row"><span class="badge badge-secondary">${sections.length} componentes</span><a class="btn btn-secondary btn-sm" href="../showcase.html">Volver al inicio</a></div>
                    </div>`,
    content: `<div class="component-index">${indexCards}</div>`,
    extraScripts: "",
    setup: "",
});
fs.writeFileSync(path.join(OUT, "index.html"), indexPage);

sections.forEach((section, index) => {
    const prev = sections[index - 1];
    const next = sections[index + 1];

    const breadcrumb = `<nav class="breadcrumb" aria-label="Ruta">
                        <ol class="breadcrumb-list">
                            <li class="breadcrumb-item"><a class="breadcrumb-link" href="../showcase.html#inicio">Inicio</a></li>
                            <li class="breadcrumb-item"><a class="breadcrumb-link" href="./index.html">Componentes</a></li>
                            <li class="breadcrumb-item"><span class="breadcrumb-current">${esc(section.title)}</span></li>
                        </ol>
                    </nav>
                    <div class="component-hero">
                        <p class="docs-eyebrow">${esc(section.category)} · #${esc(section.id)}</p>
                        <h1>${esc(section.title)}</h1>
                        <p>${esc(section.desc || "Variantes, estados y ejemplos del componente.")}</p>
                        <div class="demo-row">
                            <span class="badge badge-secondary">Componente</span>
                            <span class="badge badge-outline">${esc(section.category)}</span>
                            <a class="btn btn-ghost btn-sm" href="../showcase.html#muestra">Ver en una pantalla real →</a>
                        </div>
                    </div>`;

    const nav = `<div class="component-nav">
                        ${prev ? `<a class="btn btn-secondary" href="./${prev.id}.html">← ${esc(prev.title)}</a>` : "<span></span>"}
                        ${next ? `<a class="btn btn-secondary" href="./${next.id}.html">${esc(next.title)} →</a>` : "<span></span>"}
                    </div>`;

    const needsChart = /data-chart|id="gallery"|data-chart-gallery/.test(section.content);
    const needsCode = /class="code-block"|language-/.test(section.content);
    const extraScripts = [
        needsChart ? `        <script src="../../src/components/chart/vendor/echarts.min.js"></script>
        <script src="../../src/components/chart/chart.js"></script>
        <script src="../chart-data.js"></script>
        <script src="../../src/components/chart/catalog-core-1.js"></script>
        <script src="../../src/components/chart/catalog-core-2.js"></script>
        <script src="../../src/components/chart/catalog-advanced.js"></script>
        <script src="../chart-gallery.js"></script>` : "",
        needsCode ? prismTags : "",
    ].filter(Boolean).join("\n");

    const page = shell({
        title: section.title,
        description: section.desc,
        breadcrumb,
        content: `<section class="section" id="${section.id}">${section.content}</section>${nav}`,
        extraScripts,
        setup: SECTION_SETUP,
    });

    fs.writeFileSync(path.join(OUT, `${section.id}.html`), page);
});

console.log(`Generated ${sections.length + 1} pages in ${path.relative(process.cwd(), OUT)}`);
