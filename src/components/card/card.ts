import { createComponent, type ComponentApi, type ComponentController } from "../../internal/component.js";

type TrustedContent = {
 trustedHtml?: string;
 text?: unknown;
};

type ContentValue = string | TrustedContent | null | undefined;

export type CardOptions = {
 className?: string;
 title?: string;
 description?: string;
 action?: ContentValue;
 content?: ContentValue;
 footer?: ContentValue;
};

export type CardController = ComponentController;

const escapeHtml = (value: unknown): string =>
 String(value).replace(/[&<>"']/g, (char: string): string => {
 const entities: Record<string, string> = {
 "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
 };
 return entities[char];
 });

function content(value: ContentValue): string {
 if (value === null || value === undefined || value === "") return "";
 if (typeof value === "string") return escapeHtml(value);
 // trustedHtml is inserted verbatim and must never receive user input.
 if (value.trustedHtml !== undefined) return value.trustedHtml;
 return escapeHtml(value.text ?? value);
}

export function render(el: HTMLElement | null, options: CardOptions = {}): HTMLElement | null {
 if (!el) return null;
 el.className = "card";
 if (options.className) {
 options.className.split(/\s+/).filter(Boolean).forEach((name) => el.classList.add(name));
 }

 let html = "";
 if (options.title || options.description || options.action) {
 html += '<div class="card-header">';
 if (options.title) html += '<h3 class="card-title">' + escapeHtml(options.title) + "</h3>";
 if (options.description) html += '<p class="card-description">' + escapeHtml(options.description) + "</p>";
 if (options.action) html += '<div class="card-action">' + content(options.action) + "</div>";
 html += "</div>";
 }
 if (options.content) html += '<div class="card-content">' + content(options.content) + "</div>";
 if (options.footer) html += '<div class="card-footer">' + content(options.footer) + "</div>";

 el.innerHTML = html;
 return el;
}

export function create(options: CardOptions = {}): HTMLElement {
 const el = document.createElement("div");
 render(el, options);
 return el;
}

function mountCardElement(): CardController {
 return { destroy(): void {} };
}

const component = createComponent<HTMLElement, CardController>(".card", mountCardElement);

export function mount(container: HTMLElement | null, options: CardOptions = {}): CardController | null {
 if (!container) return null;
 const el = create(options);
 container.appendChild(el);
 return component.init(el)[0] ?? null;
}

export type CardApi = ComponentApi<HTMLElement, CardController> & {
 create(options?: CardOptions): HTMLElement;
 render(el: HTMLElement | null, options?: CardOptions): HTMLElement | null;
 mount(container: HTMLElement | null, options?: CardOptions): CardController | null;
};

export const Card: CardApi = {
 create,
 render,
 mount,
 init: component.init,
 of: component.of,
 destroy: component.destroy,
};
