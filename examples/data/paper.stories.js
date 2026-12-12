import { CodeBlock, Mermaid, Paper } from "ui-library";

const cell = (title, node) => {
  const wrap = document.createElement("div");
  wrap.className = "stack";
  wrap.style.gap = "var(--spacing-2)";
  const label = document.createElement("span");
  label.className = "caption";
  label.textContent = title;
  wrap.append(label, node);
  return wrap;
};

const apiRow = (type, value, description) =>
  `<tr>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border);white-space:nowrap"><code>${type}</code></td>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border)"><code>${value}</code></td>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border);color:var(--muted-foreground)">${description}</td>
  </tr>`;

const LOGO =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Ccircle cx='32' cy='32' r='28' fill='%23236da3'/%3E%3Ccircle cx='32' cy='32' r='10' fill='white'/%3E%3C/svg%3E";
const PHOTO_A =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 200'%3E%3Crect width='400' height='200' fill='%23236da3'/%3E%3Ccircle cx='140' cy='90' r='48' fill='white' fill-opacity='.85'/%3E%3Crect x='230' y='110' width='120' height='56' rx='10' fill='%231c1f21' fill-opacity='.55'/%3E%3C/svg%3E";
const PHOTO_B =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 200'%3E%3Crect width='400' height='70' fill='%23176b85'/%3E%3Crect y='70' width='400' height='70' fill='%23236da3'/%3E%3Crect y='140' width='400' height='60' fill='%231c1f21'/%3E%3C/svg%3E";

const sampleDocument = {
  metadata: {
    brand: "marca-de-ejemplo",
    logo: LOGO,
    title: "Título primario",
    titleSecondary: "secundario en gris",
    authors: [{ name: "Autora Uno", role: "rol de ejemplo" }, { name: "Autor Dos" }],
    publishedAt: "fecha de ejemplo",
    accent: "#7c3aed",
  },
  toc: true,
  header: {
    eyebrow: "Kicker de ejemplo",
    title: "Título del bloque inicial (header)",
    lead: "Esto es el lead: el párrafo de apertura del documento, fuera de las secciones.",
    badges: ["badge de ejemplo", "otro badge"],
    authors: [{ name: "Autora Uno", role: "rol de ejemplo" }],
    publishedAt: "fecha de ejemplo",
  },
  sections: [
    {
      id: "introduccion",
      title: "1 · Sección principal",
      children: [
        { type: "paragraph", text: "Esto es un párrafo: el bloque paragraph, texto común. El texto se escapa solo: <etiquetas> quedan como texto." },
      ],
    },
    {
      title: "2 · Sección con subsecciones",
      children: [
        { type: "paragraph", text: "Contenido directo de la sección, sin subsección." },
        {
          title: "2.1 · Subsección",
          children: [
            {
              type: "list",
              items: ["Esto es una lista sin orden (list).", "Cada ítem es un texto plano."],
            },
            {
              type: "chart",
              caption: "Caption del gráfico: va debajo del chart.",
              config: {
                  preset: "bar",
                  data: {
                    labels: ["Uno", "Dos", "Tres"],
                    series: [{ name: "Valor de ejemplo", data: [12, 30, 18] }],
                  },
                  title: "Gráfico de ejemplo (chart)",
                legend: false,
              },
            },
            {
              type: "table",
              headers: ["Columna", "Valor"],
              align: ["left", "right"],
              rows: [
                ["Fila de ejemplo", "1"],
                ["Alineada a la derecha", "42"],
              ],
              caption: "Tabla con caption: la columna de la derecha va alineada (align).",
            },
            {
              type: "code",
              language: "typescript",
              filename: "ejemplo.ts",
              code: ['import { Paper } from "ui-library";', "", "const el = Paper.render(documento);"].join("\n"),
            },
            {
              title: "2.1.1 · Sub-subsección",
              children: [
                { type: "paragraph", text: "Contenido a dos niveles de anidamiento: seguís dentro de 2.1." },
              ],
            },
          ],
        },
        { type: "heading", level: 3, text: "Heading como bloque (level 3)" },
        { type: "paragraph", text: "Un heading suelto entre bloques, sin sección propia." },
        { type: "image", src: PHOTO_A, alt: "Imagen de ejemplo: formas generadas" },
        {
          type: "image",
          src: PHOTO_B,
          alt: "Bandas de color de ejemplo",
          caption: "Caption de la imagen: va debajo, en chico.",
        },
        {
          type: "code",
          language: "python",
          filename: "ejemplo.py",
          code: ["def saludo(nombre):", "    return f'Hola {nombre}'"].join("\n"),
          caption: "Caption del código: va debajo del bloque de código.",
        },
        {
          type: "chart",
          config: {
            preset: "bar",
            data: {
              labels: ["Primero", "Segundo"],
              series: [{ name: "Valor", data: [40, 25] }],
            },
            title: "Gráfico suelto (chart)",
            legend: false,
          },
        },
        {
          type: "mermaid",
          title: "Diagrama de ejemplo",
          caption: "Caption del diagrama: va debajo, en chico.",
          code: ["flowchart LR", "    A[Uno] --> B[Dos]"].join("\n"),
        },
        { type: "paragraph", text: "Lo que sigue es un divider: una línea horizontal que separa." },
        { type: "divider" },
        {
          type: "list",
          ordered: true,
          items: ["Lista ordenada: ítem uno.", "Ítem dos."],
        },
      ],
    },
    {
      title: "3 · Sección de cierre",
      pageBreakBefore: true,
      children: [
        { type: "paragraph", text: "Última sección: así se ve una tabla simple, sin caption ni alineación." },
        {
          type: "table",
          headers: ["Elemento", "Estado"],
          rows: [
            ["Portada", "Con título y secundario"],
            ["Bloques", "Todos los tipos"],
          ],
        },
        {
          type: "html",
          html: '<div style="border:1px solid var(--border);padding:var(--spacing-3)"><strong>HTML libre (html):</strong> cualquier marcado que escribas vos, con tus estilos.</div>',
        },
      ],
    },
    {
      title: "Referencias",
      children: [
        {
          type: "list",
          ordered: true,
          items: ["Referencia de ejemplo uno.", "Referencia de ejemplo dos."],
        },
        { type: "divider" },
      ],
    },
  ],
};

export default {
  title: "Structure/Paper",
};

export const Overview = {
  render: () => {
    const root = document.createElement("div");
    root.classList.add("paper-story-demo");
    const storyStyle = document.createElement("style");
    storyStyle.textContent = ".paper-story-demo .body { font-size: calc(var(--u) * 4.5); }";
    root.append(storyStyle);
    root.style.display = "flex";
    root.style.flexDirection = "column";
    root.style.gap = "calc(var(--u) * 4)";
    root.style.padding = "calc(var(--u) * 4)";
    root.style.width = "100%";
    root.style.minWidth = "0";
    root.style.boxSizing = "border-box";
    root.style.maxWidth = "calc(var(--u) * 180)";

    const examples = document.createElement("div");
    examples.style.display = "flex";
    examples.style.flexDirection = "column";
    examples.style.gap = "calc(var(--u) * 6)";
    examples.style.minWidth = "0";

    const rendered = Paper.render(sampleDocument);
    examples.append(cell("Render", rendered));

    const api = document.createElement("div");
    api.innerHTML = `
      <div class="stack" style="gap:var(--spacing-3)">
        <p class="detail">API</p>
        <p class="caption">Modelo de documento con renderer. La presentación vive en CSS: tokens de papel en la capa de impresión y utilidades de estructura en el componente.</p>
        <div style="overflow:auto">
          <table style="width:100%;border-collapse:collapse;font-size:var(--text-xs)">
            <thead>
              <tr>
                <th style="text-align:left;padding:var(--spacing-2);border-block-end:1px solid var(--border)">Tipo</th>
                <th style="text-align:left;padding:var(--spacing-2);border-block-end:1px solid var(--border)">Valor</th>
                <th style="text-align:left;padding:var(--spacing-2);border-block-end:1px solid var(--border)">Uso</th>
              </tr>
            </thead>
            <tbody>
              ${apiRow("Base", "Paper.render(doc) / Paper.mount(container, doc)", "Renderiza un PaperDocument a un <code>main.page</code> listo para pantalla o impresión.")}
              ${apiRow("Modelo", "PaperDocument / PaperSection / PaperBlock", "Metadata del documento, secciones anidables y bloques de contenido. El texto siempre se escapa como texto plano. <code>pageBreakBefore: true</code> en una sección o bloque fuerza que empiece en la página siguiente.")}
              ${apiRow("Bloques", "heading / paragraph / list / image / table / chart / code / divider / html / mermaid", "Unidades de contenido. Image, chart y code aceptan caption: va debajo, en chico, agrupado con el bloque.")}
              ${apiRow("Índice", "toc: true", "Árbol de contenidos automático desde las secciones tituladas, con links internos a cada sección.")}
              ${apiRow("Header", "PaperDocument.header", "Bloque inicial opcional fuera de las secciones: eyebrow, título, lead, badges y línea de autor/fecha.")}
              ${apiRow("Portada", "metadata: brand / logo / title / titleSecondary / authors / publishedAt / accent", "Cada campo es opcional y alimenta el slot correspondiente de <code>.pdf-cover</code>. Brand y logo son excluyentes: si hay logo, la marca en texto no se muestra. <code>titleSecondary</code> continúa el título en color secundario dentro del mismo <code>h1</code>; lo decidís vos.")}
              ${apiRow("Peers", "Chart.create / CodeBlock.init / Mermaid.init", "El renderer crea gráficos al instante e inicializa código y diagramas al renderizar; no hace falta llamarlos a mano.")}
            </tbody>
          </table>
        </div>
      </div>`;

    root.append(examples, api);
    // Paper.render ya inicializó código y diagramas.
    return root;
  },
};
