export default {
  title: "Data/ChartCard",
};

const lineData = {
  labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
  series: [{ name: "Sessions", data: [18, 24, 21, 32, 28, 36] }],
};

const groupedData = {
  labels: ["Mon", "Tue", "Wed", "Thu", "Fri"],
  series: [
    { name: "Desktop", data: [120, 132, 101, 134, 90] },
    { name: "Mobile", data: [80, 92, 74, 110, 68] },
  ],
};

export const Default = {
  render: () => {
    const root = document.createElement("div");
    root.style.maxWidth = "640px";
    const host = document.createElement("div");
    root.appendChild(host);

    window.Chart.mount(host, {
      preset: "line",
      data: lineData,
      header: {
        title: "Sessions over time",
        description: "Last six months",
        legend: true,
      },
    });
    return root;
  },
};

export const ExpandableLegend = {
  render: () => {
    const root = document.createElement("div");
    root.style.maxWidth = "640px";
    const host = document.createElement("div");
    host.dataset.label = "Traffic by device";
    root.appendChild(host);

    window.ChartCard.render(host, {
      preset: "bar-grouped",
      data: groupedData,
      header: {
        title: "Traffic by device",
        description: "Desktop and mobile visits per day",
        legend: true,
        expand: true,
      },
    });
    return root;
  },
};
