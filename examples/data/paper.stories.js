import { CodeBlock, Paper } from "ui-library";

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
  },
  sections: [
    {
      id: "introduccion",
      title: "1 · Sección principal",
      description: "La descripción de la sección (description) va acá. El texto se escapa solo: <etiquetas> quedan como texto.",
      children: [
        { type: "paragraph", text: "Esto es un párrafo: el bloque paragraph, texto común." },
        { type: "quote", text: "Esto es una cita: el bloque quote.", cite: "cite de la cita" },
        { type: "callout", text: "Esto es un callout: información destacada con borde lateral." },
      ],
    },
    {
      title: "2 · Sección con subsecciones",
      children: [
        { type: "paragraph", text: "Contenido directo de la sección, sin subsección." },
        {
          title: "2.1 · Subsección",
          description: "La descripción de la subsección, igual que la de la sección madre.",
          children: [
            {
              type: "list",
              items: ["Esto es una lista sin orden (list).", "Cada ítem es un texto plano."],
            },
            {
              type: "figure",
              caption: "Figura con gráfico: el media es un chart y el caption va abajo.",
              media: {
                type: "chart",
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
            },
            {
              type: "table",
              headers: ["Columna", "Valor de ejemplo"],
              align: ["left", "right"],
              rows: [
                ["Fila de ejemplo", "1"],
                ["Columna derecha alineada", "42"],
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
              description: "Un nivel más adentro: las secciones anidan sin límite.",
              children: [
                { type: "paragraph", text: "Contenido a dos niveles de anidamiento: seguís dentro de 2.1." },
                { type: "callout", text: "Callout dentro de una sub-subsección." },
              ],
            },
          ],
        },
        { type: "heading", level: 3, text: "Heading como bloque (level 3)" },
        { type: "paragraph", text: "Un heading suelto entre bloques, sin sección propia." },
        { type: "image", src: PHOTO_A, alt: "Imagen de ejemplo: formas generadas" },
        {
          type: "figure",
          caption: "Figura con imagen: el media es una image y el caption va debajo.",
          media: { type: "image", src: PHOTO_B, alt: "Bandas de color dentro de una figura" },
        },
        {
          type: "figure",
          caption: "Figura con código: el media es un code block.",
          media: {
            type: "code",
            language: "python",
            filename: "ejemplo.py",
            code: ["def saludo(nombre):", "    return f'Hola {nombre}'"].join("\n"),
          },
        },
        {
          type: "chart",
          config: {
            preset: "bar",
            data: {
              labels: ["Primero", "Segundo"],
              series: [{ name: "Valor", data: [40, 25] }],
            },
            title: "Gráfico suelto (chart sin figure)",
            legend: false,
          },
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
        { type: "quote", text: "Esto es otra cita, para cerrar: quote como bloque final de sección.", cite: "Fin del recorrido" },
      ],
    },
    {
      title: "Referencias",
      description: "El contenido final también es una sección, como todo.",
      children: [
        {
          type: "list",
          ordered: true,
          items: ["Referencia de ejemplo uno.", "Referencia de ejemplo dos."],
        },
        { type: "quote", text: "Una cita en la sección final: también es un bloque común.", cite: "Referencias" },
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
              ${apiRow("Modelo", "PaperDocument / PaperSection / PaperBlock", "Metadata del documento, secciones anidables y bloques de contenido. El texto siempre se escapa como texto plano.")}
              ${apiRow("Bloques", "heading / paragraph / list / image / figure / table / chart / quote / code / callout / divider", "Unidades de contenido. Figure envuelve imagen, gráfico o código con su caption.")}
              ${apiRow("Portada", "metadata: brand / logo / title / titleSecondary / authors / publishedAt", "Cada campo es opcional y alimenta el slot correspondiente de <code>.pdf-cover</code>. Brand y logo son excluyentes: si hay logo, la marca en texto no se muestra. <code>titleSecondary</code> continúa el título en color secundario dentro del mismo <code>h1</code>; lo decidís vos.")}
              ${apiRow("Peers", "Chart.create / CodeBlock.init", "El renderer crea gráficos al instante; el resaltado de código se activa con <code>CodeBlock.init</code> como siempre.")}
            </tbody>
          </table>
        </div>
      </div>`;

    root.append(examples, api);
    CodeBlock.init(root);
    return root;
  },
};
