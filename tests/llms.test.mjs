import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { GROUPS, slugify } from "../apps/docs/src/groups.ts";
import {
  CORE_TABLE_EXCLUSIONS,
  compareFields,
  tierOfProp,
} from "../system/scripts/lib/api-normalize.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const readJson = (rel) => JSON.parse(readFileSync(resolve(ROOT, rel), "utf8"));
const readText = (rel) => readFileSync(resolve(ROOT, rel), "utf8");

const api = readJson("apps/docs/src/api.json");
const react = readJson("apps/docs/src/api-react.json");
const svelte = readJson("apps/docs/src/api-svelte.json");
const FRAMEWORKS = { react, svelte };
const COMPONENTS = Object.keys(api.components);
const css = readText("system/dist/ui-library.css");

const collectExports = (rel) => {
  const src = readText(rel);
  const names = new Set();
  for (const m of src.matchAll(/export\s*\{([^}]+)\}/g)) {
    for (const part of m[1].split(",")) {
      const token = part.trim().split(/\s+as\s+/).pop()?.trim();
      if (token && /^[A-Za-z]/.test(token)) names.add(token);
    }
  }
  for (const m of src.matchAll(/export\s+(?:const|function|class|type|interface)\s+([A-Za-z][A-Za-z0-9]*)/g)) {
    names.add(m[1]);
  }
  return names;
};
const knownExports = new Set([
  ...collectExports("src/index.ts"),
  ...collectExports("ports/react/src/index.ts"),
  ...collectExports("ports/svelte/src/index.ts"),
]);

const listMd = (dir) =>
  readdirSync(resolve(ROOT, dir))
    .filter((name) => name.endsWith(".md"))
    .sort();

const parseLinks = (markdown) => {
  const noCode = markdown.replace(/```[\s\S]*?```/g, "");
  return [...noCode.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)].map((m) => m[1]);
};

const extractCodeBlocks = (markdown) => {
  const blocks = [];
  const re = /```([a-z]*)\n([\s\S]*?)```/g;
  let match;
  while ((match = re.exec(markdown))) blocks.push({ lang: match[1], code: match[2] });
  return blocks;
};

const vanillaClasses = (code) => {
  const classes = [];
  for (const m of code.matchAll(/class="([^"]+)"/g)) {
    for (const token of m[1].split(/\s+/).filter(Boolean)) classes.push(token);
  }
  return classes;
};

const cssHasClass = (name) => css.includes(`.${name}`);

const allowedHookClasses = new Set([
  // JS hooks without dedicated CSS rules.
  "carousel-prev",
  "carousel-next",
  "command-input",
  "context-menu-trigger",
  "date-picker-calendar",
  "dropdown-menu-trigger",
]);

const isAllowedVanillaClass = (name) => {
  if (name.startsWith("language-")) return true; // code highlight convention
  if (allowedHookClasses.has(name)) return true;
  return cssHasClass(name);
};

const tableRows = (markdown, heading) => {
  const idx = markdown.indexOf(heading);
  if (idx < 0) return [];
  const rest = markdown.slice(idx + heading.length);
  const lines = rest.split("\n");
  const rows = [];
  let seenHeader = false;
  for (const line of lines) {
    if (line.startsWith("## ") || line.startsWith("### ")) break;
    if (!line.startsWith("|")) {
      if (seenHeader && rows.length) break;
      continue;
    }
    if (/^\|\s*---/.test(line)) {
      seenHeader = true;
      continue;
    }
    if (!seenHeader) continue;
    const cells = line
      .split("|")
      .slice(1, -1)
      .map((cell) => cell.trim());
    if (cells.length) rows.push(cells);
  }
  return rows;
};

const orderedNames = (component, framework, entry) => {
  const rows = [];
  let index = 0;
  const add = (kind, fields) => {
    for (const field of fields ?? []) {
      rows.push({ kind, field, tier: tierOfProp(component, framework, { ...field, kind }), index: index++ });
    }
  };
  add("prop", entry.props);
  add("slot", entry.slots);
  add("event", entry.events);
  add("subcomponent", entry.subcomponents);
  rows.sort((a, b) => compareFields(a, b) || a.index - b.index);
  return rows.map((row) => row.field.name);
};

describe("llms docs: generated artifacts", () => {
  it("contains one page per component and the four recipes", () => {
    assert.equal(COMPONENTS.length, 62);
    const componentFiles = listMd("docs/components");
    const recipeFiles = listMd("docs/recipes");
    assert.deepEqual(componentFiles, COMPONENTS.map((name) => `${slugify(name)}.md`).sort());
    assert.deepEqual(recipeFiles, [
      "confirm-dialog.md",
      "form-validation.md",
      "sidebar-layout.md",
      "table-actions.md",
    ]);
  });

  it("llms.txt links resolve to existing files", () => {
    const llms = readText("llms.txt");
    const links = parseLinks(llms).filter((href) => !href.startsWith("http"));
    assert.ok(links.length >= 65);
    for (const href of links) {
      assert.ok(existsSync(resolve(ROOT, href)), `broken link in llms.txt: ${href}`);
    }
    // every component appears once
    for (const name of COMPONENTS) {
      assert.ok(llms.includes(`(docs/components/${slugify(name)}.md)`), `missing component link: ${name}`);
    }
  });

  it("component pages include required sections and real framework API names", () => {
    for (const name of COMPONENTS) {
      const slug = slugify(name);
      const md = readText(`docs/components/${slug}.md`);
      for (const heading of [
        `# ${name}`,
        "## When to use",
        "## When not to use",
        "## Minimal usage",
        "## API",
        "### Vanilla",
        "### React",
        "### Svelte",
        "## Examples",
      ]) {
        assert.ok(md.includes(heading), `${name}: missing heading ${heading}`);
      }

      // No internal/leaky fields.
      for (const forbidden of ["controllerApi", "tokensUsed", "detailFields", "nestedOptions", "chart-card-canvas"]) {
        assert.ok(!md.includes(forbidden), `${name}: leaks internal field ${forbidden}`);
      }
      // No generic media prop row.
      assert.ok(!/^\|\s*`media`\s*\|/m.test(md), `${name}: leaks generic media prop`);

      // Framework API names appear in order (top-level rows).
      for (const [framework, data] of Object.entries(FRAMEWORKS)) {
        const entry = data.components[name];
        assert.ok(entry, `${name}: missing ${framework} API entry`);
        const names = orderedNames(name, framework, entry).filter((n) => n !== "children" ? true : true);
        // Check each documented name appears somewhere in the framework API section.
        const apiStart = md.indexOf("## API");
        const sectionStart = md.indexOf(`### ${framework[0].toUpperCase()}${framework.slice(1)}`, apiStart);
        const sectionEnd = framework === "react"
          ? md.indexOf("### Svelte", sectionStart)
          : (() => {
              const chart = md.indexOf("### Chart options", sectionStart);
              return chart > sectionStart ? chart : md.indexOf("## Examples", sectionStart);
            })();
        const section = md.slice(sectionStart, sectionEnd > sectionStart ? sectionEnd : undefined);
        for (const fieldName of names) {
          const found = section.includes(`\`${fieldName}\``) || section.includes(`#### ${fieldName}`);
          assert.ok(found, `${name} (${framework}): missing API name ${fieldName}`);
        }
      }
    }
  });

  it("vanilla examples use real classes and real component names", () => {
    const knownComponents = new Set(COMPONENTS);
    for (const name of COMPONENTS) {
      const slug = slugify(name);
      const md = readText(`docs/components/${slug}.md`);
      for (const block of extractCodeBlocks(md)) {
        if (block.lang === "html") {
          for (const cls of vanillaClasses(block.code)) {
            assert.ok(isAllowedVanillaClass(cls), `${name}: unknown vanilla class ${cls}`);
          }
        }
        if (block.lang === "tsx" || block.lang === "svelte" || block.lang === "js") {
          for (const m of block.code.matchAll(/import\s*\{([^}]+)\}\s*from\s*"@nnavales\/ui[^"]*"/g)) {
            for (const part of m[1].split(",")) {
              const token = part.trim().split(/\s+as\s+/)[0].trim();
              if (!token || token === "type") continue;
              // Allow Toast (object API), Icons, and known components.
              if (token === "Toast" || token === "Icons") continue;
              // Chart subcomponents/types may not be in component map; allow if starts with Chart.
              if (token.startsWith("Chart")) continue;
              // Allow known components, subcomponents, and real package exports.
              const isComponent = knownComponents.has(token);
              const isSub = Object.values(react.components).some((c) => (c.subcomponents ?? []).some((s) => s.name === token))
                || Object.values(svelte.components).some((c) => (c.subcomponents ?? []).some((s) => s.name === token));
              const inReactDist = /export\s*\{[^}]*\b/.source; // placeholder
              assert.ok(isComponent || isSub || knownExports.has(token), `${name}: import references unknown export ${token}`);
            }
          }
        }
      }
    }
  });

  it("recipe pages exist, link components, and include three frameworks", () => {
    for (const slug of ["confirm-dialog", "form-validation", "sidebar-layout", "table-actions"]) {
      const md = readText(`docs/recipes/${slug}.md`);
      assert.ok(md.startsWith("# "), `${slug}: missing title`);
      for (const heading of ["## Components", "## Vanilla", "## React", "## Svelte", "## Notes"]) {
        assert.ok(md.includes(heading), `${slug}: missing ${heading}`);
      }
      for (const href of parseLinks(md)) {
        if (href.startsWith("http")) continue;
        const target = resolve(ROOT, "docs/recipes", href);
        assert.ok(existsSync(target), `${slug}: broken link ${href}`);
      }
    }
  });

  it("generated files are deterministic", () => {
    const result = spawnSync(process.execPath, ["system/scripts/build-llms.mjs", "--check"], {
      cwd: ROOT,
      encoding: "utf8",
    });
    assert.equal(result.status, 0, `llms:check failed:\n${result.stdout}\n${result.stderr}`);
  });
});
