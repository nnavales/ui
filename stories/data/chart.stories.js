export default {
  title: "Data/Chart",
};

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];

export const Line = {
  render: () => {
    const root = document.createElement("div");
    root.style.maxWidth = "720px";

    const canvas = document.createElement("div");
    canvas.style.cssText = "width:100%;height:280px";
    canvas.dataset.label = "Monthly sessions";
    root.appendChild(canvas);

    const ui = window.Chart.ui;
    const color = window.Chart.tokens.chart1;
    const option = Object.assign(ui.baseOption(), {
      title: { text: "Monthly sessions" },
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
    window.Chart.render(canvas, option);
    return root;
  },
};

export const Bar = {
  render: () => {
    const root = document.createElement("div");
    root.style.maxWidth = "720px";

    const canvas = document.createElement("div");
    canvas.style.cssText = "width:100%;height:280px";
    canvas.dataset.label = "Revenue by month";
    root.appendChild(canvas);

    const ui = window.Chart.ui;
    const color = window.Chart.tokens.chart2;
    const option = Object.assign(ui.baseOption(), {
      title: { text: "Revenue by month" },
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
    window.Chart.render(canvas, option);
    return root;
  },
};
