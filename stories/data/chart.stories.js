export default {
  title: "Data/Chart",
};

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];

const canvas = (label) => {
  const el = document.createElement("div");
  el.style.cssText = "width:100%;height:280px";
  el.dataset.label = label;
  return el;
};

const frame = () => {
  const root = document.createElement("div");
  root.style.maxWidth = "720px";
  return root;
};

export const Line = {
  render: () => {
    const root = frame();
    const el = canvas("Monthly sessions");
    root.appendChild(el);

    const ui = window.Chart.ui;
    const color = window.Chart.tokens.chart1;
    const option = Object.assign(ui.baseOption(), {
      xAxis: ui.categoryAxis(months),
      yAxis: ui.valueAxis(),
      series: [{
        name: "Sessions",
        type: "line",
        smooth: true,
        showSymbol: false,
        data: [18, 24, 21, 32, 28, 36],
        lineStyle: { color, width: 3 },
        itemStyle: { color },
      }],
    });
    window.Chart.render(el, option);
    return root;
  },
};

export const Bar = {
  render: () => {
    const root = frame();
    const el = canvas("Revenue by month");
    root.appendChild(el);

    const ui = window.Chart.ui;
    const color = window.Chart.tokens.chart2;
    const option = Object.assign(ui.baseOption(), {
      xAxis: ui.categoryAxis(months),
      yAxis: ui.valueAxis(),
      series: [{
        name: "Revenue",
        type: "bar",
        data: [42, 58, 71, 64, 80, 92],
        barMaxWidth: 32,
        itemStyle: { color, borderRadius: [6, 6, 0, 0] },
      }],
    });
    window.Chart.render(el, option);
    return root;
  },
};

// The legend is opt-in: pass `ui.legend(names)` when the chart has series
// worth naming. Bare charts stay clean by default.
export const WithLegend = {
  render: () => {
    const root = frame();
    const el = canvas("Sessions and signups");
    root.appendChild(el);

    const ui = window.Chart.ui;
    const option = Object.assign(ui.baseOption(), {
      legend: ui.legend(["Sessions", "Signups"]),
      xAxis: ui.categoryAxis(months),
      yAxis: ui.valueAxis(),
      series: [
        {
          name: "Sessions",
          type: "line",
          smooth: true,
          showSymbol: false,
          data: [18, 24, 21, 32, 28, 36],
          lineStyle: { color: window.Chart.tokens.chart1, width: 3 },
          itemStyle: { color: window.Chart.tokens.chart1 },
        },
        {
          name: "Signups",
          type: "line",
          smooth: true,
          showSymbol: false,
          data: [6, 9, 8, 12, 11, 15],
          lineStyle: { color: window.Chart.tokens.chart2, width: 3 },
          itemStyle: { color: window.Chart.tokens.chart2 },
        },
      ],
    });
    window.Chart.render(el, option);
    return root;
  },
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

const card = (label) => {
  const root = document.createElement("div");
  root.style.maxWidth = "640px";
  const host = document.createElement("div");
  if (label) host.dataset.label = label;
  root.appendChild(host);
  return [root, host];
};

export const Card = {
  render: () => {
    const [root, host] = card();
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

export const ExpandableCard = {
  render: () => {
    const [root, host] = card("Traffic by device");
    window.Chart.mount(host, {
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

// Same chrome as a card, without the surface: `card: false` keeps the header,
// legend, modal and controls but leaves the background to the container.
export const WithoutSurface = {
  render: () => {
    const [root, host] = card();
    window.Chart.mount(host, {
      preset: "line",
      data: lineData,
      card: false,
      header: {
        title: "Sessions over time",
        description: "Last six months",
        legend: true,
        expand: true,
      },
    });
    return root;
  },
};
