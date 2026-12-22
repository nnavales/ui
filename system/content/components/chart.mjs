export default {
  slug: "chart",
  when: [
    `Use Chart to show trends, comparisons, distributions, and part-to-whole data.`,
    `Start with a preset from the catalog and pass the data it requires.`,
  ],
  avoid: [
    `Do not use Chart for a single value. Use MetricCard instead.`,
    `Do not pass a preset without its required data keys. Run Chart.validate when data comes from a server.`,
  ],
  minimal: {
    vanilla: `<div id="revenue"></div>
<script type="module">
  import { Chart } from "@nnavales/ui";
  Chart.mount(document.getElementById("revenue"), {
    preset: "bar",
    data: { labels: ["Q1", "Q2", "Q3", "Q4"], series: [{ name: "Revenue", data: [42, 58, 71, 64] }] },
    title: "Revenue by quarter",
    legend: true,
  });
</script>`,
    react: `import { Chart } from "@nnavales/ui/react";

<Chart
  config={{
    preset: "bar",
    data: { labels: ["Q1", "Q2", "Q3", "Q4"], series: [{ name: "Revenue", data: [42, 58, 71, 64] }] },
    title: "Revenue by quarter",
    legend: true,
  }}
/>`,
    svelte: `<script>
  import { Chart } from "@nnavales/ui/svelte";

  const config = {
    preset: "bar",
    data: { labels: ["Q1", "Q2", "Q3", "Q4"], series: [{ name: "Revenue", data: [42, 58, 71, 64] }] },
    title: "Revenue by quarter",
    legend: true,
  };
</script>

<Chart {config} />`,
  },
  examples: {
    vanilla: [
      [`Line chart with expand`, `<div id="sessions"></div>
<script type="module">
  import { Chart } from "@nnavales/ui";
  Chart.mount(document.getElementById("sessions"), {
    preset: "line",
    data: { labels: ["Jan", "Feb", "Mar", "Apr"], series: [{ name: "Sessions", data: [18, 24, 21, 32] }] },
    title: "Sessions",
    expand: true,
    legend: true,
  });
</script>`],
      [`Pie chart with labels`, `<div id="traffic"></div>
<script type="module">
  import { Chart } from "@nnavales/ui";
  Chart.mount(document.getElementById("traffic"), {
    preset: "pie",
    data: {
      items: [
        { name: "Direct", value: 45 },
        { name: "Search", value: 30 },
        { name: "Social", value: 25 },
      ],
    },
    title: "Traffic sources",
    labels: true,
    legend: true,
  });
</script>`],
    ],
    react: [
      [`Line chart with expand`, `import { Chart } from "@nnavales/ui/react";

<Chart
  config={{
    preset: "line",
    data: { labels: ["Jan", "Feb", "Mar", "Apr"], series: [{ name: "Sessions", data: [18, 24, 21, 32] }] },
    title: "Sessions",
    expand: true,
    legend: true,
  }}
  canvasStyle={{ minHeight: "280px" }}
/>`],
      [`Pie chart with labels`, `import { Chart } from "@nnavales/ui/react";

<Chart
  config={{
    preset: "pie",
    data: {
      items: [
        { name: "Direct", value: 45 },
        { name: "Search", value: 30 },
        { name: "Social", value: 25 },
      ],
    },
    title: "Traffic sources",
    labels: true,
    legend: true,
  }}
/>`],
    ],
    svelte: [
      [`Line chart with expand`, `<script>
  import { Chart } from "@nnavales/ui/svelte";
</script>

<Chart config={{
  preset: "line",
  data: { labels: ["Jan", "Feb", "Mar", "Apr"], series: [{ name: "Sessions", data: [18, 24, 21, 32] }] },
  title: "Sessions",
  expand: true,
  legend: true,
}} canvasStyle="min-height: 280px" />`],
      [`Pie chart with labels`, `<script>
  import { Chart } from "@nnavales/ui/svelte";
</script>

<Chart config={{
  preset: "pie",
  data: {
    items: [
      { name: "Direct", value: 45 },
      { name: "Search", value: 30 },
      { name: "Social", value: 25 },
    ],
  },
  title: "Traffic sources",
  labels: true,
  legend: true,
}} />`],
    ],
  },
};
