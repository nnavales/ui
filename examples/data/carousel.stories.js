import { Carousel } from "ui-library";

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

const slides = [
  { title: "Composable", body: "Plain markup with data hooks and no framework." },
  { title: "Swipeable", body: "Pointer, keyboard and button navigation." },
  { title: "Accessible", body: "Regions, slide labels, dots and a live region." },
  { title: "Themeable", body: "Colors come from the library CSS tokens." },
];

function createCarousel({ label, showDots, controlsClass, perView, spacing }) {
  const carousel = document.createElement("div");
  carousel.className = "carousel";
  carousel.setAttribute("aria-label", label);
  carousel.style.maxWidth = "calc(var(--u) * 160)";
  if (perView !== undefined) carousel.style.setProperty("--carousel-per-view", String(perView));
  if (spacing !== undefined) carousel.style.setProperty("--carousel-spacing", spacing);

  const viewport = document.createElement("div");
  viewport.className = "carousel-viewport";
  const content = document.createElement("div");
  content.className = "carousel-content";

  slides.forEach((slide) => {
    const item = document.createElement("div");
    item.className = "carousel-item";
    const card = document.createElement("div");
    card.style.cssText = "margin:0 calc(var(--u) * 2);padding:calc(var(--u) * 8);min-height:calc(var(--u) * 30);border-radius:var(--radius);background:var(--surface)";
    const heading = document.createElement("h3");
    heading.textContent = slide.title;
    heading.className = "heading-2";
    const body = document.createElement("p");
    body.textContent = slide.body;
    body.className = "caption";
    card.append(heading, body);
    item.appendChild(card);
    content.appendChild(item);
  });

  viewport.appendChild(content);
  carousel.appendChild(viewport);

  const controls = document.createElement("div");
  controls.className = "carousel-controls" + (controlsClass ? " " + controlsClass : "");

  const prev = document.createElement("button");
  prev.className = "btn btn-icon carousel-prev";
  prev.type = "button";
  prev.setAttribute("aria-label", "Previous slide");

  const next = document.createElement("button");
  next.className = "btn btn-icon carousel-next";
  next.type = "button";
  next.setAttribute("aria-label", "Next slide");

  if (showDots) {
    const dots = document.createElement("div");
    dots.className = "carousel-dots";
    controls.append(prev, dots, next);
  } else {
    controls.append(prev, next);
  }

  carousel.appendChild(controls);
  return carousel;
}

export default {
  title: "Data/Carousel",
};

export const Overview = {
  render: () => {
    const root = document.createElement("div");
    root.style.display = "flex";
    root.style.flexDirection = "column";
    root.style.gap = "calc(var(--u) * 4)";
    root.style.padding = "calc(var(--u) * 4)";
    root.style.maxWidth = "calc(var(--u) * 180)";

    const examples = document.createElement("div");
    examples.style.display = "flex";
    examples.style.flexDirection = "column";
    examples.style.gap = "calc(var(--u) * 6)";

    examples.append(
      cell("Default", createCarousel({ label: "Product highlights", showDots: true })),
      cell("Per view", createCarousel({ label: "Two slides per view", showDots: true, perView: 2, spacing: "calc(var(--u) * 2)" })),
      cell("Controls end", createCarousel({ label: "Controls aligned end", showDots: true, controlsClass: "carousel-controls-end" })),
    );

    const api = document.createElement("div");
    api.innerHTML = `
      <div class="stack" style="gap:var(--spacing-3)">
        <p class="detail">API</p>
        <p class="caption">Carrusel con navegación por botones, dots, teclado y swipe.</p>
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
              ${apiRow("Base", "carousel / carousel-viewport / carousel-content / carousel-item", "Estructura.")}
              ${apiRow("Controles", "carousel-prev / carousel-next / carousel-dots", "Navegación opcional.")}
              ${apiRow("CSS vars", "--carousel-per-view, --carousel-spacing", "Slides visibles y separación.")}
              ${apiRow("JS", "Carousel.init/of/destroy", "Ciclo de vida.")}
              ${apiRow("Controller", "next/prev/goTo/getValue/setValue", "Control imperativo. <code>getIndex/getCount</code> siguen disponibles.")}
              ${apiRow("Evento", "carouselchange", "Detail: <code>{ value, index, count }</code>.")}
            </tbody>
          </table>
        </div>
      </div>`;

    root.append(examples, api);
    requestAnimationFrame(() => Carousel.init(root));
    return root;
  },
};
