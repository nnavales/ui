// The whole "viewer": import the real sources, then print every example.
import "../../src/styles/index.css";
import { resolveToken, AmbientBackground } from "ui-library";

import.meta.glob("../../src/components/**/*.css", { eager: true });
const modules = import.meta.glob("../../examples/**/*.stories.js", { eager: true });

const slug = (value) => value.toLowerCase().replace(/[^a-z0-9]+/g, "-");
const entries = Object.entries(modules)
  .flatMap(([path, module]) =>
    Object.entries(module)
      .filter(([name]) => name !== "default")
      .map(([name, story]) => ({ title: module.default?.title ?? path, name, story })),
  )
  .sort((a, b) => a.title.localeCompare(b.title) || a.name.localeCompare(b.name));

const catalog = document.getElementById("catalog");
const nav = document.getElementById("nav");
let currentTitle = "";

for (const { title, name, story } of entries) {
  if (title !== currentTitle) {
    currentTitle = title;
    const section = document.createElement("section");
    section.className = "section";
    section.id = slug(title);
    section.innerHTML = `<h2 class="type-title">${title}</h2>`;
    catalog.append(section);

    const link = document.createElement("a");
    link.href = `#${section.id}`;
    link.textContent = title;
    nav.append(link);
  }

  const row = document.createElement("article");
  row.className = "story";
  row.innerHTML = `<h3>${name}</h3>`;
  const host = document.createElement("div");
  row.append(host);
  catalog.lastElementChild.append(row);

  story.beforeEach?.({ canvasElement: host, id: name });
  const node = story.render?.({ args: {}, globals: {} }, { id: name, canvasElement: host });
  if (typeof node === "string") host.innerHTML = node;
  else if (node) host.append(node);
}

const root = document.documentElement;
const readout = document.getElementById("readout");
const update = () => {
  const px = parseFloat(resolveToken("--u", "width"));
  root.dataset.u = String(px);
  readout.textContent = `u = ${Math.round(px * 100) / 100}px`;
};
document.getElementById("theme").onclick = () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  // The shader bakes theme colors at init, so rebuild it for the new theme.
  document.querySelectorAll('[data-ambient-background], .hero')
    .forEach((host) => AmbientBackground.destroy(host));
  AmbientBackground.init(document);
};
document.getElementById("density").onclick = () => {
  if (root.dataset.density === "compact") delete root.dataset.density;
  else root.dataset.density = "compact";
  update();
};
document.getElementById("touch").onclick = () => {
  if (root.dataset.input === "touch") delete root.dataset.input;
  else root.dataset.input = "touch";
  update();
};
update();
