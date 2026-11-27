import { Carousel, Icons } from "ui-library";
export default {
 title: "Data/Carousel",
};

const slides = [
 { title: "Composable", body: "Plain markup with data hooks and no framework." },
 { title: "Swipeable", body: "Pointer, keyboard and button navigation." },
 { title: "Accessible", body: "Regions, slide labels, dots and a live region." },
 { title: "Themeable", body: "Colors come from the library CSS tokens." },
];

function createCarousel({ label, showDots, controlsClass }) {
 const carousel = document.createElement("div");
 carousel.className = "carousel";
 carousel.dataset.carousel = "";
 carousel.dataset.label = label;
 carousel.style.maxWidth = "calc(var(--u) * 160)";

 const viewport = document.createElement("div");
 viewport.className = "carousel-viewport";
 viewport.dataset.carouselViewport = "";
 const content = document.createElement("div");
 content.className = "carousel-content";
 content.dataset.carouselContent = "";

 slides.forEach((slide) => {
 const item = document.createElement("div");
 item.className = "carousel-item";
 item.dataset.carouselItem = "";

 const card = document.createElement("div");
 card.style.cssText =
 "margin:0 calc(var(--u) * 2);padding:calc(var(--u) * 8);min-height:calc(var(--u) * 30);" +
 "border-radius:var(--radius);background:var(--surface)";
 const heading = document.createElement("h3");
 heading.textContent = slide.title;
 heading.style.cssText = "margin:0 0 calc(var(--u) * 2);font-size:calc(var(--u) * 4.5);color:var(--foreground)";
 const body = document.createElement("p");
 body.textContent = slide.body;
 body.style.cssText = "margin:0;font-size:calc(var(--u) * 3.25);color:var(--muted-foreground)";
 card.append(heading, body);
 item.appendChild(card);
 content.appendChild(item);
 });

 viewport.appendChild(content);
 carousel.appendChild(viewport);

 const controls = document.createElement("div");
 controls.className = "carousel-controls" + (controlsClass ? " " + controlsClass : "");

 const prev = document.createElement("button");
 prev.className = "btn btn-icon";
 prev.type = "button";
 prev.dataset.carouselPrev = "";
 prev.setAttribute("aria-label", "Previous slide");
 prev.innerHTML = Icons.create("chevronLeft").outerHTML;

 if (showDots) {
 const dots = document.createElement("div");
 dots.className = "carousel-dots";
 dots.dataset.carouselDots = "";
 controls.append(prev, dots);
 } else {
 controls.appendChild(prev);
 }

 const next = document.createElement("button");
 next.className = "btn btn-icon";
 next.type = "button";
 next.dataset.carouselNext = "";
 next.setAttribute("aria-label", "Next slide");
 next.innerHTML = Icons.create("chevronRight").outerHTML;
 controls.appendChild(next);

 carousel.appendChild(controls);
 return carousel;
}

function renderCarousel(options) {
 const root = document.createElement("div");
 root.appendChild(createCarousel(options));
 Carousel.init(root);
 return root;
}

export const Horizontal = {
 render: () => renderCarousel({ label: "Product highlights", showDots: false }),
};

export const WithDots = {
 render: () => renderCarousel({ label: "Feature tour", showDots: true }),
};

export const ControlsBetween = {
 render: () => renderCarousel({
 label: "Controls aligned apart",
 showDots: true,
 controlsClass: "carousel-controls-between",
 }),
};

export const ControlsEnd = {
 render: () => renderCarousel({
 label: "Controls aligned end",
 showDots: true,
 controlsClass: "carousel-controls-end",
 }),
};
