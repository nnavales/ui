const LABELS = {
  en: {
    cumulative: "Cumulative",
    flow: "Flow",
    total: "Total",
    quantity: "Quantity",
    value: "Value",
    correlation: "Correlation",
    amount: "Amount",
    share: "Share",
  },
  es: {
    cumulative: "Acumulado",
    flow: "Flujo",
    total: "Total",
    quantity: "Cantidad",
    value: "Valor",
    correlation: "Correlación",
    amount: "Monto",
    share: "Participación",
  },
};

export type ChartLabels = typeof LABELS.en;

export function chartLabels(lang: string, overrides?: Partial<ChartLabels>): ChartLabels {
  return { ...(lang === "es" ? LABELS.es : LABELS.en), ...overrides };
}
