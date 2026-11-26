import { Chart, ChartCatalog } from "ui-library";
export default {
  title: "Data/ChartCatalog",
};

// Minimal data matching the dataKeys declared by each catalog preset.
const previews = [
  {
    id: "line",
    data: {
      labels: ["Jan", "Feb", "Mar", "Apr"],
      series: [{ name: "Sessions", data: [12, 19, 14, 23] }],
    },
  },
  {
    id: "bar",
    data: {
      labels: ["Q1", "Q2", "Q3", "Q4"],
      series: [{ name: "Revenue", data: [42, 58, 71, 64] }],
    },
  },
  {
    id: "pie",
    data: {
      items: [
        { name: "Direct", value: 45 },
        { name: "Search", value: 30 },
        { name: "Social", value: 15 },
        { name: "Referral", value: 10 },
      ],
      seriesName: "Traffic",
      valueLabel: "Visits",
      shareLabel: "Share",
    },
  },
  {
    id: "gauge",
    data: { value: 72, name: "Uptime" },
  },
];

export const PresetGallery = {
  render: () => {
    const root = document.createElement("div");
    root.style.cssText = "display:flex;flex-direction:column;gap:20px;max-width:900px";

    const allHeading = document.createElement("h2");
    allHeading.textContent = "Available preset ids";
    allHeading.style.cssText = "margin:0;font-size:15px;color:var(--foreground)";
    root.appendChild(allHeading);

    const chips = document.createElement("div");
    chips.style.cssText = "display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:8px";
    Object.keys(ChartCatalog).forEach((id) => {
      const preset = ChartCatalog[id];
      const chip = document.createElement("div");
      chip.style.cssText =
        "display:flex;flex-direction:column;gap:2px;padding:8px 10px;" +
        "border:1px solid var(--border);border-radius:var(--radius);background:var(--surface)";
      const name = document.createElement("strong");
      name.textContent = id;
      name.style.cssText = "font-size:12px;color:var(--foreground)";
      const meta = document.createElement("span");
      meta.textContent = `${preset.group || ""} · ${preset.title || ""}`;
      meta.style.cssText = "font-size:11px;color:var(--muted-foreground)";
      const keys = document.createElement("code");
      keys.textContent = (preset.dataKeys || []).join(", ");
      keys.style.cssText = "font-size:10px;color:var(--muted-foreground)";
      chip.append(name, meta, keys);
      chips.appendChild(chip);
    });
    root.appendChild(chips);

    const previewHeading = document.createElement("h2");
    previewHeading.textContent = "Rendered previews (4 of " + Object.keys(ChartCatalog).length + ")";
    previewHeading.style.cssText = "margin:0;font-size:15px;color:var(--foreground)";
    root.appendChild(previewHeading);

    const grid = document.createElement("div");
    grid.style.cssText = "display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:16px";
    previews.forEach(({ id, data }) => {
      const card = document.createElement("div");
      card.style.cssText =
        "padding:12px;border:1px solid var(--border);border-radius:var(--radius);background:var(--surface)";

      const label = document.createElement("div");
      label.textContent = id;
      label.style.cssText = "margin-bottom:8px;font-size:12px;color:var(--foreground)";
      card.appendChild(label);

      const canvas = document.createElement("div");
      canvas.style.cssText = "width:100%";
      card.appendChild(canvas);
      grid.appendChild(card);

      Chart.mount(canvas, { preset: id, data, card: false, header: false });
      const inner = canvas.querySelector(".chart-card-canvas");
      if (inner) inner.style.height = "200px";
    });
    root.appendChild(grid);

    return root;
  },
};
