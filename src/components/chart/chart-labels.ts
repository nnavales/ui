import { t } from "../../internal/i18n.js";
import type { Language } from "../../internal/i18n.js";

export type ChartLabels = {
  cumulative: string;
  flow: string;
  total: string;
  quantity: string;
  value: string;
  correlation: string;
  amount: string;
  share: string;
};

export function chartLabels(lang: Language | string, overrides?: Partial<ChartLabels>): ChartLabels {
  const l = (lang === "es" ? "es" : "en") as Language;
  const base: ChartLabels = {
    cumulative: t("chartLabel.Cumulative", l),
    flow: t("chartLabel.Flow", l),
    total: t("chartLabel.Total", l),
    quantity: t("chartLabel.Quantity", l),
    value: t("chartLabel.Value", l),
    correlation: t("chartLabel.Correlation", l),
    amount: t("chartLabel.Amount", l),
    share: t("chartLabel.Share", l),
  };
  return { ...base, ...overrides };
}
