/* Preview-only demo data for the chart gallery. Not part of the component. */

(() => {
    "use strict";

    const MONTHS = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];

    const data = {
        /* ---------- core: lines and areas ---------- */
        line: {
            labels: MONTHS,
            series: [{ name: "Ventas", data: [130, 125, 118, 140, 95, 230, 200, 185, 215, 205, 235, 260] }],
        },
        area: {
            labels: MONTHS,
            series: [{ name: "Ingresos", data: [850, 900, 880, 1020, 950, 1300, 1420, 1380, 1520, 1610, 1700, 1950] }],
        },
        "area-stacked": {
            labels: MONTHS,
            series: [
                { name: "Gratis", data: [520, 540, 530, 560, 545, 600, 620, 610, 640, 660, 690, 720] },
                { name: "Pro", data: [220, 240, 230, 260, 250, 310, 340, 330, 370, 390, 420, 460] },
                { name: "Enterprise", data: [80, 90, 110, 100, 120, 160, 180, 170, 210, 230, 250, 290] },
            ],
        },

        /* ---------- core: bars ---------- */
        bar: {
            labels: MONTHS,
            series: [{ name: "Ingresos", data: [12000, 13200, 10100, 13400, 9000, 23000, 21000, 18000, 22000, 24000, 21000, 26000] }],
        },
        "bar-grouped": {
            labels: MONTHS,
            series: [
                { name: "Fijo", data: [3500, 3700, 3400, 3900, 4100, 4300, 4500, 3900, 4100, 4400, 4200, 4600] },
                { name: "Variable", data: [900, 1050, 720, 1100, 840, 1250, 1180, 960, 1020, 1200, 1090, 1300] },
            ],
        },
        "bar-stacked": {
            labels: MONTHS,
            series: [
                { name: "Fijo", data: [6000, 6200, 6100, 6300, 6400, 6500, 6600, 6700, 6800, 6900, 7000, 7200] },
                { name: "Variable", data: [3500, 4200, 2400, 4400, 1600, 12000, 11000, 8000, 11000, 13000, 10000, 14000] },
                { name: "Bonos", data: [800, 900, 700, 1000, 1000, 4500, 3400, 3000, 4200, 2000, 4000, 4800] },
            ],
        },
        "bar-horizontal-stacked": {
            labels: ["Alimentos", "Vivienda", "Transporte", "Ocio", "Salud"],
            series: [
                { name: "Fijo", data: [1200, 1500, 380, 280, 210] },
                { name: "Variable", data: [450, 200, 240, 200, 100] },
            ],
        },
        waterfall: {
            steps: [
                { name: "Ingresos", delta: 12000 },
                { name: "Egresos", delta: -4300 },
                { name: "Impuestos", delta: -2100 },
                { name: "Otros", delta: 800 },
                { name: "Resultado", delta: null },
            ],
        },

        /* ---------- core: composition and distribution ---------- */
        pie: {
            items: [
                { name: "Alimentos", value: 1850 },
                { name: "Vivienda", value: 1500 },
                { name: "Transporte", value: 620 },
                { name: "Ocio", value: 480 },
                { name: "Salud", value: 310 },
            ],
            seriesName: "Gastos",
            valueLabel: "Monto",
            shareLabel: "Participación",
        },
        scatter: {
            labels: MONTHS.concat(MONTHS),
            points: MONTHS.concat(MONTHS).map((_, i) => [
                10 + ((i * 37) % 60) + (i % 3) * 2,
                25 + ((i * 53) % 130) + i,
            ]),
            seriesName: "Observaciones",
            xLabel: "Ingresos",
            yLabel: "Ahorro",
        },
        bubble: {
            labels: MONTHS,
            groups: ["Básico", "Estándar", "Premium"].map((name, g) => ({
                name,
                points: MONTHS.map((_, i) => [
                    800 + i * 120 + g * 600,
                    4 + ((i * 7 + g * 3) % 18),
                    20 + ((i * 11 + g * 5) % 60),
                ]),
            })),
            amountLabel: "Monto",
            frequencyLabel: "Frecuencia",
            ticketLabel: "Ticket",
        },
        histogram: {
            bins: [[100, 2], [150, 5], [200, 9], [250, 14], [300, 11], [350, 6], [400, 3]],
            min: 100,
            max: 450,
            binWidth: 50,
            amountLabel: "Monto",
            frequencyLabel: "Frecuencia",
            rangeLabel: "Rango",
            tooltipTitle: "Distribución",
        },
        boxplot: {
            categories: MONTHS.slice(0, 5),
            boxes: [
                [820, 910, 980, 1060, 1180],
                [860, 940, 1010, 1090, 1210],
                [790, 880, 950, 1030, 1150],
                [900, 990, 1070, 1150, 1280],
                [870, 960, 1030, 1120, 1240],
            ],
            outliers: [[0, 1240], [2, 680], [4, 1310]],
            boxLabel: "Rango intercuartil",
            outlierLabel: "Atípicos",
            minLabel: "Mínimo",
            q1Label: "Q1",
            medianLabel: "Mediana",
            q3Label: "Q3",
            maxLabel: "Máximo",
            outlierValueLabel: "Valor",
        },
        "heatmap-cartesian": {
            categories: [
                "Salud", "Consumo", "Servicios", "Ocio", "Regalos", "Préstamos",
                "Impuestos", "Trabajo", "Ajustes", "Suscripciones", "Movilidad", "Cuidado Personal",
            ],
            months: MONTHS,
            matrix: Array.from({ length: 12 }, (_, c) =>
                MONTHS.map((_, m) => [c, m, 200 + ((c * 37 + m * 53) % 1800)])
            ).flat(),
            seriesName: "Gasto",
            amountLabel: "Monto",
            visualMin: 0,
            visualMax: 2000,
            highLabel: "Alto",
            lowLabel: "Bajo",
        },
        candlestick: {
            labels: MONTHS,
            ohlc: MONTHS.map((_, i) => {
                const open = 100 + ((i * 17) % 40);
                const close = open + (((i * 23) % 21) - 10);
                return [open, close, Math.min(open, close) - 6, Math.max(open, close) + 6];
            }),
            seriesName: "Precio",
            openLabel: "Apertura",
            closeLabel: "Cierre",
            lowLabel: "Mínimo",
            highLabel: "Máximo",
        },

        /* ---------- advanced analytics ---------- */
        regression: {
            points: Array.from({ length: 24 }, (_, i) => {
                const x = 8 + i * 2.5;
                return [x, 22 + x * 1.8 + ((i * 37) % 29) - 14];
            }),
            names: ["Observaciones", "Ajuste lineal"],
        },
        "scatter-matrix": {
            points: Array.from({ length: 30 }, (_, i) => [
                20 + ((i * 37) % 90),
                20 + ((i * 53 + 11) % 100),
                20 + ((i * 71 + 7) % 110),
            ]),
            dimensions: ["Precio", "Calidad", "Velocidad"],
            pairs: [[0, 1], [0, 2], [1, 2], [2, 0]],
        },
        "correlation-matrix": {
            dimensions: ["Ingresos", "Egresos", "Ahorro", "Capital", "Edad"],
            matrix: [
                [1, 0.62, 0.81, 0.74, 0.12],
                [0.62, 1, -0.35, 0.28, 0.21],
                [0.81, -0.35, 1, 0.69, 0.08],
                [0.74, 0.28, 0.69, 1, 0.33],
                [0.12, 0.21, 0.08, 0.33, 1],
            ],
        },
        treemap: {
            tree: [
                { name: "Vivienda", children: [{ name: "Alquiler", value: 1300 }, { name: "Expensas", value: 200 }] },
                { name: "Alimentos", children: [{ name: "Supermercado", value: 1200 }, { name: "Restaurantes", value: 450 }, { name: "Delivery", value: 200 }] },
                { name: "Transporte", children: [{ name: "Combustible", value: 380 }, { name: "Transporte público", value: 240 }] },
                { name: "Ocio", children: [{ name: "Suscripciones", value: 280 }, { name: "Salidas", value: 200 }] },
            ],
        },
        sankey: {
            nodes: ["Ingresos", "Nómina", "Operación", "Impuestos", "Ahorro", "Costos", "Utilidad"],
            links: [
                { source: "Ingresos", target: "Nómina", value: 4200 },
                { source: "Ingresos", target: "Operación", value: 2300 },
                { source: "Ingresos", target: "Impuestos", value: 1100 },
                { source: "Operación", target: "Costos", value: 1400 },
                { source: "Operación", target: "Utilidad", value: 900 },
                { source: "Nómina", target: "Ahorro", value: 600 },
            ],
        },
        funnel: {
            steps: [
                { name: "Visitas", value: 12000 },
                { name: "Registros", value: 8400 },
                { name: "Activos", value: 5100 },
                { name: "Pagantes", value: 2300 },
                { name: "Retención", value: 1400 },
            ],
        },
        radar: {
            indicators: ["Precio", "Calidad", "Velocidad", "Garantía", "Soporte", "Diseño"],
            series: [
                { name: "Estándar", values: [72, 80, 65, 70, 75, 68] },
                { name: "Premium", values: [90, 92, 88, 85, 94, 89] },
            ],
        },
        gauge: { value: 68, name: "Eficiencia" },
    };

    window.ChartData = data;
})();
