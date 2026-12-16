import { findAll } from "../../internal/dom.js";
/* Curated Lucide glyphs used by the library. No runtime dependency, no fetch. */

type IconRegistry = {
 checkCircle: string;
 infoCircle: string;
 alertTriangle: string;
 xCircle: string;
 x: string;
 chevronLeft: string;
 chevronRight: string;
 expand: string;
 copy: string;
 check: string;
 chevronDown: string;
 chevronUp: string;
 resize: string;
 checkSolid: string;
 radioDot: string;
 calendar: string;
 search: string;
 trash: string;
 sort: string;
 minus: string;
 arrowUp: string;
 theme: string;
 menu: string;
 sidebarCollapse: string;
};

type IconName = keyof IconRegistry;
type Hydrate = (root?: ParentNode) => void;
type Create = (name: IconName, className?: string) => HTMLElement;
type IconsApi = IconRegistry & { hydrate: Hydrate; create: Create };


const svg = (body: string): string =>
 `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ` +
 `stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;

const glyphs: IconRegistry = {
 checkCircle: svg('<circle cx="12" cy="12" r="10"></circle><path d="m9 12 2 2 4-4"></path>'),
 infoCircle: svg('<circle cx="12" cy="12" r="10"></circle><path d="M12 16v-4"></path><path d="M12 8h.01"></path>'),
 alertTriangle: svg('<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"></path><path d="M12 9v4"></path><path d="M12 17h.01"></path>'),
 xCircle: svg('<circle cx="12" cy="12" r="10"></circle><path d="m15 9-6 6"></path><path d="m9 9 6 6"></path>'),
 x: svg('<path d="M18 6 6 18"></path><path d="m6 6 12 12"></path>'),
 chevronLeft: svg('<path d="m15 18-6-6 6-6"></path>'),
 chevronRight: svg('<path d="m9 18 6-6-6-6"></path>'),
 expand: svg('<path d="M8 3H5a2 2 0 0 0-2 2v3"></path><path d="M16 3h3a2 2 0 0 1 2 2v3"></path><path d="M21 16v3a2 2 0 0 1-2 2h-3"></path><path d="M3 16v3a2 2 0 0 0 2 2h3"></path>'),
 copy: svg('<rect x="8" y="8" width="14" height="14" rx="2" ry="2"></rect><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"></path>'),
 check: svg('<path d="M20 6 9 17l-5-5"></path>'),
 chevronDown: svg('<path d="m6 9 6 6 6-6"></path>'),
 chevronUp: svg('<path d="m18 15-6-6-6 6"></path>'),
 resize: '<svg viewBox="0 0 8 8" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" aria-hidden="true"><path d="M7 1 1 7M7 4 4 7"></path></svg>',
 checkSolid: '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M0 0h16v16H0z M3.5 8.5 L6 11 L12.5 4.5 L13.6 5.6 L6 13.2 L2.4 9.6 Z"></path></svg>',
 radioDot: '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M8 0a8 8 0 1 0 0 16a8 8 0 0 0 0-16z M8 4.5a3.5 3.5 0 1 1 0 7a3.5 3.5 0 0 1 0-7z"></path></svg>',
 calendar: svg('<rect x="3" y="4" width="18" height="18" rx="2"></rect><path d="M16 2v4M8 2v4M3 10h18"></path>'),
 search: svg('<circle cx="11" cy="11" r="8"></circle><path d="m21 21-4.3-4.3"></path>'),
 trash: svg('<path d="M3 6h18"></path><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"></path><path d="M10 11v6"></path><path d="M14 11v6"></path>'),
 sort: svg('<path d="m17 11-5-5-5 5"></path><path d="m17 13-5 5-5-5"></path>'),
 minus: svg('<path d="M5 12h14"></path>'),
 arrowUp: svg('<path d="m5 12 7-7 7 7"></path><path d="M12 19V5"></path>'),
 theme: svg('<circle cx="12" cy="12" r="9"></circle><path d="M12 3a9 9 0 0 0 0 18Z" fill="currentColor"></path>'),
 menu: svg('<line x1="4" x2="20" y1="12" y2="12"></line><line x1="4" x2="20" y1="6" y2="6"></line><line x1="4" x2="20" y1="18" y2="18"></line>'),
 sidebarCollapse: svg('<rect x="3" y="3" width="18" height="18" rx="2"></rect><path d="M9 3v18"></path>'),
};

const iconLookup = glyphs as Record<string, string | undefined>;
const iconFor = (name: string | undefined): string | undefined =>
 name === undefined ? undefined : iconLookup[name];

const hydrate: Hydrate = (root = document) => {
 findAll<HTMLElement>(root, "[data-icon]").forEach((element) => {
 const icon = iconFor(element.dataset.icon);
 if (icon && !element.firstElementChild) element.innerHTML = icon;
 });
};

const create: Create = (name, className = "") => {
 const host = document.createElement("span");
 if (className) host.className = className;
 host.dataset.icon = name;
 host.setAttribute("aria-hidden", "true");
 const glyph = iconFor(name);
 if (glyph) host.innerHTML = glyph;
 return host;
};

export const Icons: IconsApi = { ...glyphs, hydrate, create };
