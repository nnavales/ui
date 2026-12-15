import { createComponent, type ComponentApi, type ComponentController } from "../../internal/component.js";

export type TocController = ComponentController;

const hashId = (hash: string): string => {
  const raw = hash.slice(1);
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
};

/**
 * Scroll-spy table of contents. Links are anchors inside the nav;
 * the section currently in view gets aria-current="true".
 */
const component = createComponent<HTMLElement, TocController>(".toc", (nav) => {
  const links = Array.from(nav.querySelectorAll<HTMLAnchorElement>('a[href^="#"]'));
  const targets = links
    .map((link) => document.getElementById(hashId(link.hash)))
    .filter((el): el is HTMLElement => el !== null);
  if (!targets.length) return { destroy: (): void => {} };

  const setCurrent = (id: string): void => {
    links.forEach((link) => {
      if (link.hash === `#${id}`) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  };

  const initial = hashId(location.hash);
  if (initial && targets.some((target) => target.id === initial)) setCurrent(initial);

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          setCurrent(entry.target.id);
          break;
        }
      }
    },
    { rootMargin: "-40% 0px -55% 0px" },
  );
  targets.forEach((target) => observer.observe(target));

  return {
    destroy: (): void => {
      observer.disconnect();
      links.forEach((link) => link.removeAttribute("aria-current"));
    },
  };
});

export const Toc: ComponentApi<HTMLElement, TocController> = component;
