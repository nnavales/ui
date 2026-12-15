#!/usr/bin/env node
// Generates ports/docs/src/api.json from the vanilla core library's
// CSS/TS sources: markup classes, data attributes, CSS variables,
// CustomEvents and the JS API (init/of/destroy). Component
// descriptions come from the wrapper JSDoc via the React barrel.
// Run via `npm run build:api`.
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript5";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const REACT_SRC = resolve(ROOT, "ports/react/src");
const CORE_SRC = resolve(ROOT, "src");
const OUT = resolve(ROOT, "ports/docs/src/api.json");

const printNode = (node) => node.getText();

const parseFile = (path) =>
  ts.createSourceFile(path, readFileSync(path, "utf8"), ts.ScriptTarget.Latest, true);

const jsdocOf = (node, sf) => {
  const ranges = ts.getLeadingCommentRanges(sf.text, node.getFullStart());
  if (!ranges?.length) return undefined;
  const text = ranges
    .map((range) => sf.text.slice(range.pos, range.end))
    .join("\n")
    .replace(/\/\*+|\*\//g, "")
    .replace(/^\s*\*\s?/gm, "")
    .trim();
  return text || undefined;
};

const membersOf = (members, sf) =>
  members
    .filter((m) => ts.isPropertySignature(m) || ts.isMethodSignature(m))
    .map((member) => ({
      name: member.name.getText(),
      type: member.type ? printNode(member.type) : printNode(member),
      optional: Boolean(member.questionToken),
      description: sf ? jsdocOf(member, sf) : undefined,
    }));

const kebab = (name) =>
  name
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1-$2")
    .toLowerCase();

const PART_SUFFIXES = [
  "Group", "More", "Item", "Content", "Trigger", "Link", "Scroll", "Button",
  "Entry", "Previous", "Next", "Ellipsis", "Caption", "Header", "Body",
  "Footer", "Row", "Head", "Cell",
];

const coreDirFor = (componentName) => {
  const candidates = [kebab(componentName)];
  let base = componentName;
  for (const suffix of PART_SUFFIXES) {
    if (base.endsWith(suffix) && base.length > suffix.length) base = base.slice(0, -suffix.length);
  }
  candidates.push(kebab(base));
  for (const candidate of candidates) {
    const dir = resolve(CORE_SRC, "components", candidate);
    if (existsSync(dir)) return dir;
  }
  return undefined;
};

// --- defaults from component destructuring ---------------------------------
const defaultsOf = (sourceFile) => {
  const defaults = new Map();
  const visit = (node) => {
    if (ts.isFunctionLike(node) && node.parameters.length > 0) {
      const [first] = node.parameters;
      if (first.name && ts.isObjectBindingPattern(first.name)) {
        for (const element of first.name.elements) {
          if (element.initializer) {
            defaults.set(element.name.getText(), printNode(element.initializer));
          }
        }
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sourceFile);
  return defaults;
};

// --- core dir scans ---------------------------------------------------------
const scanCoreDir = (dir) => {
  const result = { tokensUsed: [], cssClasses: [], dataAttributes: [], cssVars: [], events: [], detailTypes: [] };
  if (!dir || !existsSync(dir)) return result;
  const files = readdirSync(dir, { recursive: true })
    .map((f) => resolve(dir, f.toString()))
    .filter((f) => /\.(css|ts)$/.test(f));
  const tokens = new Set();
  const classes = new Set();
  const dataAttrs = new Set();
  const cssVars = new Set();
  const events = new Set();
  for (const file of files) {
    const text = readFileSync(file, "utf8");
    const isCss = file.endsWith(".css");
    for (const match of text.matchAll(/var\((--[\w-]+)\)/g)) tokens.add(match[1]);
    if (isCss) {
      const cssText = text.replace(/\/\*[\s\S]*?\*\//g, "");
      for (const match of cssText.matchAll(/(^|[\s:{,])(--[\w-]+)\s*:/g)) cssVars.add(match[2]);
      for (const match of cssText.matchAll(/(^|[\s:{,])\.([a-z][\w-]*)/g)) classes.add(match[2]);
    }
    for (const match of text.matchAll(/\[((?:data|aria)-[\w-]+)/g)) dataAttrs.add(match[1]);
    for (const match of text.matchAll(/dataset\.(\w+)/g)) dataAttrs.add(`data-${match[1].replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`);
    for (const match of text.matchAll(/emit\([^,]+,\s*"([\w-]+)"/g)) events.add(match[1]);
    if (file.endsWith(".ts")) {
      for (const match of text.matchAll(/export (?:type|interface) (\w*(?:ChangeDetail|ActionDetail))\b/g)) {
        result.detailTypes.push(match[1]);
      }
    }
  }
  return {
    tokensUsed: [...tokens].sort(),
    cssClasses: [...classes].sort(),
    dataAttributes: [...dataAttrs].sort(),
    cssVars: [...cssVars].sort(),
    events: [...events].sort(),
    detailTypes: [...new Set(result.detailTypes)],
  };
};

// --- JS API and controller API from core Api/Controller types ----------------
const collectMembersOfType = (tsFiles, typeName) => {
  const memberType = (member) => (member.type ? printNode(member.type) : "");
  const collectLiteral = (typeLiteral, out) => {
    for (const member of typeLiteral.members) {
      if (ts.isMethodSignature(member) || ts.isPropertySignature(member)) {
        out.push({ name: member.name.getText(), type: memberType(member) });
      }
    }
  };
  const collectNamed = (name, out, seen = new Set()) => {
    if (seen.has(name)) return;
    seen.add(name);
    const candidates = [resolve(CORE_SRC, "internal/component.ts"), ...tsFiles];
    for (const candidate of candidates) {
      const sf = parseFile(candidate);
      for (const stmt of sf.statements) {
        if (ts.isTypeAliasDeclaration(stmt) && stmt.name.getText() === name) {
          collectType(stmt.type, out, seen);
          return;
        }
        if (ts.isInterfaceDeclaration(stmt) && stmt.name.getText() === name) {
          collectLiteral(stmt, out);
          for (const clause of stmt.heritageClauses ?? []) {
            for (const type of clause.types) collectNamed(type.expression.getText(), out, seen);
          }
          return;
        }
      }
    }
  };
  const collectType = (typeNode, out, seen = new Set()) => {
    if (!typeNode) return;
    if (ts.isTypeLiteralNode(typeNode)) collectLiteral(typeNode, out);
    else if (ts.isIntersectionTypeNode(typeNode)) typeNode.types.forEach((part) => collectType(part, out, seen));
    else if (ts.isTypeReferenceNode(typeNode)) {
      const refName = typeNode.typeName.getText();
      if (refName === "ValueController" && typeNode.typeArguments?.[0]) {
        out.push({ name: "getValue", type: printNode(typeNode.typeArguments[0]) });
        out.push({ name: "setValue", type: "void" });
      } else {
        collectNamed(refName, out, seen);
      }
    }
  };
  const files = [...tsFiles, resolve(CORE_SRC, "internal/component.ts")];
  for (const file of files) {
    const sf = parseFile(file);
    for (const stmt of sf.statements) {
      const isAlias = ts.isTypeAliasDeclaration(stmt) && stmt.name.getText() === typeName;
      const isIface = ts.isInterfaceDeclaration(stmt) && stmt.name.getText() === typeName;
      if (!isAlias && !isIface) continue;
      const out = [];
      if (isAlias) collectType(stmt.type, out);
      else {
        collectLiteral(stmt, out);
        for (const clause of stmt.heritageClauses ?? []) {
          for (const type of clause.types) collectNamed(type.expression.getText(), out);
        }
      }
      const seenNames = new Set();
      return out.filter((member) => {
        if (seenNames.has(member.name)) return false;
        seenNames.add(member.name);
        return true;
      });
    }
  }
  return null;
};

const apiMembersOf = (dir, componentName) => {
  if (!dir) return [];
  const tsFiles = readdirSync(dir).filter((f) => f.endsWith(".ts")).map((f) => resolve(dir, f));
  for (const apiName of [`${componentName}Api`, `${componentName}API`]) {
    const members = collectMembersOfType(tsFiles, apiName);
    if (members) return members;
  }
  // No named Api type: either a bare createComponent result, whose whole
  // JS API is ComponentApi (init, of, destroy), or an object literal of
  // named functions in the component file.
  for (const file of tsFiles) {
    const text = readFileSync(file, "utf8");
    const objectMatch = text.match(new RegExp(`export const ${componentName}\\s*=\\s*\\{([^}]*)\\}`));
    if (objectMatch) {
      const names = objectMatch[1]
        .split(",")
        .map((s) => s.trim())
        .filter((s) => /^[A-Za-z]+$/.test(s));
      return names.map((memberName) => {
        const fn = text.match(new RegExp(`function ${memberName}\\([^)]*\\)\\s*:\\s*([^{]+)\\{`));
        return { name: memberName, type: fn ? fn[1].trim() : "void" };
      });
    }
    const bareCreate =
      new RegExp(`const ${componentName}\\b[^;]*createComponent`).test(text) ||
      new RegExp(`const ${componentName}\\s*:\\s*ComponentApi`).test(text) ||
      (new RegExp(`export \\{ ${componentName} \\}`).test(text) && text.includes("createComponent"));
    if (bareCreate) return collectMembersOfType(tsFiles, "ComponentApi") ?? [];
  }
  return [];
};

const controllerMembersOf = (dir, componentName) => {
  if (!dir) return [];
  const tsFiles = readdirSync(dir).filter((f) => f.endsWith(".ts")).map((f) => resolve(dir, f));
  const direct = collectMembersOfType(tsFiles, `${componentName}Controller`);
  if (direct) return direct;
  for (const file of tsFiles) {
    const text = readFileSync(file, "utf8");
    const match = text.match(/createComponent<[^,>]+,\s*([A-Za-z]+)/);
    if (match) return collectMembersOfType(tsFiles, match[1]) ?? [];
  }
  return [];
};

const UTILITIES_COMPONENTS = new Set([
  "Stack", "Center", "Grid", "GridCards", "Cluster", "Container", "Spacer", "Heading", "Text", "Page",
]);

const CLASS_OVERRIDES = {
  Stack: ["stack", "stack-md", "stack-lg"],
  Center: ["center", "center-screen"],
  Grid: ["grid", "grid-cards"],
  Cluster: ["cluster"],
  Container: ["container"],
  Spacer: ["spacer"],
  Heading: ["heading-1", "heading-2", "heading-3"],
  Text: ["body", "detail", "caption"],
  Page: ["page", "page-xs", "page-sm", "page-md", "page-lg", "page-xl", "page-2xl", "page-full"],
};

const TOKENS_OVERRIDES = {
  Stack: ["--spacing-2", "--spacing-4", "--spacing-8"],
  Center: [],
  Grid: ["--spacing-4", "--u", "--grid-min"],
  Cluster: ["--spacing-2"],
  Container: ["--u"],
  Spacer: [],
  Heading: ["--text-xl", "--text-md", "--text-sm", "--leading-tight", "--font-semibold"],
  Text: ["--text-sm", "--text-xs", "--leading-normal", "--muted-foreground"],
  Page: ["--page-width", "--page-width-xs", "--page-width-sm", "--page-width-md", "--page-width-lg", "--page-width-xl", "--page-width-2xl"],
};

const DESCRIPTION_OVERRIDES = {
  Toast:
    "Transient stacked notifications. Show a message with Toast.show(options) and dismiss it with Toast.dismiss(id).",
  Resizable:
    "Split panels separated by draggable handles. Drag a handle, or focus it and use the keyboard, to resize the panels.",
};

const REACT_SENTENCE = /\bref\b|JSX|\bprops\b|React|Snippet|forwardRef|uncontrolled|controlled|conditional rendering/i;

const sanitizeDescription = (text) =>
  text
    .split(/(?<=\.)\s+/)
    .filter((sentence) => !REACT_SENTENCE.test(sentence))
    .join(" ")
    .trim();

const fallbackDescription = (name) => {
  let base = name;
  for (const suffix of PART_SUFFIXES) {
    if (base.endsWith(suffix) && base.length > suffix.length) base = base.slice(0, -suffix.length);
  }
  return base !== name
    ? `${name} part of ${base}. See the ${base} page for the full API.`
    : `${name} component from UI Library.`;
};

// --- barrel: component name -> wrapper source file (descriptions only) ------
// The barrel only locates each component's wrapper file so its JSDoc
// description can be read. The documented API surface is vanilla:
// core classes, data attributes, CSS variables, events and JS API.
const barrel = parseFile(resolve(REACT_SRC, "index.ts"));
const componentFiles = new Map();
for (const stmt of barrel.statements) {
  if (!ts.isExportDeclaration(stmt) || stmt.isTypeOnly || !stmt.moduleSpecifier || !stmt.exportClause) continue;
  if (!ts.isNamedExports(stmt.exportClause)) continue;
  const specifier = stmt.moduleSpecifier.getText().replace(/^["']|["']$/g, "");
  for (const element of stmt.exportClause.elements) {
    const exported = element.name.getText();
    if (!/^[A-Z]/.test(exported)) continue;
    const tsx = resolve(REACT_SRC, specifier.replace(/\.js$/, ".tsx"));
    const tsFile = resolve(REACT_SRC, specifier.replace(/\.js$/, ".ts"));
    componentFiles.set(exported, existsSync(tsx) ? tsx : tsFile);
  }
}

const components = {};
for (const [name, file] of componentFiles) {
  if (!existsSync(file)) continue;
  const sf = parseFile(file);
  let description;

  for (const stmt of sf.statements) {
    if (
      ts.isVariableStatement(stmt) &&
      stmt.declarationList.declarations.some((d) => d.name.getText() === name)
    ) {
      description ??= jsdocOf(stmt, sf);
    }
    if (ts.isInterfaceDeclaration(stmt) && stmt.name.getText().endsWith("Props")) {
      description ??= jsdocOf(stmt, sf);
    }
  }

  const core = UTILITIES_COMPONENTS.has(name)
    ? scanCoreDir(resolve(CORE_SRC, "styles"))
    : scanCoreDir(coreDirFor(name));
  if (CLASS_OVERRIDES[name]) core.cssClasses = CLASS_OVERRIDES[name].filter((c) => core.cssClasses.includes(c));
  if (TOKENS_OVERRIDES[name]) core.tokensUsed = TOKENS_OVERRIDES[name];
  if (UTILITIES_COMPONENTS.has(name)) core.cssVars = [];

  components[name] = {
    name,
    description: (DESCRIPTION_OVERRIDES[name] ?? sanitizeDescription(description ?? "")) || fallbackDescription(name),
    jsApi: apiMembersOf(coreDirFor(name), name),
    controllerApi: controllerMembersOf(coreDirFor(name), name),
    coreEvents: core.events,
    detailTypes: core.detailTypes,
    tokensUsed: core.tokensUsed,
    cssClasses: core.cssClasses,
    dataAttributes: core.dataAttributes,
    cssVars: core.cssVars,
  };
}

// --- core exports the barrel does not name (e.g. Resizable) -----------------
const exportsText = readFileSync(resolve(CORE_SRC, "internal/exports.ts"), "utf8");
const exportMatch = exportsText.match(/export \{([^}]*Accordion[^}]*)\};/);
for (const exported of (exportMatch?.[1] ?? "").split(",").map((s) => s.trim()).filter(Boolean)) {
  if (!/^[A-Z]/.test(exported) || components[exported] || !coreDirFor(exported)) continue;
  const core = scanCoreDir(coreDirFor(exported));
  components[exported] = {
    name: exported,
    description: DESCRIPTION_OVERRIDES[exported] ?? fallbackDescription(exported),
    jsApi: apiMembersOf(coreDirFor(exported), exported),
    controllerApi: controllerMembersOf(coreDirFor(exported), exported),
    coreEvents: core.events,
    detailTypes: core.detailTypes,
    tokensUsed: core.tokensUsed,
    cssClasses: core.cssClasses,
    dataAttributes: core.dataAttributes,
    cssVars: core.cssVars,
  };
}

// --- design tokens ------------------------------------------------------------
const tokens = [];
for (const rel of ["src/styles/tokens.css", "src/styles/themes.css"]) {
  const text = readFileSync(resolve(ROOT, rel), "utf8");
  for (const match of text.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) {
    if (!tokens.some((t) => t.name === match[1])) {
      tokens.push({ name: match[1], value: match[2].trim() });
    }
  }
}

const pkg = JSON.parse(readFileSync(resolve(ROOT, "package.json"), "utf8"));
mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, JSON.stringify({ version: pkg.version, components, tokens }, null, 2));
console.log(
  `build-api: wrote ${Object.keys(components).length} components, ${tokens.length} tokens -> ports/docs/src/api.json`,
);
