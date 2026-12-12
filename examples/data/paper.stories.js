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
    brand: "ui-library",
    logo: LOGO,
    title: "Documento de ejemplo",
    titleSecondary: "una guía breve",
    authors: [{ name: "Ada Lovelace", role: "Autora" }, { name: "Alan Turing" }],
    publishedAt: "Diciembre de 2026",
  },
  sections: [
    {
      id: "introduccion",
      title: "Introducción",
      description: "El texto se escapa solo: <etiquetas> quedan como texto.",
      children: [
        { type: "paragraph", text: "Un párrafo común, sin configuración de presentación." },
        { type: "quote", text: "La estructura no decide márgenes; la presentación sí.", cite: "Principio del sistema" },
        { type: "callout", text: "Los bloques no conocen el tipo de publicación." },
      ],
    },
    {
      title: "Método",
      children: [
        { type: "paragraph", text: "Contenido principal del ejemplo." },
        {
          title: "Datos",
          description: "Una subsección anidada se renderiza un nivel más abajo.",
          children: [
            {
              type: "list",
              items: ["Primer punto", "Segundo punto"],
            },
            {
              type: "figure",
              caption: "Figura 1. Barras de ejemplo.",
              media: {
                type: "chart",
                config: {
                  preset: "bar",
                  data: {
                    labels: ["A", "B", "C"],
                    series: [{ name: "Valor", data: [12, 30, 18] }],
                  },
                  title: "Barras",
                  legend: false,
                },
              },
            },
            {
              type: "table",
              headers: ["Concepto", "Valor"],
              align: ["left", "right"],
              rows: [
                ["Tokens", "45"],
                ["Componentes", "53"],
              ],
              caption: "Tabla 1. Ejemplo con columna numérica alineada.",
            },
            {
              type: "code",
              language: "typescript",
              filename: "ejemplo.ts",
              code: ['import { Paper } from "ui-library";', "", "const el = Paper.render(documento);"].join("\n"),
            },
            {
              title: "Detalle",
              description: "Una subsección dentro de otra subsección.",
              children: [
                { type: "paragraph", text: "Contenido a dos niveles de anidamiento." },
                { type: "callout", text: "El anidamiento no cambia el ritmo: lo manda la sección." },
              ],
            },
          ],
        },
        { type: "heading", level: 3, text: "Subtítulo como bloque" },
        { type: "paragraph", text: "Un heading suelto entre bloques, sin sección propia." },
        { type: "image", src: PHOTO_A, alt: "Imagen de ejemplo generada con formas" },
        {
          type: "figure",
          caption: "Figura 2. Imagen dentro de una figura, con su caption.",
          media: { type: "image", src: PHOTO_B, alt: "Bandas de color dentro de una figura" },
        },
        {
          type: "figure",
          caption: "Figura 3. Código dentro de una figura.",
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
              labels: ["Primera", "Segunda"],
              series: [{ name: "Valor", data: [40, 25] }],
            },
            title: "Gráfico suelto, sin figura",
            legend: false,
          },
        },
        { type: "divider" },
        {
          type: "list",
          ordered: true,
          items: ["Paso numerado uno", "Paso numerado dos"],
        },
      ],
    },
    {
      title: "Cierre",
      children: [
        { type: "paragraph", text: "Última sección del ejemplo, con una tabla simple sin caption ni alineación." },
        {
          type: "table",
          headers: ["Elemento", "Estado"],
          rows: [
            ["Portada", "Completa"],
            ["Bloques", "Todos"],
          ],
        },
        { type: "quote", text: "Todo lo que se ve en este documento es un bloque del modelo.", cite: "Fin del recorrido" },
      ],
    },
  ],
  backmatter: [
    { type: "heading", level: 2, text: "Referencias" },
    {
      type: "list",
      ordered: true,
      items: ["W3C. CSS Paged Media Module Level 3.", "W3C. Web Content Accessibility Guidelines 2.2."],
    },
    { type: "quote", text: "Las referencias también son bloques comunes.", cite: "Backmatter" },
    { type: "divider" },
  ],
};

export default {
  title: "Structure/Paper",
};

export const Overview = {
  render: () => {
    const root = document.createElement("div");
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
              ${apiRow("Portada", "metadata: brand / logo / title / titleSecondary / authors / publishedAt", "Cada campo es opcional y alimenta el slot correspondiente de <code>.pdf-cover</code>. <code>titleSecondary</code> continúa el título en color secundario dentro del mismo <code>h1</code>; lo decidís vos.")}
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
