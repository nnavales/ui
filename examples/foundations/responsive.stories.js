const VIEWPORTS = [
  ["Mobile", 390],
  ["Tablet", 768],
  ["Laptop", 1024],
  ["Desktop", 1440],
];

const CONTENT = `
  <main class="page page-full" style="padding:var(--spacing-4);background:var(--bg);color:var(--foreground)">
    <section class="stack" style="gap:var(--spacing-4);min-width:0;margin-block-end:var(--spacing-4)">
      <div class="cluster" style="align-items:center">
        <button class="btn btn-action" type="button">Apply</button>
        <button class="btn" type="button">Reset</button>
        <input class="input" value="Filter" aria-label="Filter" style="width:160px">
        <div class="select" style="width:160px"><button class="select-trigger" type="button"><span class="select-value">Status</span></button></div>
      </div>
      <div class="container">
        <div class="stack" style="gap:var(--spacing-2)"><span class="caption">Container</span><span class="body" style="margin:0">Responsive inside available width.</span></div>
      </div>
    </section>
    <div class="grid-cards" style="margin-block-end:var(--spacing-4)">
      <article class="card"><div class="card-content"><span class="caption">One</span><p class="body" style="margin:0">Card</p></div></article>
      <article class="card"><div class="card-content"><span class="caption">Two</span><p class="body" style="margin:0">Card</p></div></article>
      <article class="card"><div class="card-content"><span class="caption">Three</span><p class="body" style="margin:0">Card</p></div></article>
      <article class="card"><div class="card-content"><span class="caption">Four</span><p class="body" style="margin:0">Card</p></div></article>
      <article class="card"><div class="card-content"><span class="caption">Five</span><p class="body" style="margin:0">Card</p></div></article>
    </div>
    <div class="table-scroll" tabindex="0" role="region" aria-label="Responsive table" style="margin-block-end:var(--spacing-4)">
      <table class="table">
        <thead><tr><th class="table-head">Name</th><th class="table-head">Status</th><th class="table-head">Amount</th></tr></thead>
        <tbody>
          <tr><td class="table-cell">Alpha</td><td class="table-cell">Active</td><td class="table-cell">$120</td></tr>
          <tr><td class="table-cell">Beta</td><td class="table-cell">Pending</td><td class="table-cell">$80</td></tr>
        </tbody>
      </table>
    </div>
    <div class="code-block">
      <div class="code-block-header"><span class="code-block-filename">responsive.js</span></div>
      <pre class="code-block-content"><code class="language-js">const message = "Code scrolls horizontally instead of wrapping";\nconsole.log(message);</code></pre>
    </div>
  </main>`;

const previewDocument = (content) => {
  const styles = [...document.querySelectorAll("style")].map((style) => style.textContent || "").join("\n");
  return `<!doctype html>
    <html>
      <head><style>${styles}\nhtml,body{margin:0;min-width:0}</style></head>
      <body>${content}</body>
    </html>`;
};

export default { title: "Foundations/Responsive" };

export const Overview = {
  render: () => {
    const root = document.createElement("div");
    root.className = "stack";
    root.style.gap = "var(--spacing-4)";
    root.style.width = "100%";
    root.style.minWidth = "0";

    const intro = document.createElement("div");
    intro.className = "stack";
    intro.style.gap = "var(--spacing-2)";
    intro.innerHTML = `
      <h2 class="heading-2">Responsive testing</h2>
      <p class="detail" style="margin:0">Same content in real iframes at four viewport widths. Scroll horizontally to see larger previews. Resize the main viewport, test zoom <code>200%</code> / <code>400%</code>, containers, tables, code, grids and overflow.</p>`;
    root.append(intro);

    const previews = document.createElement("div");
    previews.style.display = "grid";
    previews.style.gridTemplateColumns = "repeat(auto-fit, minmax(min(100%, 320px), 1fr))";
    previews.style.gap = "var(--spacing-4)";
    previews.style.overflowX = "auto";
    previews.style.minWidth = "0";

    for (const [label, width] of VIEWPORTS) {
      const preview = document.createElement("section");
      preview.className = "stack";
      preview.style.gap = "var(--spacing-2)";
      preview.style.minWidth = "0";

      const caption = document.createElement("span");
      caption.className = "caption";
      caption.textContent = `${label} ${width}px`;

      const frame = document.createElement("iframe");
      frame.title = `${label} ${width}px responsive preview`;
      frame.width = String(width);
      frame.height = "600";
      frame.style.width = `${width}px`;
      frame.style.height = "600px";
      frame.style.maxWidth = "none";
      frame.style.border = "1px solid var(--border)";
      frame.style.borderRadius = "var(--radius)";
      frame.style.background = "var(--bg)";
      frame.srcdoc = previewDocument(CONTENT);

      preview.append(caption, frame);
      previews.append(preview);
    }

    root.append(previews);
    return root;
  },
};
