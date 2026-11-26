export default {
  title: "Introduction",
};

export const Overview = {
  render: () => {
    const root = document.createElement("div");
    root.innerHTML = `
      <h1>ui-library — commit 9c87bd5</h1>
      <p>Stories load the declared public entries: <code>ui-library/bundle.css</code> and <code>ui-library/bundle.js</code>.</p>
      <p>Prism and ECharts are loaded as classic scripts before the bundle.</p>
    `;
    return root;
  },
};
