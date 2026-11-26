import { CodeBlock } from "ui-library";
export default {
  title: "Data/CodeBlock",
};

function createBlock({ filename, language, lines, collapsedHeight, lineNumbers = false, highlight = "" }) {
  const block = document.createElement("div");
  block.className = "code-block" + (lineNumbers ? " line-numbers" : "");
  if (collapsedHeight) block.dataset.collapsedHeight = String(collapsedHeight);

  const header = document.createElement("div");
  header.className = "code-block-header";
  const name = document.createElement("span");
  name.className = "code-block-filename";
  name.textContent = filename;
  const copy = document.createElement("button");
  copy.className = "code-block-copy";
  copy.type = "button";
  header.append(name, copy);

  const pre = document.createElement("pre");
  pre.className = "code-block-content";
  const code = document.createElement("code");
  code.className = "language-" + language;
  code.textContent = lines.join("\n");
  pre.appendChild(code);
  if (highlight) {
    const band = document.createElement("div");
    band.className = "line-highlight";
    band.dataset.line = highlight;
    pre.insertBefore(band, code);
  }

  block.append(header, pre);
  return block;
}

export const JavaScript = {
  render: () => {
    const root = document.createElement("div");
    root.style.maxWidth = "720px";
    root.appendChild(createBlock({
      filename: "totals.js",
      language: "js",
      lines: [
        "const prices = [12, 19, 14, 23];",
        "const total = prices.reduce((sum, n) => sum + n, 0);",
        'console.log("Total:", total);',
      ],
    }));
    CodeBlock.init(root);
    return root;
  },
};

export const Diff = {
  render: () => {
    const root = document.createElement("div");
    root.style.maxWidth = "720px";
    root.appendChild(createBlock({
      filename: "fix.patch",
      language: "diff",
      lines: [
        "- const total = prices.reduce((sum, n) => sum + n, 0);",
        "+ const total = prices.reduce((sum, n) => sum + n, 0) ?? 0;",
        "  return total;",
        "- console.log(total);",
        '+ console.log("Total:", total);',
      ],
    }));
    CodeBlock.init(root);
    return root;
  },
};

export const CollapsedHeight = {
  render: () => {
    const root = document.createElement("div");
    root.style.maxWidth = "720px";
    root.appendChild(createBlock({
      filename: "long-file.js",
      language: "js",
      collapsedHeight: 88,
      lines: [
        "// A long file with a collapsed preview.",
        "const config = { retries: 3, timeout: 5000 };",
        "const cache = new Map();",
        "function get(key) {",
        "  if (cache.has(key)) return cache.get(key);",
        "  const value = load(key);",
        "  cache.set(key, value);",
        "  return value;",
        "}",
        "function load(key) {",
        "  return fetch('/api/' + key, config).then((r) => r.json());",
        "}",
        "const keys = ['a', 'b', 'c'];",
        "const values = keys.map(get);",
        "console.log(values);",
      ],
    }));
    CodeBlock.init(root);
    return root;
  },
};

export const LineNumbers = {
  render: () => {
    const root = document.createElement("div");
    root.style.maxWidth = "720px";
    root.appendChild(createBlock({
      filename: "numbered.js",
      language: "js",
      lineNumbers: true,
      lines: [
        "const prices = [12, 19, 14, 23];",
        "const total = prices.reduce((sum, n) => sum + n, 0);",
        "console.log(\"Total:\", total);",
      ],
    }));
    CodeBlock.init(root);
    return root;
  },
};

export const LineHighlight = {
  render: () => {
    const root = document.createElement("div");
    root.style.maxWidth = "720px";
    root.appendChild(createBlock({
      filename: "highlight.js",
      language: "js",
      lineNumbers: true,
      highlight: "2-3",
      lines: [
        "const prices = [12, 19, 14, 23];",
        "const total = prices.reduce((sum, n) => sum + n, 0);",
        "console.log(\"Total:\", total);",
      ],
    }));
    CodeBlock.init(root);
    return root;
  },
};
