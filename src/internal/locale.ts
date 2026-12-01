export type Locale = "en" | "es";

/** Resolve the locale from the closest [lang], then <html lang>, defaulting to en. */
export const resolveLocale = (element: Element): Locale => {
  const tag =
    element.closest("[lang]")?.getAttribute("lang") ||
    document.documentElement.lang ||
    "en";
  return tag.toLowerCase().split(/[-_]/, 1)[0] === "es" ? "es" : "en";
};
