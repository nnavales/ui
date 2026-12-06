export interface ResolvedLocale {
  /** Full BCP 47 tag, e.g. "en-US". */
  tag: string;
  /** Language subtag: supported languages are en/es. */
  language: Language;
  /** Region subtag, e.g. "US". */
  region: string;
  /** IANA timezone, e.g. "America/New_York". */
  timezone: string;
  /** Week start day: 0=Sunday ... 6=Saturday. Fixed to Monday (1). */
  weekStart: number;
}

export type Language = "en" | "es";

const DEFAULT_TAG = "en-US";
const DEFAULT_LANGUAGE: Language = "en";
const DEFAULT_REGION = "US";

const normalizeLanguage = (value: string): Language =>
  value.toLowerCase() === "es" ? "es" : "en";

const parseTag = (value: string | null | undefined): { tag: string; language: Language; region: string } => {
  const raw = (value || "").trim().replace(/_/g, "-");
  if (!raw) return { tag: DEFAULT_TAG, language: DEFAULT_LANGUAGE, region: DEFAULT_REGION };
  const [langPart, regionPart] = raw.split("-");
  const language = normalizeLanguage(langPart || DEFAULT_LANGUAGE);
  const region = (regionPart || (language === "en" ? DEFAULT_REGION : "")).toUpperCase();
  const tag = region ? `${language}-${region}` : language;
  return { tag, language, region: region || DEFAULT_REGION };
};

const systemTimezone = (): string => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
};

const weekStartForRegion = (_language: Language, _region: string): number => 1;

const readTimezone = (element: Element): string => {
  const local =
    element.closest("[data-timezone]")?.getAttribute("data-timezone") ||
    (typeof document !== "undefined" ? document.documentElement.getAttribute("data-timezone") : null);
  const tz = (local || "").trim();
  return tz || systemTimezone();
};

/** Resolve locale config from the closest [lang]/[data-timezone], then <html>, defaulting to en-US and system timezone. */
export const resolveLocale = (element: Element): ResolvedLocale => {
  const langAttr =
    element.closest("[lang]")?.getAttribute("lang") ||
    (typeof document !== "undefined" ? document.documentElement.lang : "") ||
    DEFAULT_TAG;
  const { tag, language, region } = parseTag(langAttr);
  return {
    tag,
    language,
    region,
    timezone: readTimezone(element),
    weekStart: weekStartForRegion(language, region),
  };
};
