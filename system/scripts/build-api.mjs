#!/usr/bin/env node
// Generates apps/docs/src/api.json from the vanilla core library's
// CSS/TS sources: markup classes, data attributes, CSS variables,
// CustomEvents and the JS API (init/of/destroy). Component
// descriptions come from the wrapper JSDoc via the React barrel.
// Run via `npm run build:api`.
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript5";
import { buildCanonicalMatrix, generateSvelteAutoFixtures } from "./lib/native-matrix.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const REACT_SRC = resolve(ROOT, "ports/react/src");
const CORE_SRC = resolve(ROOT, "src");
const OUT = resolve(ROOT, "apps/docs/src/api.json");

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
  const dataAttrs = new Map();
  const cssVars = new Set();
  const varValues = new Map();
  const events = new Set();
  const booleanAttrs = new Set();
  const attrDefaults = new Map();
  const addAttrDefault = (name, value) => {
    if (!attrDefaults.has(name)) attrDefaults.set(name, value);
  };
  const addDataAttr = (name, value) => {
    if (!dataAttrs.has(name)) dataAttrs.set(name, new Set());
    if (value) dataAttrs.get(name).add(value);
  };
  for (const file of files) {
    const text = readFileSync(file, "utf8");
    const isCss = file.endsWith(".css");
    for (const match of text.matchAll(/var\((--[\w-]+)\)/g)) tokens.add(match[1]);
    if (isCss) {
      const cssText = text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/url\([^)]*\)/g, "");
      for (const match of cssText.matchAll(/(^|[\s:{,])(--[\w-]+)\s*:\s*([^;]+);/g)) {
        cssVars.add(match[2]);
        if (!varValues.has(match[2])) varValues.set(match[2], new Set());
        varValues.get(match[2]).add(match[3].trim());
      }
      for (const match of cssText.matchAll(/\.([a-z][\w-]*)/g)) classes.add(match[1]);
    }
    for (const match of text.matchAll(/\[((?:data|aria)-[\w-]+)(?:="([^"]*)")?/g)) addDataAttr(match[1], match[2]);
    for (const match of text.matchAll(/dataset\.(\w+)/g)) addDataAttr(`data-${match[1].replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`);
    for (const match of text.matchAll(/dataset\.(\w+)\s*===\s*["']([\w-]+)["']/g)) addDataAttr(`data-${kebab(match[1])}`, match[2]);
    for (const match of text.matchAll(/setAttribute\(["'](data-[\w-]+)["']\s*,\s*["']([^"']+)["']\)/g)) addDataAttr(match[1], match[2]);
    for (const match of text.matchAll(/setAttribute\(["'](data-[\w-]+)["']/g)) addDataAttr(match[1]);
    for (const match of text.matchAll(/getAttribute\(["'](aria-[\w-]+)["']\)\s*===\s*["']([^"']+)["']/g)) addDataAttr(match[1], match[2]);
    for (const match of text.matchAll(/toggleAttribute\(["'](data-[\w-]+)["']/g)) { addDataAttr(match[1], "true"); booleanAttrs.add(match[1]); }
    for (const match of text.matchAll(/setAttribute\(["'](data-[\w-]+)["']\s*,\s*String\(/g)) { addDataAttr(match[1], "true"); booleanAttrs.add(match[1]); }
    for (const match of text.matchAll(/dataset\.(\w+)\s*(?:\|\||\?\?)\s*["']([^"']+)["']/g)) addAttrDefault(`data-${kebab(match[1])}`, match[2]);
    for (const match of text.matchAll(/getAttribute\(["'](data-[\w-]+)["']\)\s*(?:\|\||\?\?)\s*["']([^"']+)["']/g)) addAttrDefault(match[1], match[2]);
    for (const match of text.matchAll(/getAttribute\(["'](aria-[\w-]+)["']\)\s*(?:\|\||\?\?)\s*["']([^"']+)["']/g)) addAttrDefault(match[1], match[2]);
    for (const match of text.matchAll(/emit(?:<[^>]+>)?\([^,]+,\s*"([\w-]+)"/g)) events.add(match[1]);
    for (const match of text.matchAll(/CustomEvent\(\s*["']([\w:-]+)["']/g)) events.add(match[1]);
    if (file.endsWith(".ts")) {
      for (const match of text.matchAll(/export (?:type|interface) (\w*Detail)\b/g)) {
        result.detailTypes.push(match[1]);
      }
    }
  }
  return {
    tokensUsed: [...tokens].sort(),
    cssClasses: [...classes].sort(),
    dataAttributes: [...dataAttrs.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([name, values]) => {
        const list = new Set(values);
        const suffix = name.split("-").pop();
        const booleanSuffixes = new Set([
          "open", "selected", "highlighted", "checked", "disabled", "expanded", "active", "pressed", "multiple", "clearable", "dragging", "empty",
        ]);
        const booleanAria = new Set([
          "aria-expanded", "aria-selected", "aria-pressed", "aria-disabled", "aria-checked", "aria-hidden", "aria-multiselectable", "aria-invalid",
        ]);
        if (booleanAttrs.has(name) || booleanSuffixes.has(suffix) || booleanAria.has(name)) {
          list.add("false");
          list.add("true");
        } else if (name.startsWith("aria-") && list.has("true") && booleanAria.has(name)) {
          list.add("false");
        }
        const defaultValue =
          attrDefaults.get(name) ?? (list.has("false") && list.has("true") ? "false" : "-");
        return { name, values: [...list].sort(), defaultValue };
      }),
    cssVars: [...cssVars].sort().map((name) => ({ name, value: [...(varValues.get(name) ?? [])].join(" | ") || "-" })),
    events: [...events].sort(),
    detailTypes: [...new Set(result.detailTypes)],
  };
};

// --- JS API and controller API from core Api/Controller types ----------------
const collectMembersOfType = (tsFiles, typeName) => {
  const memberType = (member) => {
    if (ts.isMethodSignature(member)) {
      const params = member.parameters.map((param) => printNode(param)).join(", ");
      return `(${params}) => ${member.type ? printNode(member.type) : "unknown"}`;
    }
    return member.type ? printNode(member.type) : "";
  };
  const collectLiteral = (typeLiteral, out, sf) => {
    for (const member of typeLiteral.members) {
      if (ts.isMethodSignature(member) || ts.isPropertySignature(member)) {
        out.push({
          name: member.name.getText(),
          type: memberType(member),
          optional: Boolean(member.questionToken),
          description: sf ? jsdocOf(member, sf) ?? "" : "",
        });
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
          collectType(stmt.type, out, seen, sf);
          return;
        }
        if (ts.isInterfaceDeclaration(stmt) && stmt.name.getText() === name) {
          collectLiteral(stmt, out, sf);
          for (const clause of stmt.heritageClauses ?? []) {
            for (const type of clause.types) collectNamed(type.expression.getText(), out, seen);
          }
          return;
        }
      }
    }
  };
  const collectType = (typeNode, out, seen = new Set(), sf) => {
    if (!typeNode) return;
    if (ts.isTypeLiteralNode(typeNode)) collectLiteral(typeNode, out, sf);
    else if (ts.isIntersectionTypeNode(typeNode) || ts.isUnionTypeNode(typeNode)) typeNode.types.forEach((part) => collectType(part, out, seen, sf));
    else if (ts.isTypeReferenceNode(typeNode)) {
      const refName = typeNode.typeName.getText();
      if (refName === "ValueController" && typeNode.typeArguments?.[0]) {
        out.push({ name: "getValue", type: printNode(typeNode.typeArguments[0]), optional: false, description: "" });
        out.push({ name: "setValue", type: "void", optional: false, description: "" });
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
      if (isAlias) collectType(stmt.type, out, new Set(), sf);
      else {
        collectLiteral(stmt, out, sf);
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

const shortenDescription = (text, max = 110) => {
  const flat = text.replace(/\s+/g, " ").trim();
  const sentences = flat.split(/(?<=\.)\s+/);
  let out = sentences[0] ?? flat;
  for (const sentence of sentences.slice(1)) {
    if (out.length + 1 + sentence.length > max) break;
    out += ` ${sentence}`;
  }
  if (out.length <= max) return out;
  const cut = out.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > 40 ? cut.slice(0, lastSpace) : cut).trim()}...`;
};

const literalValuesOfType = (typeText, tsFiles) => {
  const inline = [...typeText.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
  if (inline.length) return [...new Set(inline)];
  const name = typeText.trim();
  if (!/^[A-Za-z][\w]*$/.test(name)) return [];
  const toSf = (entry) => (typeof entry === "string" ? parseFile(entry) : entry);
  const collect = (typeNode, seen) => {
    if (!typeNode || seen.has(typeNode)) return [];
    seen.add(typeNode);
    if (ts.isUnionTypeNode(typeNode) || ts.isIntersectionTypeNode(typeNode)) {
      return typeNode.types.flatMap((part) => collect(part, seen));
    }
    if (ts.isLiteralTypeNode(typeNode) && ts.isStringLiteral(typeNode.literal)) {
      return [typeNode.literal.text];
    }
    if (ts.isTypeReferenceNode(typeNode)) {
      const refName = typeNode.typeName.getText();
      const files = [...tsFiles, resolve(CORE_SRC, "internal/component.ts")];
      for (const file of files) {
        const sf = toSf(file);
        for (const stmt of sf.statements) {
          if (
            (ts.isTypeAliasDeclaration(stmt) || ts.isInterfaceDeclaration(stmt)) &&
            stmt.name.getText() === refName
          ) {
            return collect(stmt.type ?? null, seen);
          }
        }
      }
    }
    return [];
  };
  const files = [...tsFiles, resolve(CORE_SRC, "internal/component.ts")];
  for (const file of files) {
    const sf = toSf(file);
    for (const stmt of sf.statements) {
      if (
        (ts.isTypeAliasDeclaration(stmt) || ts.isInterfaceDeclaration(stmt)) &&
        stmt.name.getText() === name
      ) {
        return [...new Set(collect(stmt.type ?? null, new Set()))];
      }
    }
  }
  return [];
};

const literalConstsOf = (texts) => {
  const consts = new Map();
  for (const text of texts) {
    for (const match of text.matchAll(/\bconst\s+([A-Za-z_][\w]*)\s*=\s*("[^"]*"|'[^']*'|\d+(?:\.\d+)?|true|false|null)\s*;/g)) {
      if (!consts.has(match[1])) consts.set(match[1], match[2]);
    }
  }
  return consts;
};

const runtimeDefaultsOf = (tsFiles, fieldNames) => {
  const texts = tsFiles.map((f) => readFileSync(f, "utf8"));
  const consts = literalConstsOf(texts);
  const defaults = new Map();
  const resolveTokenText = (raw) => {
    const v = raw.trim();
    if (consts.has(v)) return consts.get(v);
    return /^("[^"]*"|'[^']*'|\d+(?:\.\d+)?|true|false|null)$/.test(v) ? v : null;
  };
  for (const text of texts) {
    for (const match of text.matchAll(/\{([^}]*)\}\s*=\s*(?:options|settings|config|params)\b/g)) {
      for (const part of match[1].split(",")) {
        const m = part.match(/^\s*([A-Za-z_][\w]*)\s*=\s*(.+)$/);
        if (!m || !fieldNames.has(m[1]) || defaults.has(m[1])) continue;
        const resolved = resolveTokenText(m[2]);
        if (resolved) defaults.set(m[1], resolved);
      }
    }
  }
  for (const field of fieldNames) {
    if (defaults.has(field)) continue;
    const re = new RegExp(`\\b${field}\\s*\\?\\?\\s*([^,;)}]+)`, "g");
    for (const text of texts) {
      let done = false;
      for (const match of text.matchAll(re)) {
        const resolved = resolveTokenText(match[1]);
        if (resolved) {
          defaults.set(field, resolved);
          done = true;
          break;
        }
      }
      if (done) break;
    }
  }
  return defaults;
};

const toOptionField = (member, tsFiles = []) => {
  const description = member.description ?? "";
  const defaultMatch = description.match(/@default\s+(\S+)/);
  return {
    name: member.name,
    type: member.type,
    values: literalValuesOfType(member.type, tsFiles),
    optional: Boolean(member.optional),
    defaultValue: defaultMatch ? defaultMatch[1] : "-",
    description: shortenDescription(description.replace(/@default\s+\S+/, "")),
  };
};

const optionsMembersOf = (dir, componentName, jsApiTypes = []) => {
  if (!dir) return { main: [], nested: {} };
  const tsFiles = readdirSync(dir).filter((f) => f.endsWith(".ts")).map((f) => resolve(dir, f));
  const candidateNames = new Set();
  for (const file of tsFiles) {
    const text = readFileSync(file, "utf8");
    for (const match of text.matchAll(/\b([A-Z][A-Za-z]*Options)\b/g)) candidateNames.add(match[1]);
  }
  for (const typeText of jsApiTypes) {
    for (const match of typeText.matchAll(/\b([A-Z][A-Za-z]*Options)\b/g)) candidateNames.add(match[1]);
  }
  const collect = (typeName) => {
    const members = collectMembersOfType(tsFiles, typeName);
    if (!members) return null;
    const fields = members.map((m) => toOptionField(m, tsFiles));
    const defaults = runtimeDefaultsOf(tsFiles, new Set(fields.map((f) => f.name)));
    for (const field of fields) {
      if (field.defaultValue === "-" && defaults.has(field.name)) field.defaultValue = defaults.get(field.name);
    }
    return fields;
  };
  const main = [];
  const mainSeen = new Set();
  let apiSignatureText = "";
  for (const file of tsFiles) {
    const sf = parseFile(file);
    for (const stmt of sf.statements) {
      if (!ts.isTypeAliasDeclaration(stmt) && !ts.isInterfaceDeclaration(stmt)) continue;
      const stmtName = stmt.name.getText();
      if (stmtName === `${componentName}Api` || stmtName === `${componentName}API`) {
        apiSignatureText += printNode(stmt);
      }
    }
  }
  const apiOptionNames = new Set();
  for (const match of apiSignatureText.matchAll(/\b([A-Z][A-Za-z]*Options)\b/g)) apiOptionNames.add(match[1]);
  for (const match of apiSignatureText.matchAll(/\b(?:options|config|settings|params)\??:\s*([A-Z][A-Za-z]*)/g)) apiOptionNames.add(match[1]);
  for (const file of tsFiles) {
    const text = readFileSync(file, "utf8");
    for (const match of text.matchAll(/\b(?:options|config|settings|params)\??:\s*([A-Z][A-Za-z]*)/g)) apiOptionNames.add(match[1]);
  }
  const mainCandidates = [
    `${componentName}Options`,
    ...apiOptionNames,
    ...[...candidateNames].filter((n) => jsApiTypes.some((typeText) => typeText.includes(n))),
  ];
  for (const typeName of mainCandidates) {
    const fields = collect(typeName);
    if (!fields || mainSeen.has(typeName)) continue;
    mainSeen.add(typeName);
    for (const field of fields) {
      if (!main.some((f) => f.name === field.name)) main.push(field);
    }
  }
  const nested = {};
  const referenced = new Set();
  for (const field of main) {
    for (const match of field.type.matchAll(/\b([A-Z][A-Za-z]*Options)\b/g)) referenced.add(match[1]);
  }
  for (const typeName of referenced) {
    if (mainSeen.has(typeName)) continue;
    const fields = collect(typeName);
    if (fields) nested[typeName] = fields;
  }
  return { main, nested };
};

const detailFieldsOf = (dir) => {
  if (!dir) return {};
  const tsFiles = readdirSync(dir, { recursive: true })
    .map((f) => resolve(dir, f.toString()))
    .filter((f) => f.endsWith(".ts"));
  const typeNames = new Set();
  for (const file of tsFiles) {
    const text = readFileSync(file, "utf8");
    for (const match of text.matchAll(/export (?:type|interface) (\w*Detail)\b/g)) typeNames.add(match[1]);
  }
  const result = {};
  for (const typeName of typeNames) {
    const members = collectMembersOfType(tsFiles, typeName);
    if (members) result[typeName] = members.map((m) => toOptionField(m, tsFiles));
  }
  return result;
};

const UTILITIES_COMPONENTS = new Set([
  "Stack", "Center", "Grid", "GridCards", "Cluster", "Container", "Spacer", "Heading", "Text", "Page",
]);

const CLASS_OVERRIDES = {
  Stack: ["stack"],
  Center: ["center", "center-screen"],
  Grid: ["grid"],
  Cluster: ["cluster"],
  Container: ["container"],
  Spacer: ["spacer"],
  Heading: ["heading-1", "heading-2", "heading-3"],
  Text: ["body", "detail", "caption"],
  Page: ["page", "page-xs", "page-sm", "page-md", "page-lg", "page-xl", "page-2xl", "page-full"],
};

const TOKENS_OVERRIDES = {
  Stack: ["--spacing-2", "--stack-gap"],
  Center: [],
  Grid: ["--spacing-4", "--u", "--grid-min-column-width", "--grid-gap", "--grid-max-columns"],
  Cluster: ["--spacing-2", "--cluster-gap"],
  Container: ["--u"],
  Spacer: [],
  Heading: ["--text-xl", "--text-md", "--text-sm", "--leading-tight", "--font-semibold"],
  Text: ["--text-sm", "--text-xs", "--leading-normal", "--muted-foreground"],
  Page: ["--page-width", "--page-width-xs", "--page-width-sm", "--page-width-md", "--page-width-lg", "--page-width-xl", "--page-width-2xl"],
};

const DESCRIPTION_OVERRIDES = {
  Label:
    "CSS-only label. Associate it with a control through for/htmlFor or by wrapping the control.",
  Field:
    "CSS-only form field shell. Title, description and error stack around the control in visual order. Wire the title label to the control with for and id, and the error with aria-describedby.",
  Item:
    "Row item with media, title and actions. Use an anchor with .item-link for the interactive form, a div otherwise.",
  Breadcrumb:
    "Navigation trail for the current location. Mark the current page with .breadcrumb-current and aria-current=\"page\".",
  Separator:
    "Separates content horizontally or vertically.",
  Callout:
    "Highlighted note box. Default is info; use a tone class/prop for other states.",
  Spacer:
    "Flexible empty space for flex layouts. It pushes siblings apart inside a Cluster.",
  Toast:
    "Transient stacked notifications. Show a message with Toast.show(options) and dismiss it with Toast.dismiss(id).",
  Resizable:
    "Split panels separated by draggable handles. Drag a handle, or focus it and use the keyboard, to resize the panels.",
};

const REACT_SENTENCE = /\bref\b|JSX|\bprops\b|htmlFor|React|Snippet|forwardRef|uncontrolled|controlled|conditional rendering/i;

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

const PRIMARY_CLASS = { Button: "btn", Resizable: "resizable-group", Chart: "chart-card", AmbientBackground: "hero", Heading: "heading-1", Text: "body" };

const CLASS_KIND_ORDER = { Base: 0, Size: 1, Variant: 2, Layout: 3, State: 4, Part: 5 };

const CLASS_KIND_SUFFIXES = {
  Size: new Set(["xs", "sm", "md", "lg", "xl", "2xl"]),
  Variant: new Set(["default", "ghost", "destructive", "action", "link", "primary", "secondary", "outline", "solid", "success", "warning", "danger", "info", "accent", "required", "cards", "custom", "inverse"]),
  Layout: new Set(["block", "between", "start", "center", "full", "square", "vertical", "horizontal", "screen"]),
  State: new Set(["open", "active", "selected", "highlighted", "disabled", "checked", "indeterminate", "expanded", "collapsed", "loading", "invalid", "valid", "error", "pending", "current", "pressed", "hidden", "visible", "done", "uploading"]),
};

const SUFFIX_TEXT = {
  xs: "Extra small size.", sm: "Small size.", md: "Medium size.", lg: "Large size.", xl: "Extra large size.",
  default: "Default variant.", ghost: "Ghost variant.", destructive: "Destructive variant.", action: "Action variant.",
  link: "Link variant.", primary: "Primary variant.", secondary: "Secondary variant.", outline: "Outline variant.",
  solid: "Solid variant.", success: "Success tone.", warning: "Warning tone.", danger: "Danger tone.", info: "Info tone.",
  accent: "Accent tone.", required: "Marks the field as required.", icon: "Icon element.", block: "Full-width block layout.", vertical: "Vertical orientation.", horizontal: "Horizontal layout.", screen: "Full viewport height.", cards: "Card grid layout.", custom: "Custom variant.", inverse: "Inverse variant.", done: "Done state.", uploading: "Uploading state.", basic: "Basic variant.", secondary: "Secondary variant.", cover: "Cover layout variant.",
  between: "Space-between layout for children.", start: "Start-aligned layout.", end: "End-aligned layout.",
  center: "Centered layout.", full: "Full-size layout.", square: "Square layout.",
  open: "Open state.", active: "Active state.", selected: "Selected state.", highlighted: "Highlighted state.",
  disabled: "Disabled state.", checked: "Checked state.", indeterminate: "Indeterminate state.",
  expanded: "Expanded state.", collapsed: "Collapsed state.", loading: "Loading state.", invalid: "Invalid state.",
  valid: "Valid state.", error: "Error state.", pending: "Pending state.", current: "Current state.",
  pressed: "Pressed state.", hidden: "Hidden state.", visible: "Visible state.",
};

const CLASS_KIND_OVERRIDES = {
  "btn-icon": "Layout",
  "item-media-icon": "Part",
  "callout-icon": "Part",
  "field-error": "Part",
  "calendar-day-range-end": "State",
  "calendar-basic": "Variant",
  "card-cover": "Variant",
  "metric-card-error": "Part",
};

const MANUAL_CLASSES = {
  Modal: ["modal-close"],
  Calendar: ["calendar-nav-previous", "calendar-nav-next"],
  DataTable: ["data-table-sentinel"],
};

const MANUAL_ATTRIBUTES = {
  Separator: [
    { name: "aria-orientation", values: ["horizontal", "vertical"], defaultValue: "horizontal" },
  ],
  Breadcrumb: [
    { name: "aria-current", values: ["page"], defaultValue: "-" },
    { name: "aria-label", values: ["Breadcrumb"], defaultValue: "Breadcrumb" },
    { name: "aria-hidden", values: ["true"], defaultValue: "-" },
  ],

  Popover: [
    { name: "data-side", values: ["top", "bottom", "left", "right"], defaultValue: "bottom" },
    { name: "data-align", values: ["start", "center", "end"], defaultValue: "center" },
    { name: "data-placement", values: ["top", "bottom", "left", "right"], defaultValue: "-" },
  ],
  Tooltip: [
    { name: "data-side", values: ["top", "bottom", "left", "right"], defaultValue: "top" },
    { name: "data-align", values: ["start", "center", "end"], defaultValue: "center" },
    { name: "data-placement", values: ["top", "bottom", "left", "right"], defaultValue: "-" },
  ],
  HoverCard: [
    { name: "data-side", values: ["top", "bottom", "left", "right"], defaultValue: "bottom" },
    { name: "data-align", values: ["start", "center", "end"], defaultValue: "center" },
    { name: "data-placement", values: ["top", "bottom", "left", "right"], defaultValue: "-" },
  ],
  DropdownMenu: [{ name: "data-align", values: ["start", "center", "end"], defaultValue: "start" }],
  Slider: [
    { name: "aria-orientation", values: ["horizontal", "vertical"], defaultValue: "horizontal" },
    { name: "data-min", values: ["number"], defaultValue: "0" },
    { name: "data-max", values: ["number"], defaultValue: "100" },
    { name: "data-value", values: ["number"], defaultValue: "0" },
  ],
  Calendar: [
    { name: "data-mode", values: ["single", "range"], defaultValue: "single" },
    { name: "data-value", values: ["YYYY-MM-DD"], defaultValue: "-" },
    { name: "data-min", values: ["YYYY-MM-DD"], defaultValue: "-" },
    { name: "data-max", values: ["YYYY-MM-DD"], defaultValue: "-" },
    { name: "data-calendar", values: ["true"], defaultValue: "-" },
  ],
  Select: [
    { name: "data-placement", values: ["up", "down"], defaultValue: "-" },
    { name: "data-value", values: ["any string"], defaultValue: "-" },
  ],
  Combobox: [
    { name: "data-multiple", values: ["false", "true"], defaultValue: "false" },
    { name: "data-clearable", values: ["false", "true"], defaultValue: "false" },
    { name: "data-placement", values: ["up", "down"], defaultValue: "-" },
  ],
  DataTable: [
    { name: "aria-sort", values: ["ascending", "descending"], defaultValue: "-" },
    { name: "data-id", values: ["any string"], defaultValue: "-" },
    { name: "data-sort-key", values: ["any string"], defaultValue: "-" },
    { name: "data-action", values: ["any string"], defaultValue: "-" },
  ],
};

const CSSVAR_OVERRIDES = {
  Grid: ["--grid-min-column-width", "--grid-gap", "--grid-max-columns"],
  Container: ["--container-max-width", "--container-max-height"],
};

const CLASS_DESCRIPTIONS = {
  btn: "Required base class on a native button element. Default size is medium.",
  "btn-sm": "Small control height from the --control-height-sm token.",
  "btn-lg": "Large control height from the --control-height-lg token.",
  "btn-default": "Explicit default variant. A bare .btn is already the default.",
  "btn-ghost": "Transparent background that appears on hover.",
  "btn-destructive": "Destructive styling for dangerous actions.",
  "btn-action": "Filled foreground background for the primary action.",
  "btn-link": "Link styling. Use it on a real anchor element instead of a button.",
  "btn-icon": "Square padding for icon-only buttons. Requires an accessible name such as aria-label.",
  "btn-block": "Full width of the container.",
  "btn-between": "Pushes the first and last children to opposite edges.",
  "btn-start": "Aligns children to the start edge.",
  "heading-1": "Largest heading level.",
  "heading-2": "Section heading level.",
  "heading-3": "Subsection heading level.",
  stack: "Vertical stack.",


  "center-screen": "Centers content and fills the viewport height.",
  "callout-icon": "Leading icon slot at the start of the callout.",
  "field-error": "Error text below the control. Wire it with aria-describedby.",
  "item-media-icon": "Square media box that holds an icon.",
  "separator-vertical": "Vertical orientation for use inside a row.",
  "calendar-day-range-end": "Last day of a selected range.",
  "calendar-basic": "Basic calendar host variant.",
  "calendar-basic-secondary": "Secondary basic calendar variant.",
  "card-cover": "Cover layout variant. The image fills the card as a background.",
  "toast-icon": "Generated icon container.",
  "line-numbers": "Shows line numbers next to the code.",
  "no-header": "Hides the header bar of the code block.",
  "line-numbers-rows": "Rows generated by the engine to hold line numbers.",
};

const primaryClassOf = (componentName) => PRIMARY_CLASS[componentName] ?? kebab(componentName);

const classKind = (componentName, className) => {
  if (CLASS_KIND_OVERRIDES[className]) return CLASS_KIND_OVERRIDES[className];
  if (className === primaryClassOf(componentName)) return "Base";
  const tail = className.split("-").pop();
  if (tail === "link") return ["Button", "Badge"].includes(componentName) ? "Variant" : "Part";
  const suffix = className.split("-").pop();
  for (const [kind, suffixes] of Object.entries(CLASS_KIND_SUFFIXES)) {
    if (suffixes.has(suffix)) return kind;
  }
  return "Part";
};

const classDescription = (componentName, className, componentDescription) => {
  let text;
  if (CLASS_DESCRIPTIONS[className]) {
    text = CLASS_DESCRIPTIONS[className];
  } else if (className === primaryClassOf(componentName)) {
    const first = componentDescription.split(". ")[0].trim();
    text = first ? (first.endsWith(".") ? first : `${first}.`) : `${componentName} base class.`;
  } else {
    const suffix = className.split("-").pop();
    if (SUFFIX_TEXT[suffix]) {
      text = SUFFIX_TEXT[suffix];
    } else {
      const primary = primaryClassOf(componentName);
      const rest = className.startsWith(`${primary}-`) ? className.slice(primary.length + 1) : className;
      const words = rest.replaceAll("-", " ").trim();
      const capitalized = words.charAt(0).toUpperCase() + words.slice(1);
      text =
        classKind(componentName, className) === "Part"
          ? `${capitalized} part of ${componentName}.`
          : `${capitalized} modifier.`;
    }
  }
  return shortenDescription(text);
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

const ALL_PRIMARY_CLASSES = new Set([...componentFiles.keys()].map((n) => primaryClassOf(n)));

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
  if (UTILITIES_COMPONENTS.has(name)) {
    const allowedVars = CSSVAR_OVERRIDES[name] ?? [];
    core.cssVars = core.cssVars.filter((v) => allowedVars.includes(v.name));
    if (name === "Grid") {
      if (!core.cssVars.some((v) => v.name === "--grid-min-column-width")) core.cssVars.push({ name: "--grid-min-column-width", value: "calc(var(--u) * 60)" });
      if (!core.cssVars.some((v) => v.name === "--grid-gap")) core.cssVars.push({ name: "--grid-gap", value: "var(--spacing-4)" });
      if (!core.cssVars.some((v) => v.name === "--grid-max-columns")) core.cssVars.push({ name: "--grid-max-columns", value: "99" });
    }
    if (name === "Stack") {
      if (!core.cssVars.some((v) => v.name === "--stack-gap")) core.cssVars.push({ name: "--stack-gap", value: "var(--spacing-2)" });
    }
    if (name === "Cluster") {
      if (!core.cssVars.some((v) => v.name === "--cluster-gap")) core.cssVars.push({ name: "--cluster-gap", value: "var(--spacing-2)" });
    }
    core.cssVars.sort((a, b) => a.name.localeCompare(b.name));
    core.dataAttributes = [];
  }
  if (name === "Field") core.cssClasses = core.cssClasses.filter((c) => c !== "label");
  if (name === "CodeBlock") core.cssClasses = core.cssClasses.filter((c) => !c.startsWith("token"));
  for (const manual of MANUAL_CLASSES[name] ?? []) {
    if (!core.cssClasses.includes(manual)) core.cssClasses.push(manual);
  }
  for (const attr of MANUAL_ATTRIBUTES[name] ?? []) {
    const existing = core.dataAttributes.find((a) => a.name === attr.name);
    if (existing) {
      existing.values = [...new Set([...existing.values, ...attr.values])].sort();
      if (attr.defaultValue && attr.defaultValue !== "-") existing.defaultValue = attr.defaultValue;
    } else {
      core.dataAttributes.push({ name: attr.name, values: [...attr.values], defaultValue: attr.defaultValue ?? "-" });
    }
  }
  core.dataAttributes.sort((a, b) => a.name.localeCompare(b.name));
  {
    const ownPrimary = primaryClassOf(name);
    core.cssClasses = core.cssClasses.filter((c) => {
      if (c === ownPrimary || c.startsWith(`${ownPrimary}-`)) return true;
      for (const primary of ALL_PRIMARY_CLASSES) {
        if (primary !== ownPrimary && (c === primary || c.startsWith(`${primary}-`))) return false;
      }
      return true;
    });
  }

  const descriptionText =
    (DESCRIPTION_OVERRIDES[name] ?? sanitizeDescription(description ?? "")) || fallbackDescription(name);
  const jsApi = apiMembersOf(coreDirFor(name), name);
  const options = optionsMembersOf(coreDirFor(name), name, jsApi.map((m) => m.type));
  for (const field of options.main) {
    if (!field.values.length) continue;
    const attrName = `data-${kebab(field.name)}`;
    const existing = core.dataAttributes.find((a) => a.name === attrName);
    if (!existing) continue;
    existing.values = [...new Set([...existing.values, ...field.values])].sort();
    if (existing.defaultValue === "-" && field.defaultValue !== "-") existing.defaultValue = field.defaultValue;
  }
  components[name] = {
    name,
    description: descriptionText,
    jsApi,
    controllerApi: controllerMembersOf(coreDirFor(name), name),
    options: options.main,
    nestedOptions: options.nested,
    detailFields: detailFieldsOf(coreDirFor(name)),
    coreEvents: core.events,
    detailTypes: core.detailTypes,
    tokensUsed: core.tokensUsed,
    cssClasses: core.cssClasses,
    classes: core.cssClasses
      .map((className) => ({
        name: className,
        kind: classKind(name, className),
        description: classDescription(name, className, descriptionText),
      }))
      .sort((a, b) => CLASS_KIND_ORDER[a.kind] - CLASS_KIND_ORDER[b.kind] || a.name.localeCompare(b.name)),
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
  const descriptionText =
    DESCRIPTION_OVERRIDES[exported] ?? fallbackDescription(exported);
  const jsApi = apiMembersOf(coreDirFor(exported), exported);
  const options = optionsMembersOf(coreDirFor(exported), exported, jsApi.map((m) => m.type));
  components[exported] = {
    name: exported,
    description: descriptionText,
    jsApi,
    controllerApi: controllerMembersOf(coreDirFor(exported), exported),
    options: options.main,
    nestedOptions: options.nested,
    detailFields: detailFieldsOf(coreDirFor(exported)),
    coreEvents: core.events,
    detailTypes: core.detailTypes,
    tokensUsed: core.tokensUsed,
    cssClasses: core.cssClasses,
    classes: core.cssClasses
      .map((className) => ({
        name: className,
        kind: classKind(exported, className),
        description: classDescription(exported, className, descriptionText),
      }))
      .sort((a, b) => CLASS_KIND_ORDER[a.kind] - CLASS_KIND_ORDER[b.kind] || a.name.localeCompare(b.name)),
    dataAttributes: core.dataAttributes,
    cssVars: core.cssVars,
  };
}

for (const exported of UTILITIES_COMPONENTS) {
  if (components[exported]) continue;
  const core = scanCoreDir(resolve(CORE_SRC, "styles"));
  if (CLASS_OVERRIDES[exported]) core.cssClasses = CLASS_OVERRIDES[exported].filter((c) => core.cssClasses.includes(c));
  const descriptionText = DESCRIPTION_OVERRIDES[exported] ?? fallbackDescription(exported);
  components[exported] = {
    name: exported,
    description: descriptionText,
    jsApi: [],
    controllerApi: [],
    options: [],
    nestedOptions: {},
    detailFields: {},
    coreEvents: [],
    detailTypes: [],
    tokensUsed: TOKENS_OVERRIDES[exported] ?? [],
    cssClasses: core.cssClasses,
    classes: core.cssClasses
      .map((className) => ({
        name: className,
        kind: classKind(exported, className),
        description: classDescription(exported, className, descriptionText),
      }))
      .sort((a, b) => CLASS_KIND_ORDER[a.kind] - CLASS_KIND_ORDER[b.kind] || a.name.localeCompare(b.name)),
    dataAttributes: [],
    cssVars: [],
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

// Keep only components that have a documentation page. The React barrel
// also exports every subcomponent part (SelectContent, TableCell, ...),
// which inflated the file with entries no page ever renders.
const docsGroupsText = readFileSync(resolve(ROOT, "apps/docs/src/groups.ts"), "utf8");
const docsGroupsBlock = docsGroupsText.slice(
  docsGroupsText.indexOf("export const GROUPS"),
  docsGroupsText.indexOf("export const GUIDES"),
);
const documented = new Set(
  [...docsGroupsBlock.matchAll(/components:\s*\[([^\]]+)\]/g)].flatMap((m) =>
    [...m[1].matchAll(/"([A-Za-z]+)"/g)].map((n) => n[1]),
  ),
);
for (const name of Object.keys(components)) {
  if (!documented.has(name)) delete components[name];
}

// --- framework APIs: React props/events/slots and Svelte props --------------
// The vanilla docs switch between these datasets. React data comes from the
// wrapper *Props types; Svelte data from the Props interfaces and $props()
// destructuring defaults in each .svelte file. Only documented names (the
// sidebar list computed above) are emitted.
const classifyFrameworkProps = (props) => {
  const unique = [...new Map(props.map((pr) => [pr.name, pr])).values()];
  const isEvent = (pr) => /^on[A-Z]/.test(pr.name) && pr.type.includes("=>");
  const isSlot = (pr) => pr.name === "children" || pr.type.includes("Snippet") || pr.type.includes("ReactNode");
  return {
    props: unique.filter((pr) => !isEvent(pr) && !isSlot(pr)),
    events: unique.filter(isEvent).map((pr) => ({ name: pr.name, type: pr.type, description: pr.description ?? "" })),
    slots: unique.filter(isSlot).map((pr) => ({ name: pr.name, type: pr.type })),
  };
};

const isExportedStmt = (stmt) =>
  Boolean(stmt.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword));

const coreTsFilesFor = (componentName) => {
  const dir = coreDirFor(componentName);
  if (!dir || !existsSync(dir)) return [];
  return readdirSync(dir).filter((f) => f.endsWith(".ts")).map((f) => resolve(dir, f));
};

const extractPropsFromSourceFile = (sf, componentName, defaults, typeSources) => {
  const targetNames = new Set([`${componentName}Props`]);
  if (componentName === "Resizable") targetNames.add("ResizableGroupProps");
  const allExported = [];
  const primary = [];
  for (const stmt of sf.statements) {
    if (!isExportedStmt(stmt)) continue;
    const isIface = ts.isInterfaceDeclaration(stmt) && stmt.name.getText().endsWith("Props");
    const isAlias = ts.isTypeAliasDeclaration(stmt) && stmt.name.getText().endsWith("Props") && stmt.type;
    if (!isIface && !isAlias) continue;
    const stmtName = stmt.name.getText();
    const collected = [];
    if (isIface) {
      for (const member of membersOf(stmt.members, sf)) {
        collected.push({
          ...member,
          values: literalValuesOfType(member.type, typeSources),
          defaultValue: defaults.get(member.name) ?? "-",
        });
      }
    } else if (isAlias) {
      const parts = ts.isIntersectionTypeNode(stmt.type) ? stmt.type.types : [stmt.type];
      for (const part of parts) {
        if (ts.isTypeLiteralNode(part)) {
          for (const member of membersOf(part.members, sf)) {
            collected.push({
              ...member,
              values: literalValuesOfType(member.type, typeSources),
              defaultValue: defaults.get(member.name) ?? "-",
            });
          }
        }
      }
    }
    if (targetNames.has(stmtName)) primary.push(...collected);
    else allExported.push(...collected);
  }
  return primary.length ? primary : allExported;
};

const reactComponents = {};
for (const name of documented) {
  const file =
    componentFiles.get(name) ??
    (name === "Resizable" ? resolve(REACT_SRC, "resizable.tsx") : undefined);
  if (!file || !existsSync(file)) {
    reactComponents[name] = { props: [], events: [], slots: [], cssOnly: true };
    continue;
  }
  const sf = parseFile(file);
  const defaults = defaultsOf(sf);
  const typeSources = [sf, ...coreTsFilesFor(name)];
  const props = extractPropsFromSourceFile(sf, name, defaults, typeSources);
  reactComponents[name] = classifyFrameworkProps(props);
}
if (reactComponents.Avatar) {
  reactComponents.Avatar.props = (reactComponents.Avatar.props || []).filter((p) => p.name !== "style");
  for (const p of reactComponents.Avatar.props) {
    if (p.name === "src") { p.name = "imageSrc"; p.description = "Image URL. When omitted, children are used as fallback."; }
    if (p.name === "alt") { p.name = "imageAlt"; p.description = "Alt text for the image."; p.defaultValue = '""'; }
  }
}
if (reactComponents.AvatarGroup) {
  reactComponents.AvatarGroup.props = (reactComponents.AvatarGroup.props || []).filter((p) => p.name !== "size");
}
if (reactComponents.Progress) {
  reactComponents.Progress.props = (reactComponents.Progress.props || []).filter((p) => !["label", "onValueChange"].includes(p.name));
  for (const s of reactComponents.Progress.slots || []) {
    if (s.name === "label") { s.required = false; s.defaultValue = "-"; s.description = s.description || "Optional label shown above the bar."; }
  }
  for (const e of reactComponents.Progress.events || []) {
    if (e.name === "onValueChange") { e.defaultValue = "-"; e.description = e.description || "Called when the value changes through the controller."; }
  }
}
// Post-process Calendar: range mode is DatePicker-only.
if (reactComponents.Combobox) {
  reactComponents.Combobox.props = (reactComponents.Combobox.props || []).filter((p) => !["inputProps"].includes(p.name));
}
if (reactComponents.Calendar) {
  reactComponents.Calendar.props = (reactComponents.Calendar.props || []).filter((p) => p.name !== "mode");
  for (const prop of reactComponents.Calendar.props || []) {
    if (prop.name === "locale") { prop.defaultValue = "-"; prop.description = prop.description || "Locale for month/day labels. Defaults to document/browser locale."; }
    if (prop.name === "label") { prop.defaultValue = "-"; prop.description = prop.description || "Accessible name for the calendar."; }
    if (prop.name === "min" || prop.name === "max") { prop.description = prop.description || (prop.name === "min" ? "Minimum selectable date." : "Maximum selectable date."); }
  }
}
const toastOptionsReact = [
  { name: "type", type: '"default" | "success" | "info" | "warning" | "error" | "loading"', optional: true, values: ["default","success","info","warning","error","loading"], defaultValue: '"default"', description: "Visual and semantic type of the toast." },
  { name: "title", type: "string", optional: true, defaultValue: "-", description: "Main toast text." },
  { name: "description", type: "string", optional: true, defaultValue: "-", description: "Secondary text shown below the title." },
  { name: "duration", type: "number | null", optional: true, defaultValue: "5000", description: "Auto-dismiss time in ms. Use null to keep it visible until dismissed." },
  { name: "actionProps", type: "{ children?: string; onClick?: () => void }", optional: true, defaultValue: "-", description: "Optional action button shown in the toast." },
];
if (reactComponents.Toast) reactComponents.Toast.props = toastOptionsReact;
if (reactComponents.Accordion) {
  reactComponents.Accordion.props = [
    { name: "items", type: "readonly AccordionItem[]", optional: false, defaultValue: "-", description: "Items to render. Each item: { value?, trigger, content, open?, disabled? }." },
    { name: "multiple", type: "boolean", optional: true, defaultValue: "false", description: "Allows multiple items open at once." },
    { name: "openValue", type: "readonly string[] | string | null", optional: true, defaultValue: "-", description: "Controlled open value(s)." },
    { name: "defaultOpenValue", type: "readonly string[] | string | null", optional: true, defaultValue: "-", description: "Initial open value(s) when uncontrolled." },
    { name: "onChange", type: "(detail: AccordionChangeDetail) => void", optional: true, defaultValue: "-", description: "Fires when an item opens or closes." },
    { name: "className", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  reactComponents.Accordion.events = [];
}
if (reactComponents.Attachment) {
  reactComponents.Attachment.props = [
    { name: "title", type: "ReactNode", optional: false, defaultValue: "-", description: "File name or title." },
    { name: "icon", type: "ReactNode", optional: false, defaultValue: "-", description: "Leading icon." },
    { name: "description", type: "ReactNode", optional: true, defaultValue: "-", description: "Secondary text (size, status)." },
    { name: "state", type: '"done" | "uploading" | "error"', optional: true, values: ["done","uploading","error"], defaultValue: '"done"', description: "Visual state." },
    { name: "actions", type: "ReactNode", optional: true, defaultValue: "-", description: "Trailing actions." },
    { name: "triggerLabel", type: "string", optional: true, defaultValue: "-", description: "Makes the whole row clickable; used as aria-label." },
    { name: "triggerHref", type: "string", optional: true, defaultValue: "-", description: "When set with triggerLabel, renders the trigger as a link." },
    { name: "children", type: "ReactNode", optional: true, defaultValue: "-", description: "Extra content between body and actions." },
    { name: "className", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  reactComponents.Attachment.slots = [];
}
if (reactComponents.DataTable) {
  reactComponents.DataTable.props = [
    { name: "DataTable", type: "ReactNode", optional: true, defaultValue: "-", description: "Root. Props: `sortComparators`, `onSortChange`, `onSelectionChange`, `onRowAction`, `onLoadMore`, `children`, `className`." },
    { name: "DataTableScroll", type: "ReactNode", optional: true, defaultValue: "-", description: "Scrollable region. Props: `tabIndex` (0), `role` (`\"region\"`), `children`, `className`." },
    { name: "DataTableSortButton", type: "ReactNode", optional: true, defaultValue: "-", description: "Sort trigger inside `th[data-sort-key]`. Props: `children`, `className`." },
    { name: "sortComparators", type: "Partial<Record<string, DataTableSortComparator>>", optional: true, defaultValue: "-", description: "DataTable: per-column comparators for client-side sorting." },
    { name: "onSortChange", type: "(detail: DataTableSortChangeDetail) => void", optional: true, defaultValue: "-", description: "DataTable: fires when sort changes." },
    { name: "onSelectionChange", type: "(detail: DataTableSelectionChangeDetail) => void", optional: true, defaultValue: "-", description: "DataTable: fires when row selection changes." },
    { name: "onRowAction", type: "(detail: DataTableActionDetail) => void", optional: true, defaultValue: "-", description: "DataTable: fires when a row action button is clicked." },
    { name: "onLoadMore", type: "(detail: DataTableLoadMoreDetail) => void", optional: true, defaultValue: "-", description: "DataTable: fires when the scroll sentinel is reached." },
    { name: "children", type: "ReactNode", optional: true, defaultValue: "-", description: "Content." },
    { name: "className", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  reactComponents.DataTable.slots = [];
}
if (reactComponents.Table) {
  reactComponents.Table.props = [
    { name: "Table", type: "ReactNode", optional: true, defaultValue: "-", description: "Root table." },
    { name: "TableHeader", type: "ReactNode", optional: true, defaultValue: "-", description: "Header section (`thead`)." },
    { name: "TableBody", type: "ReactNode", optional: true, defaultValue: "-", description: "Body section (`tbody`)." },
    { name: "TableFooter", type: "ReactNode", optional: true, defaultValue: "-", description: "Footer section (`tfoot`)." },
    { name: "TableRow", type: "ReactNode", optional: true, defaultValue: "-", description: "Row (`tr`)." },
    { name: "TableHead", type: "ReactNode", optional: true, defaultValue: "-", description: "Header cell (`th`). Prop: `scope` = \"col\" | \"row\" | \"colgroup\" | \"rowgroup\" (default \"col\")." },
    { name: "TableCell", type: "ReactNode", optional: true, defaultValue: "-", description: "Data cell (`td`)." },
    { name: "TableCaption", type: "ReactNode", optional: true, defaultValue: "-", description: "Caption (`caption`)." },
    { name: "TableScroll", type: "ReactNode", optional: true, defaultValue: "-", description: "Scrollable region wrapper. Props: `tabIndex` (0), `role` (\"region\")." },
  ];
  reactComponents.Table.slots = [];
}
if (reactComponents.Item) {
  reactComponents.Item.props = [
    { name: "title", type: "ReactNode", optional: false, defaultValue: "-", description: "Item title." },
    { name: "description", type: "ReactNode", optional: true, defaultValue: "-", description: "Secondary text below the title." },
    { name: "icon", type: "ReactNode", optional: true, defaultValue: "-", description: "Leading icon. Ignored when imageSrc is set." },
    { name: "imageSrc", type: "string", optional: true, defaultValue: "-", description: "Image URL for the leading media." },
    { name: "imageAlt", type: "string", optional: true, defaultValue: '""', description: "Alt text for imageSrc." },
    { name: "actions", type: "ReactNode", optional: true, defaultValue: "-", description: "Trailing actions." },
    { name: "href", type: "string", optional: true, defaultValue: "-", description: "When set, renders the item as a link." },
    { name: "className", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  reactComponents.Item.slots = [];
}
if (reactComponents.Card) {
  const want = [
    { name: "image", type: "ReactNode", optional: true, defaultValue: "-", description: "Media shown at the top of the card (or as cover background)." },
    { name: "cover", type: "boolean", optional: true, defaultValue: "false", description: "Makes the image fill the card as a cover background." },
    { name: "title", type: "ReactNode", optional: true, defaultValue: "-", description: "Structured header title." },
    { name: "description", type: "ReactNode", optional: true, defaultValue: "-", description: "Structured header description." },
    { name: "action", type: "ReactNode", optional: true, defaultValue: "-", description: "Action shown at the top-right of the header." },
    { name: "header", type: "ReactNode", optional: true, defaultValue: "-", description: "Free-form header content. Takes precedence over title/description/action." },
    { name: "children", type: "ReactNode", optional: true, defaultValue: "-", description: "Main card content." },
    { name: "footer", type: "ReactNode", optional: true, defaultValue: "-", description: "Footer content." },
    { name: "footerSeparated", type: "boolean", optional: true, defaultValue: "false", description: "Shows a separator line above the footer." },
    { name: "size", type: '"compact" | "spacious"', optional: true, values: ["compact","spacious"], defaultValue: "-", description: "Padding size." },
    { name: "interactive", type: "boolean", optional: true, defaultValue: "false", description: "Adds hover/press feedback for clickable cards." },
    { name: "className", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  reactComponents.Card.props = want;
  reactComponents.Card.slots = [];
}
if (reactComponents.MetricCard) {
  const want = [
    { name: "title", type: "ReactNode", optional: false, defaultValue: "-", description: "Card title." },
    { name: "value", type: "ReactNode", optional: false, defaultValue: "-", description: "Main metric value." },
    { name: "change", type: "ReactNode", optional: true, defaultValue: "-", description: "Delta value shown in the trend badge (e.g. 12%)." },
    { name: "changeLabel", type: "ReactNode", optional: true, defaultValue: "-", description: "Context text next to the change badge (e.g. vs last month)." },
    { name: "trend", type: '"up" | "down"', optional: true, values: ["up","down"], defaultValue: "-", description: "Visual trend for the change." },
    { name: "icon", type: "ReactNode", optional: true, defaultValue: "-", description: "Optional icon shown in the header." },
    { name: "actions", type: "ReactNode", optional: true, defaultValue: "-", description: "Optional header actions." },
    { name: "footer", type: "ReactNode", optional: true, defaultValue: "-", description: "Footer content." },
    { name: "footerSeparated", type: "boolean", optional: true, defaultValue: "false", description: "Shows a separator line above the footer." },
    { name: "inverse", type: "boolean", optional: true, defaultValue: "false", description: "Inverts trend colors." },
    { name: "size", type: '"sm"', optional: true, values: ["sm"], defaultValue: "-", description: "Compact size." },
    { name: "className", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  reactComponents.MetricCard.props = want;
  reactComponents.MetricCard.slots = [];
}

if (reactComponents.Tabs) {
  reactComponents.Tabs.props = [
    { name: "items", type: "readonly TabsItem[]", optional: false, defaultValue: "-", description: "Tabs to render. Each item: { value, label, content?, count?, disabled? }." },
    { name: "value", type: "string", optional: true, defaultValue: "-", description: "Controlled active tab value." },
    { name: "defaultValue", type: "string", optional: true, defaultValue: "-", description: "Initial active tab when uncontrolled." },
    { name: "listLabel", type: "string", optional: true, defaultValue: "-", description: "Accessible label for the tab list." },
    { name: "onValueChange", type: "(detail: TabsChangeDetail) => void", optional: true, defaultValue: "-", description: "Fires when the active tab changes." },
    { name: "className", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  reactComponents.Tabs.events = [];
}
if (reactComponents.Breadcrumb) {
  reactComponents.Breadcrumb.props = [
    { name: "items", type: "readonly BreadcrumbEntry[]", optional: false, defaultValue: "-", description: "Trail items. Page: { type?: \"page\", label, href?, current?, icon? }. Ellipsis: { type: \"ellipsis\" }." },
    { name: "aria-label", type: "string", optional: true, defaultValue: '"Breadcrumb"', description: "Accessible label for the nav." },
    { name: "className", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  reactComponents.Breadcrumb.events = [];
}
if (reactComponents.Pagination) {
  reactComponents.Pagination.props = [
    { name: "Pagination", type: "ReactNode", optional: true, defaultValue: "-", description: "Root nav. Props: `aria-label` (Pagination), `children`, `className`." },
    { name: "PaginationContent", type: "ReactNode", optional: true, defaultValue: "-", description: "List container (`ol`). Props: `children`, `className`." },
    { name: "PaginationItem", type: "ReactNode", optional: true, defaultValue: "-", description: "List item (`li`). Props: `children`, `className`." },
    { name: "PaginationLink", type: "ReactNode", optional: true, defaultValue: "-", description: "Page link/button. Props: `href`, `current`, `disabled`, `children`, `className`." },
    { name: "PaginationPrevious", type: "ReactNode", optional: true, defaultValue: "-", description: "Previous button. Props: `aria-label` (Previous), `children`, `className`." },
    { name: "PaginationNext", type: "ReactNode", optional: true, defaultValue: "-", description: "Next button. Props: `aria-label` (Next), `children`, `className`." },
    { name: "PaginationEllipsis", type: "ReactNode", optional: true, defaultValue: "-", description: "Ellipsis item. Props: `children` (…), `className`." },
    { name: "children", type: "ReactNode", optional: true, defaultValue: "-", description: "Content." },
    { name: "className", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  reactComponents.Pagination.slots = [];
}
if (reactComponents.Sidebar) {
  reactComponents.Sidebar.props = [
    { name: "Sidebar", type: "ReactNode", optional: true, defaultValue: "-", description: "Root aside. Props: `children`, `className`." },
    { name: "SidebarGroup", type: "ReactNode", optional: true, defaultValue: "-", description: "Collapsible group. Props: `label`, `defaultExpanded` (false), `children`." },
    { name: "SidebarLink", type: "ReactNode", optional: true, defaultValue: "-", description: "Navigation link. Props: `href`, `current`, `children`." },
    { name: "children", type: "ReactNode", optional: true, defaultValue: "-", description: "Content." },
    { name: "className", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  reactComponents.Sidebar.slots = [];
}
if (reactComponents.Sheet) {
  reactComponents.Sheet.props = [
    { name: "title", type: "ReactNode", optional: true, defaultValue: "-", description: "Sheet title." },
    { name: "description", type: "ReactNode", optional: true, defaultValue: "-", description: "Supporting text below the title." },
    { name: "open", type: "boolean", optional: true, defaultValue: "-", description: "Controlled visibility." },
    { name: "onOpenChange", type: "(detail: { open: boolean }) => void", optional: true, defaultValue: "-", description: "Fires when visibility changes." },
    { name: "side", type: '"right" | "left" | "top" | "bottom"', optional: true, defaultValue: '"right"', description: "Edge the sheet slides from." },
    { name: "floating", type: "boolean", optional: true, defaultValue: "false", description: "Uses floating sheet styling." },
    { name: "modal", type: "boolean", optional: true, defaultValue: "true", description: "When false, no overlay or scroll lock." },
    { name: "footer", type: "ReactNode", optional: true, defaultValue: "-", description: "Footer actions." },
    { name: "children", type: "ReactNode", optional: true, defaultValue: "-", description: "Sheet body content." },
    { name: "className", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  reactComponents.Sheet.events = [];
  reactComponents.Sheet.slots = [];
}
if (reactComponents.Dialog) {
  reactComponents.Dialog.props = [
    { name: "title", type: "ReactNode", optional: false, defaultValue: "-", description: "Dialog title." },
    { name: "description", type: "ReactNode", optional: true, defaultValue: "-", description: "Supporting text below the title." },
    { name: "icon", type: "ReactNode", optional: true, defaultValue: "-", description: "Icon shown in the header." },
    { name: "footer", type: "ReactNode", optional: true, defaultValue: "-", description: "Footer actions." },
    { name: "open", type: "boolean", optional: true, defaultValue: "-", description: "Controlled visibility." },
    { name: "onOpenChange", type: "(detail: { open: boolean }) => void", optional: true, defaultValue: "-", description: "Fires when visibility changes." },
    { name: "centered", type: "boolean", optional: true, defaultValue: "false", description: "Centers header and content." },
    { name: "destructive", type: "boolean", optional: true, defaultValue: "false", description: "Applies destructive styling." },
    { name: "children", type: "ReactNode", optional: true, defaultValue: "-", description: "Dialog body content." },
    { name: "className", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  reactComponents.Dialog.events = [];
  reactComponents.Dialog.slots = [];
}
if (reactComponents.Modal) {
  reactComponents.Modal.props = [
    { name: "open", type: "boolean", optional: true, defaultValue: "-", description: "Controlled visibility." },
    { name: "onOpenChange", type: "(detail: { open: boolean }) => void", optional: true, defaultValue: "-", description: "Fires when visibility changes." },
    { name: "label", type: "string", optional: true, defaultValue: "-", description: "Accessible name when no visible title is rendered inside." },
    { name: "children", type: "ReactNode", optional: true, defaultValue: "-", description: "Modal content." },
    { name: "className", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  reactComponents.Modal.events = [];
  reactComponents.Modal.slots = [];
}
if (reactComponents.Toc) {
  reactComponents.Toc.props = [
    { name: "items", type: "Array<{ id: string; label: string; level?: number }>", optional: false, defaultValue: "-", description: "Table of contents items." },
    { name: "title", type: "string", optional: true, defaultValue: '"On this page"', description: "Title text." },
    { name: "className", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  reactComponents.Toc.events = [];
  reactComponents.Toc.slots = [];
}
if (reactComponents.Mermaid) {
  reactComponents.Mermaid.props = [
    { name: "source", type: "string", optional: false, defaultValue: "-", description: "Mermaid diagram source." },
    { name: "className", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  reactComponents.Mermaid.events = [];
  reactComponents.Mermaid.slots = [];
}
if (reactComponents.AmbientBackground) {
  reactComponents.AmbientBackground.props = [
    { name: "accent", type: "string | null", optional: true, defaultValue: "-", description: "Accent color used by the background layers." },
    { name: "children", type: "ReactNode", optional: true, defaultValue: "-", description: "Content rendered above the background." },
    { name: "className", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  reactComponents.AmbientBackground.events = [];
  reactComponents.AmbientBackground.slots = [];
}
if (reactComponents.Resizable) {
  reactComponents.Resizable.props = [
    { name: "ResizableGroup", type: "ReactNode", optional: true, defaultValue: "-", description: "Group container. Props: `vertical`, `children`, `className`." },
    { name: "ResizablePanel", type: "ReactNode", optional: true, defaultValue: "-", description: "Panel. Props: `defaultSize` (number), `children`, `className`." },
    { name: "ResizableHandle", type: "ReactNode", optional: true, defaultValue: "-", description: "Drag handle. Props: `visible` (true), `className`." },
    { name: "children", type: "ReactNode", optional: true, defaultValue: "-", description: "Panels and handles." },
    { name: "className", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  reactComponents.Resizable.events = [];
  reactComponents.Resizable.slots = [];
}
if (reactComponents.Carousel) {
  reactComponents.Carousel.props = [
    { name: "Carousel", type: "ReactNode", optional: true, defaultValue: "-", description: "Root carousel. Props: `value`, `onValueChange`, `perView`, `spacing`, `children`, `className`." },
    { name: "CarouselItem", type: "ReactNode", optional: true, defaultValue: "-", description: "Slide wrapper. Props: `children`, `className`." },
    { name: "value", type: "number", optional: true, defaultValue: "-", description: "Carousel: controlled active index." },
    { name: "onValueChange", type: "(detail: { index: number }) => void", optional: true, defaultValue: "-", description: "Carousel: fires when the active slide changes." },
    { name: "perView", type: "number", optional: true, defaultValue: "1", description: "Carousel: slides visible at once." },
    { name: "spacing", type: "string", optional: true, defaultValue: "-", description: "Carousel: gap between slides (CSS length)." },
    { name: "children", type: "ReactNode", optional: true, defaultValue: "-", description: "Slides." },
    { name: "className", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  reactComponents.Carousel.events = [];
  reactComponents.Carousel.slots = [];
}
if (reactComponents.Chart) {
  reactComponents.Chart.props = [
    { name: "config", type: "ChartConfig", optional: false, defaultValue: "-", description: "Chart configuration." },
    { name: "canvasStyle", type: "CSSProperties", optional: true, defaultValue: "-", description: "Inline styles applied to the chart canvas (for example minHeight)." },
    { name: "className", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  reactComponents.Chart.events = [];
  reactComponents.Chart.slots = [];
}
if (reactComponents.DatePicker) {
  reactComponents.DatePicker.props = [
    { name: "value", type: "string | Date | { start?: string | Date | null; end?: string | Date | null } | null", optional: true, defaultValue: "-", description: "Selected value." },
    { name: "onValueChange", type: "(detail: { start: string | null; end: string | null; value: string }) => void", optional: true, defaultValue: "-", description: "Fires when the value changes." },
    { name: "format", type: "string", optional: true, defaultValue: '"PPP"', description: "Display format." },
    { name: "min", type: "string | Date | null", optional: true, defaultValue: "-", description: "Minimum selectable date." },
    { name: "max", type: "string | Date | null", optional: true, defaultValue: "-", description: "Maximum selectable date." },
    { name: "presets", type: "boolean", optional: true, defaultValue: "true", description: "Shows preset ranges." },
    { name: "label", type: "string", optional: true, defaultValue: "-", description: "Accessible label." },
    { name: "className", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  reactComponents.DatePicker.events = [];
  reactComponents.DatePicker.slots = [];
}
if (reactComponents.Command) {
  reactComponents.Command.props = [
    { name: "items", type: "Array<{ value: string; label: ReactNode; disabled?: boolean }>", optional: true, defaultValue: "-", description: "Flat list items." },
    { name: "groups", type: "Array<{ label?: ReactNode; items: CommandItemData[] }>", optional: true, defaultValue: "-", description: "Grouped list items." },
    { name: "placeholder", type: "string", optional: true, defaultValue: "-", description: "Search input placeholder." },
    { name: "emptyText", type: "string", optional: true, defaultValue: '"No results found."', description: "Text shown when no items match." },
    { name: "onAction", type: "(detail: { value: string }) => void", optional: true, defaultValue: "-", description: "Fires when an item is selected." },
    { name: "footer", type: "ReactNode", optional: true, defaultValue: "-", description: "Footer content." },
    { name: "children", type: "ReactNode", optional: true, defaultValue: "-", description: "Custom list content (takes precedence over items/groups)." },
    { name: "className", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  reactComponents.Command.events = [];
  reactComponents.Command.slots = [];
}
if (reactComponents.ContextMenu) {
  reactComponents.ContextMenu.props = [
    { name: "ContextMenu", type: "ReactNode", optional: true, defaultValue: "-", description: "Root menu. Props: `trigger`, `onAction`, `children`, `className`." },
    { name: "ContextMenuItem", type: "ReactNode", optional: true, defaultValue: "-", description: "Menu item. Props: `value`, `destructive`, `children`." },
    { name: "ContextMenuCheckboxItem", type: "ReactNode", optional: true, defaultValue: "-", description: "Checkbox item. Props: `value`, `defaultChecked`, `children`." },
    { name: "ContextMenuRadioGroup", type: "ReactNode", optional: true, defaultValue: "-", description: "Radio group wrapper. Props: `children`." },
    { name: "ContextMenuRadioItem", type: "ReactNode", optional: true, defaultValue: "-", description: "Radio item. Props: `value`, `defaultChecked`, `children`." },
    { name: "ContextMenuSub", type: "ReactNode", optional: true, defaultValue: "-", description: "Submenu wrapper. Props: `children`." },
    { name: "ContextMenuSubTrigger", type: "ReactNode", optional: true, defaultValue: "-", description: "Submenu trigger. Props: `children`." },
    { name: "ContextMenuSubContent", type: "ReactNode", optional: true, defaultValue: "-", description: "Submenu content. Props: `children`." },
    { name: "ContextMenuLabel", type: "ReactNode", optional: true, defaultValue: "-", description: "Section label. Props: `children`." },
    { name: "ContextMenuSeparator", type: "ReactNode", optional: true, defaultValue: "-", description: "Visual separator." },
    { name: "ContextMenuShortcut", type: "ReactNode", optional: true, defaultValue: "-", description: "Keyboard shortcut hint. Props: `children`." },
    { name: "trigger", type: "ReactNode", optional: false, defaultValue: "-", description: "ContextMenu: right-click area." },
    { name: "onAction", type: "(detail: { value: string; checked?: boolean }) => void", optional: true, defaultValue: "-", description: "ContextMenu: fires when an item is selected." },
    { name: "children", type: "ReactNode", optional: true, defaultValue: "-", description: "Menu content." },
    { name: "className", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  reactComponents.ContextMenu.events = [];
  reactComponents.ContextMenu.slots = [];
}
if (reactComponents.DropdownMenu) {
  reactComponents.DropdownMenu.props = [
    { name: "DropdownMenu", type: "ReactNode", optional: true, defaultValue: "-", description: "Root menu. Props: `trigger`, `align` (\"start\" | \"center\" | \"end\"), `onAction`, `children`, `className`." },
    { name: "DropdownMenuItem", type: "ReactNode", optional: true, defaultValue: "-", description: "Menu item. Props: `value`, `destructive`, `children`." },
    { name: "DropdownMenuCheckboxItem", type: "ReactNode", optional: true, defaultValue: "-", description: "Checkbox item. Props: `value`, `defaultChecked`, `children`." },
    { name: "DropdownMenuRadioGroup", type: "ReactNode", optional: true, defaultValue: "-", description: "Radio group wrapper. Props: `children`." },
    { name: "DropdownMenuRadioItem", type: "ReactNode", optional: true, defaultValue: "-", description: "Radio item. Props: `value`, `defaultChecked`, `children`." },
    { name: "DropdownMenuSub", type: "ReactNode", optional: true, defaultValue: "-", description: "Submenu wrapper. Props: `children`." },
    { name: "DropdownMenuSubTrigger", type: "ReactNode", optional: true, defaultValue: "-", description: "Submenu trigger. Props: `children`." },
    { name: "DropdownMenuSubContent", type: "ReactNode", optional: true, defaultValue: "-", description: "Submenu content. Props: `children`." },
    { name: "DropdownMenuLabel", type: "ReactNode", optional: true, defaultValue: "-", description: "Section label. Props: `children`." },
    { name: "DropdownMenuSeparator", type: "ReactNode", optional: true, defaultValue: "-", description: "Visual separator." },
    { name: "DropdownMenuShortcut", type: "ReactNode", optional: true, defaultValue: "-", description: "Keyboard shortcut hint. Props: `children`." },
    { name: "trigger", type: "ReactNode", optional: false, defaultValue: "-", description: "DropdownMenu: trigger element." },
    { name: "onAction", type: "(detail: { value: string; checked?: boolean }) => void", optional: true, defaultValue: "-", description: "DropdownMenu: fires when an item is selected." },
    { name: "align", type: '"start" | "center" | "end"', optional: true, defaultValue: '"start"', description: "DropdownMenu: content alignment." },
    { name: "children", type: "ReactNode", optional: true, defaultValue: "-", description: "Menu content." },
    { name: "className", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  reactComponents.DropdownMenu.events = [];
  reactComponents.DropdownMenu.slots = [];
}
if (reactComponents.HoverCard) {
  reactComponents.HoverCard.props = [
    { name: "trigger", type: "ReactNode", optional: false, defaultValue: "-", description: "Trigger element." },
    { name: "content", type: "ReactNode", optional: false, defaultValue: "-", description: "Hover card content." },
    { name: "open", type: "boolean", optional: true, defaultValue: "-", description: "Controlled visibility." },
    { name: "onOpenChange", type: "(detail: { open: boolean }) => void", optional: true, defaultValue: "-", description: "Fires when visibility changes." },
    { name: "side", type: '"top" | "bottom" | "left" | "right"', optional: true, defaultValue: '"bottom"', description: "Preferred side." },
    { name: "align", type: '"start" | "center" | "end"', optional: true, defaultValue: '"center"', description: "Alignment on the side axis." },
    { name: "className", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  reactComponents.HoverCard.events = [];
  reactComponents.HoverCard.slots = [];
}
if (reactComponents.Tooltip) {
  reactComponents.Tooltip.props = [
    { name: "trigger", type: "ReactNode", optional: false, defaultValue: "-", description: "Trigger element." },
    { name: "content", type: "ReactNode", optional: false, defaultValue: "-", description: "Tooltip content." },
    { name: "open", type: "boolean", optional: true, defaultValue: "-", description: "Controlled visibility." },
    { name: "onOpenChange", type: "(detail: { open: boolean }) => void", optional: true, defaultValue: "-", description: "Fires when visibility changes." },
    { name: "side", type: '"top" | "bottom" | "left" | "right"', optional: true, defaultValue: '"top"', description: "Preferred side." },
    { name: "align", type: '"start" | "center" | "end"', optional: true, defaultValue: '"center"', description: "Alignment on the side axis." },
    { name: "className", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  reactComponents.Tooltip.events = [];
  reactComponents.Tooltip.slots = [];
}
if (reactComponents.Popover) {
  reactComponents.Popover.props = [
    { name: "trigger", type: "ReactNode", optional: false, defaultValue: "-", description: "Trigger element." },
    { name: "content", type: "ReactNode", optional: false, defaultValue: "-", description: "Popover content." },
    { name: "open", type: "boolean", optional: true, defaultValue: "-", description: "Controlled visibility." },
    { name: "onOpenChange", type: "(detail: { open: boolean }) => void", optional: true, defaultValue: "-", description: "Fires when visibility changes." },
    { name: "side", type: '"top" | "bottom" | "left" | "right"', optional: true, defaultValue: '"bottom"', description: "Preferred side." },
    { name: "align", type: '"start" | "center" | "end"', optional: true, defaultValue: '"center"', description: "Alignment on the side axis." },
    { name: "className", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  reactComponents.Popover.events = [];
  reactComponents.Popover.slots = [];
}
if (reactComponents.NavigationMenu) {
  reactComponents.NavigationMenu.props = [
    { name: "NavigationMenu", type: "ReactNode", optional: true, defaultValue: "-", description: "Root nav. Props: `indicator`, `onOpenChange`, `children`, `className`." },
    { name: "NavigationMenuItem", type: "ReactNode", optional: true, defaultValue: "-", description: "Item wrapper. Props: `children`, `className`." },
    { name: "NavigationMenuTrigger", type: "ReactNode", optional: true, defaultValue: "-", description: "Trigger button for a panel. Props: `children`, `className`." },
    { name: "NavigationMenuContent", type: "ReactNode", optional: true, defaultValue: "-", description: "Dropdown panel content. Props: `children`, `className`." },
    { name: "NavigationMenuLink", type: "ReactNode", optional: true, defaultValue: "-", description: "Link inside menu/content. Props: `href`, `current`, `children`, `className`." },
    { name: "indicator", type: "boolean", optional: true, defaultValue: "false", description: "NavigationMenu: renders the active indicator." },
    { name: "onOpenChange", type: "(detail: NavigationMenuChangeDetail) => void", optional: true, defaultValue: "-", description: "NavigationMenu: fires when open state changes." },
    { name: "children", type: "ReactNode", optional: true, defaultValue: "-", description: "Content." },
    { name: "className", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  reactComponents.NavigationMenu.events = [];
  reactComponents.NavigationMenu.slots = [];
}

for (const [name, c] of Object.entries(reactComponents)) {
  c.props = (c.props || []).filter((p) => !["controller"].includes(p.name));
  if (name === "Calendar") {
    c.events = [];
    c.props = (c.props || []).filter((p) => !["onNavigate","onHover","onFocusMove"].includes(p.name));
    if (!c.props.some((p) => p.name === "onChange")) c.props.push({ name: "onChange", type: "(detail: { value: Date | null }) => void", optional: true, defaultValue: "-", description: "Fires when the selected date changes." });
  }
  if (name === "DataTable") { c.events = []; }
  if (["Combobox","Select","Slider","ToggleGroup","Progress"].includes(name)) {
    const props = c.props || [];
    const pnames = new Set(props.map((p) => p.name));
    for (const ev of (c.events || [])) {
      if (!pnames.has(ev.name)) {
        const row = { name: ev.name, type: ev.type || "-", optional: true, defaultValue: "-", description: ev.description || "Event handler." };
        const classIdx = props.findIndex((p) => p.name === "className" || p.name === "class");
        if (classIdx >= 0) props.splice(classIdx, 0, row); else props.push(row);
        pnames.add(ev.name);
      }
    }
    c.props = props;
    c.events = [];
  }
  const pnames = new Set((c.props || []).map((p) => p.name));
  c.slots = (c.slots || []).filter((s) => !pnames.has(s.name));
  const propsArr = c.props || [];
  const classIdx = propsArr.findIndex((p) => p.name === "className" || p.name === "class");
  if (classIdx !== -1 && classIdx !== propsArr.length - 1) {
    const [cls] = propsArr.splice(classIdx, 1);
    propsArr.push(cls);
  }
  c.props = propsArr;
}

writeFileSync(
  resolve(ROOT, "apps/docs/src/api-react.json"),
  JSON.stringify({ version: pkgVersion(), components: reactComponents }, null, 2),
);

const svelteComponents = {};
for (const name of documented) {
  const svelteFile =
    name === "Resizable"
      ? resolve(ROOT, "ports/svelte/src/resizable-group.svelte")
      : resolve(ROOT, "ports/svelte/src", `${kebab(name)}.svelte`);
  if (!existsSync(svelteFile)) {
    svelteComponents[name] = {
      props: [],
      events: [],
      slots: [],
      controller: false,
      cssOnly: name !== "Toast",
    };
    continue;
  }
  const text = readFileSync(svelteFile, "utf8");
  const scriptSfs = [...text.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map((match) =>
    ts.createSourceFile(svelteFile, match[1], ts.ScriptTarget.Latest, true),
  );
  const defaults = new Map();
  for (const match of text.matchAll(/let\s*\{([^}]*)\}[^=]*=\s*\$props\(\)/g)) {
    for (const part of match[1].split(",")) {
      const m = part.match(/^\s*([A-Za-z_][\w]*)(?:\s*:\s*([A-Za-z_][\w]*))?\s*=\s*(.+)$/);
      if (m) defaults.set(m[2] ?? m[1], m[3].trim());
    }
  }
  const typeSources = [...scriptSfs, ...coreTsFilesFor(name)];
  const props = [];
  for (const sf of scriptSfs) {
    props.push(...extractPropsFromSourceFile(sf, name, defaults, typeSources));
  }
  svelteComponents[name] = {
    ...classifyFrameworkProps(props),
    controller: /\$bindable/.test(text) && /\bcontroller\b/.test(text),
  };
}
if (svelteComponents.Combobox) {
  svelteComponents.Combobox.props = (svelteComponents.Combobox.props || []).filter((p) => !["inputProps"].includes(p.name));
}
if (svelteComponents.Avatar) {
  for (const p of (svelteComponents.Avatar.props || [])) {
    if (p.name === "src") { p.name = "imageSrc"; p.description = "Image URL. When omitted, children are used as fallback."; }
    if (p.name === "alt") { p.name = "imageAlt"; p.description = "Alt text for the image."; p.defaultValue = '""'; }
  }
}
if (svelteComponents.AvatarGroup) {
  svelteComponents.AvatarGroup.props = (svelteComponents.AvatarGroup.props || []).filter((p) => p.name !== "size");
}
if (svelteComponents.Progress) {
  svelteComponents.Progress.props = (svelteComponents.Progress.props || []).filter((p) => !["label", "onValueChange"].includes(p.name));
  for (const s of svelteComponents.Progress.slots || []) {
    if (s.name === "label") { s.required = false; s.defaultValue = "-"; s.description = s.description || "Optional label shown above the bar."; }
  }
  for (const e of svelteComponents.Progress.events || []) {
    if (e.name === "onValueChange") { e.defaultValue = "-"; e.description = e.description || "Called when the value changes through the controller."; }
  }
}

const toastOptions = [
  { name: "type", type: '"default" | "success" | "info" | "warning" | "error" | "loading"', optional: true, values: ["default","success","info","warning","error","loading"], defaultValue: '"default"', description: "Visual and semantic type of the toast." },
  { name: "title", type: "string", optional: true, defaultValue: "-", description: "Main toast text." },
  { name: "description", type: "string", optional: true, defaultValue: "-", description: "Secondary text shown below the title." },
  { name: "duration", type: "number | null", optional: true, defaultValue: "5000", description: "Auto-dismiss time in ms. Use null to keep it visible until dismissed." },
  { name: "actionProps", type: "{ children?: string; onClick?: () => void }", optional: true, defaultValue: "-", description: "Optional action button shown in the toast." },
];
if (reactComponents.Toast) reactComponents.Toast.props = toastOptions;
if (svelteComponents.Toast) svelteComponents.Toast.props = toastOptions;
if (svelteComponents.Accordion) {
  svelteComponents.Accordion.props = [
    { name: "items", type: "readonly AccordionItem[]", optional: false, defaultValue: "-", description: "Items to render. Each item: { value?, trigger, content, open?, disabled? }." },
    { name: "multiple", type: "boolean", optional: true, defaultValue: "false", description: "Allows multiple items open at once." },
    { name: "openValue", type: "readonly string[] | string | null", optional: true, defaultValue: "-", description: "Controlled open value(s)." },
    { name: "defaultOpenValue", type: "readonly string[] | string | null", optional: true, defaultValue: "-", description: "Initial open value(s) when uncontrolled." },
    { name: "onChange", type: "(detail: AccordionChangeDetail) => void", optional: true, defaultValue: "-", description: "Fires when an item opens or closes." },
    { name: "controller", type: "ElementController<AccordionController, HTMLElement>", optional: true, defaultValue: "-", description: "Bindable engine controller." },
    { name: "class", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  svelteComponents.Accordion.events = [];
}
if (reactComponents.Tabs) {
  reactComponents.Tabs.props = [
    { name: "items", type: "readonly TabsItem[]", optional: false, defaultValue: "-", description: "Tabs to render. Each item: { value, label, content?, count?, disabled? }." },
    { name: "value", type: "string", optional: true, defaultValue: "-", description: "Controlled active tab value." },
    { name: "defaultValue", type: "string", optional: true, defaultValue: "-", description: "Initial active tab when uncontrolled." },
    { name: "listLabel", type: "string", optional: true, defaultValue: "-", description: "Accessible label for the tab list." },
    { name: "onValueChange", type: "(detail: TabsChangeDetail) => void", optional: true, defaultValue: "-", description: "Fires when the active tab changes." },
    { name: "className", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  reactComponents.Tabs.events = [];
}
if (svelteComponents.Tabs) {
  svelteComponents.Tabs.props = [
    { name: "items", type: "readonly TabsItem[]", optional: false, defaultValue: "-", description: "Tabs to render. Each item: { value, label, content?, count?, disabled? }." },
    { name: "value", type: "string", optional: true, defaultValue: "-", description: "Controlled active tab value." },
    { name: "defaultValue", type: "string", optional: true, defaultValue: "-", description: "Initial active tab when uncontrolled." },
    { name: "listLabel", type: "string", optional: true, defaultValue: "-", description: "Accessible label for the tab list." },
    { name: "onValueChange", type: "(detail: TabsChangeDetail) => void", optional: true, defaultValue: "-", description: "Fires when the active tab changes." },
    { name: "controller", type: "ElementController<TabsController, HTMLElement>", optional: true, defaultValue: "-", description: "Bindable engine controller." },
    { name: "class", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  svelteComponents.Tabs.events = [];
}
if (reactComponents.Breadcrumb) {
  reactComponents.Breadcrumb.props = [
    { name: "items", type: "readonly BreadcrumbEntry[]", optional: false, defaultValue: "-", description: "Trail items. Page: { type?: \"page\", label, href?, current?, icon? }. Ellipsis: { type: \"ellipsis\" }." },
    { name: "aria-label", type: "string", optional: true, defaultValue: '"Breadcrumb"', description: "Accessible label for the nav." },
    { name: "className", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  reactComponents.Breadcrumb.events = [];
}
if (svelteComponents.Breadcrumb) {
  svelteComponents.Breadcrumb.props = [
    { name: "items", type: "readonly BreadcrumbEntry[]", optional: false, defaultValue: "-", description: "Trail items. Page: { type?: \"page\", label, href?, current?, icon? }. Ellipsis: { type: \"ellipsis\" }." },
    { name: "aria-label", type: "string", optional: true, defaultValue: '"Breadcrumb"', description: "Accessible label for the nav." },
    { name: "class", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  svelteComponents.Breadcrumb.events = [];
}
if (reactComponents.Pagination) {
  reactComponents.Pagination.props = [
    { name: "Pagination", type: "ReactNode", optional: true, defaultValue: "-", description: "Root nav. Props: `aria-label` (Pagination), `children`, `className`." },
    { name: "PaginationContent", type: "ReactNode", optional: true, defaultValue: "-", description: "List container (`ol`). Props: `children`, `className`." },
    { name: "PaginationItem", type: "ReactNode", optional: true, defaultValue: "-", description: "List item (`li`). Props: `children`, `className`." },
    { name: "PaginationLink", type: "ReactNode", optional: true, defaultValue: "-", description: "Page link/button. Props: `href`, `current`, `disabled`, `children`, `className`." },
    { name: "PaginationPrevious", type: "ReactNode", optional: true, defaultValue: "-", description: "Previous button. Props: `aria-label` (Previous), `children`, `className`." },
    { name: "PaginationNext", type: "ReactNode", optional: true, defaultValue: "-", description: "Next button. Props: `aria-label` (Next), `children`, `className`." },
    { name: "PaginationEllipsis", type: "ReactNode", optional: true, defaultValue: "-", description: "Ellipsis item. Props: `children` (…), `className`." },
    { name: "children", type: "ReactNode", optional: true, defaultValue: "-", description: "Content." },
    { name: "className", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  reactComponents.Pagination.slots = [];
}
if (svelteComponents.Pagination) {
  svelteComponents.Pagination.props = [
    { name: "Pagination", type: "Snippet", optional: true, defaultValue: "-", description: "Root nav. Props: `aria-label` (Pagination), `children`, `class`." },
    { name: "PaginationContent", type: "Snippet", optional: true, defaultValue: "-", description: "List container (`ol`). Props: `children`, `class`." },
    { name: "PaginationItem", type: "Snippet", optional: true, defaultValue: "-", description: "List item (`li`). Props: `children`, `class`." },
    { name: "PaginationLink", type: "Snippet", optional: true, defaultValue: "-", description: "Page link/button. Props: `href`, `current`, `disabled`, `children`, `class`." },
    { name: "PaginationPrevious", type: "Snippet", optional: true, defaultValue: "-", description: "Previous button. Props: `aria-label` (Previous), `children`, `class`." },
    { name: "PaginationNext", type: "Snippet", optional: true, defaultValue: "-", description: "Next button. Props: `aria-label` (Next), `children`, `class`." },
    { name: "PaginationEllipsis", type: "Snippet", optional: true, defaultValue: "-", description: "Ellipsis item. Props: `children` (…), `class`." },
    { name: "children", type: "Snippet", optional: true, defaultValue: "-", description: "Content." },
    { name: "class", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  svelteComponents.Pagination.slots = [];
}
if (reactComponents.Sidebar) {
  reactComponents.Sidebar.props = [
    { name: "Sidebar", type: "ReactNode", optional: true, defaultValue: "-", description: "Root aside. Props: `children`, `className`." },
    { name: "SidebarGroup", type: "ReactNode", optional: true, defaultValue: "-", description: "Collapsible group. Props: `label`, `defaultExpanded` (false), `children`." },
    { name: "SidebarLink", type: "ReactNode", optional: true, defaultValue: "-", description: "Navigation link. Props: `href`, `current`, `children`." },
    { name: "children", type: "ReactNode", optional: true, defaultValue: "-", description: "Content." },
    { name: "className", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  reactComponents.Sidebar.slots = [];
}
if (svelteComponents.Sidebar) {
  svelteComponents.Sidebar.props = [
    { name: "Sidebar", type: "Snippet", optional: true, defaultValue: "-", description: "Root aside. Props: `children`, `class`." },
    { name: "SidebarGroup", type: "Snippet", optional: true, defaultValue: "-", description: "Collapsible group. Props: `label`, `defaultExpanded` (false), `children`." },
    { name: "SidebarLink", type: "Snippet", optional: true, defaultValue: "-", description: "Navigation link. Props: `href`, `current`, `children`." },
    { name: "children", type: "Snippet", optional: true, defaultValue: "-", description: "Content." },
    { name: "class", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  svelteComponents.Sidebar.slots = [];
}
if (svelteComponents.Sheet) {
  svelteComponents.Sheet.props = [
    { name: "title", type: "Snippet | string", optional: true, defaultValue: "-", description: "Sheet title." },
    { name: "description", type: "Snippet | string", optional: true, defaultValue: "-", description: "Supporting text below the title." },
    { name: "open", type: "boolean", optional: true, defaultValue: "-", description: "Controlled visibility." },
    { name: "onOpenChange", type: "(detail: { open: boolean }) => void", optional: true, defaultValue: "-", description: "Fires when visibility changes." },
    { name: "side", type: '"right" | "left" | "top" | "bottom"', optional: true, defaultValue: '"right"', description: "Edge the sheet slides from." },
    { name: "floating", type: "boolean", optional: true, defaultValue: "false", description: "Uses floating sheet styling." },
    { name: "modal", type: "boolean", optional: true, defaultValue: "true", description: "When false, no overlay or scroll lock." },
    { name: "footer", type: "Snippet", optional: true, defaultValue: "-", description: "Footer actions." },
    { name: "children", type: "Snippet", optional: true, defaultValue: "-", description: "Sheet body content." },
    { name: "class", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  svelteComponents.Sheet.events = [];
  svelteComponents.Sheet.slots = [];
}
if (svelteComponents.Dialog) {
  svelteComponents.Dialog.props = [
    { name: "title", type: "Snippet | string", optional: false, defaultValue: "-", description: "Dialog title." },
    { name: "description", type: "Snippet | string", optional: true, defaultValue: "-", description: "Supporting text below the title." },
    { name: "icon", type: "Snippet", optional: true, defaultValue: "-", description: "Icon shown in the header." },
    { name: "footer", type: "Snippet", optional: true, defaultValue: "-", description: "Footer actions." },
    { name: "open", type: "boolean", optional: true, defaultValue: "-", description: "Controlled visibility." },
    { name: "onOpenChange", type: "(detail: { open: boolean }) => void", optional: true, defaultValue: "-", description: "Fires when visibility changes." },
    { name: "centered", type: "boolean", optional: true, defaultValue: "false", description: "Centers header and content." },
    { name: "destructive", type: "boolean", optional: true, defaultValue: "false", description: "Applies destructive styling." },
    { name: "children", type: "Snippet", optional: true, defaultValue: "-", description: "Dialog body content." },
    { name: "class", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  svelteComponents.Dialog.events = [];
  svelteComponents.Dialog.slots = [];
}
if (svelteComponents.Modal) {
  svelteComponents.Modal.props = [
    { name: "open", type: "boolean", optional: true, defaultValue: "-", description: "Controlled visibility." },
    { name: "onOpenChange", type: "(detail: { open: boolean }) => void", optional: true, defaultValue: "-", description: "Fires when visibility changes." },
    { name: "label", type: "string", optional: true, defaultValue: "-", description: "Accessible name when no visible title is rendered inside." },
    { name: "children", type: "Snippet", optional: true, defaultValue: "-", description: "Modal content." },
    { name: "class", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  svelteComponents.Modal.events = [];
  svelteComponents.Modal.slots = [];
}
if (reactComponents.Toc) {
  reactComponents.Toc.props = [
    { name: "items", type: "Array<{ id: string; label: string; level?: number }>", optional: false, defaultValue: "-", description: "Table of contents items." },
    { name: "title", type: "string", optional: true, defaultValue: '"On this page"', description: "Title text." },
    { name: "className", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  reactComponents.Toc.events = [];
  reactComponents.Toc.slots = [];
}
if (reactComponents.Mermaid) {
  reactComponents.Mermaid.props = [
    { name: "source", type: "string", optional: false, defaultValue: "-", description: "Mermaid diagram source." },
    { name: "className", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  reactComponents.Mermaid.events = [];
  reactComponents.Mermaid.slots = [];
}
if (reactComponents.AmbientBackground) {
  reactComponents.AmbientBackground.props = [
    { name: "accent", type: "string | null", optional: true, defaultValue: "-", description: "Accent color used by the background layers." },
    { name: "children", type: "ReactNode", optional: true, defaultValue: "-", description: "Content rendered above the background." },
    { name: "className", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  reactComponents.AmbientBackground.events = [];
  reactComponents.AmbientBackground.slots = [];
}
if (reactComponents.Resizable) {
  reactComponents.Resizable.props = [
    { name: "ResizableGroup", type: "ReactNode", optional: true, defaultValue: "-", description: "Group container. Props: `vertical`, `children`, `className`." },
    { name: "ResizablePanel", type: "ReactNode", optional: true, defaultValue: "-", description: "Panel. Props: `defaultSize` (number), `children`, `className`." },
    { name: "ResizableHandle", type: "ReactNode", optional: true, defaultValue: "-", description: "Drag handle. Props: `visible` (true), `className`." },
    { name: "children", type: "ReactNode", optional: true, defaultValue: "-", description: "Panels and handles." },
    { name: "className", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  reactComponents.Resizable.events = [];
  reactComponents.Resizable.slots = [];
}
if (reactComponents.Carousel) {
  reactComponents.Carousel.props = [
    { name: "Carousel", type: "ReactNode", optional: true, defaultValue: "-", description: "Root carousel. Props: `value`, `onValueChange`, `perView`, `spacing`, `children`, `className`." },
    { name: "CarouselItem", type: "ReactNode", optional: true, defaultValue: "-", description: "Slide wrapper. Props: `children`, `className`." },
    { name: "value", type: "number", optional: true, defaultValue: "-", description: "Carousel: controlled active index." },
    { name: "onValueChange", type: "(detail: { index: number }) => void", optional: true, defaultValue: "-", description: "Carousel: fires when the active slide changes." },
    { name: "perView", type: "number", optional: true, defaultValue: "1", description: "Carousel: slides visible at once." },
    { name: "spacing", type: "string", optional: true, defaultValue: "-", description: "Carousel: gap between slides (CSS length)." },
    { name: "children", type: "ReactNode", optional: true, defaultValue: "-", description: "Slides." },
    { name: "className", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  reactComponents.Carousel.events = [];
  reactComponents.Carousel.slots = [];
}
if (reactComponents.Chart) {
  reactComponents.Chart.props = [
    { name: "config", type: "ChartConfig", optional: false, defaultValue: "-", description: "Chart configuration." },
    { name: "canvasStyle", type: "CSSProperties", optional: true, defaultValue: "-", description: "Inline styles applied to the chart canvas (for example minHeight)." },
    { name: "className", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  reactComponents.Chart.events = [];
  reactComponents.Chart.slots = [];
}
if (reactComponents.DatePicker) {
  reactComponents.DatePicker.props = [
    { name: "value", type: "string | Date | { start?: string | Date | null; end?: string | Date | null } | null", optional: true, defaultValue: "-", description: "Selected value." },
    { name: "onValueChange", type: "(detail: { start: string | null; end: string | null; value: string }) => void", optional: true, defaultValue: "-", description: "Fires when the value changes." },
    { name: "format", type: "string", optional: true, defaultValue: '"PPP"', description: "Display format." },
    { name: "min", type: "string | Date | null", optional: true, defaultValue: "-", description: "Minimum selectable date." },
    { name: "max", type: "string | Date | null", optional: true, defaultValue: "-", description: "Maximum selectable date." },
    { name: "presets", type: "boolean", optional: true, defaultValue: "true", description: "Shows preset ranges." },
    { name: "label", type: "string", optional: true, defaultValue: "-", description: "Accessible label." },
    { name: "className", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  reactComponents.DatePicker.events = [];
  reactComponents.DatePicker.slots = [];
}
if (reactComponents.Command) {
  reactComponents.Command.props = [
    { name: "items", type: "Array<{ value: string; label: ReactNode; disabled?: boolean }>", optional: true, defaultValue: "-", description: "Flat list items." },
    { name: "groups", type: "Array<{ label?: ReactNode; items: CommandItemData[] }>", optional: true, defaultValue: "-", description: "Grouped list items." },
    { name: "placeholder", type: "string", optional: true, defaultValue: "-", description: "Search input placeholder." },
    { name: "emptyText", type: "string", optional: true, defaultValue: '"No results found."', description: "Text shown when no items match." },
    { name: "onAction", type: "(detail: { value: string }) => void", optional: true, defaultValue: "-", description: "Fires when an item is selected." },
    { name: "footer", type: "ReactNode", optional: true, defaultValue: "-", description: "Footer content." },
    { name: "children", type: "ReactNode", optional: true, defaultValue: "-", description: "Custom list content (takes precedence over items/groups)." },
    { name: "className", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  reactComponents.Command.events = [];
  reactComponents.Command.slots = [];
}
if (reactComponents.ContextMenu) {
  reactComponents.ContextMenu.props = [
    { name: "ContextMenu", type: "ReactNode", optional: true, defaultValue: "-", description: "Root menu. Props: `trigger`, `onAction`, `children`, `className`." },
    { name: "ContextMenuItem", type: "ReactNode", optional: true, defaultValue: "-", description: "Menu item. Props: `value`, `destructive`, `children`." },
    { name: "ContextMenuCheckboxItem", type: "ReactNode", optional: true, defaultValue: "-", description: "Checkbox item. Props: `value`, `defaultChecked`, `children`." },
    { name: "ContextMenuRadioGroup", type: "ReactNode", optional: true, defaultValue: "-", description: "Radio group wrapper. Props: `children`." },
    { name: "ContextMenuRadioItem", type: "ReactNode", optional: true, defaultValue: "-", description: "Radio item. Props: `value`, `defaultChecked`, `children`." },
    { name: "ContextMenuSub", type: "ReactNode", optional: true, defaultValue: "-", description: "Submenu wrapper. Props: `children`." },
    { name: "ContextMenuSubTrigger", type: "ReactNode", optional: true, defaultValue: "-", description: "Submenu trigger. Props: `children`." },
    { name: "ContextMenuSubContent", type: "ReactNode", optional: true, defaultValue: "-", description: "Submenu content. Props: `children`." },
    { name: "ContextMenuLabel", type: "ReactNode", optional: true, defaultValue: "-", description: "Section label. Props: `children`." },
    { name: "ContextMenuSeparator", type: "ReactNode", optional: true, defaultValue: "-", description: "Visual separator." },
    { name: "ContextMenuShortcut", type: "ReactNode", optional: true, defaultValue: "-", description: "Keyboard shortcut hint. Props: `children`." },
    { name: "trigger", type: "ReactNode", optional: false, defaultValue: "-", description: "ContextMenu: right-click area." },
    { name: "onAction", type: "(detail: { value: string; checked?: boolean }) => void", optional: true, defaultValue: "-", description: "ContextMenu: fires when an item is selected." },
    { name: "children", type: "ReactNode", optional: true, defaultValue: "-", description: "Menu content." },
    { name: "className", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  reactComponents.ContextMenu.events = [];
  reactComponents.ContextMenu.slots = [];
}
if (reactComponents.DropdownMenu) {
  reactComponents.DropdownMenu.props = [
    { name: "DropdownMenu", type: "ReactNode", optional: true, defaultValue: "-", description: "Root menu. Props: `trigger`, `align` (\"start\" | \"center\" | \"end\"), `onAction`, `children`, `className`." },
    { name: "DropdownMenuItem", type: "ReactNode", optional: true, defaultValue: "-", description: "Menu item. Props: `value`, `destructive`, `children`." },
    { name: "DropdownMenuCheckboxItem", type: "ReactNode", optional: true, defaultValue: "-", description: "Checkbox item. Props: `value`, `defaultChecked`, `children`." },
    { name: "DropdownMenuRadioGroup", type: "ReactNode", optional: true, defaultValue: "-", description: "Radio group wrapper. Props: `children`." },
    { name: "DropdownMenuRadioItem", type: "ReactNode", optional: true, defaultValue: "-", description: "Radio item. Props: `value`, `defaultChecked`, `children`." },
    { name: "DropdownMenuSub", type: "ReactNode", optional: true, defaultValue: "-", description: "Submenu wrapper. Props: `children`." },
    { name: "DropdownMenuSubTrigger", type: "ReactNode", optional: true, defaultValue: "-", description: "Submenu trigger. Props: `children`." },
    { name: "DropdownMenuSubContent", type: "ReactNode", optional: true, defaultValue: "-", description: "Submenu content. Props: `children`." },
    { name: "DropdownMenuLabel", type: "ReactNode", optional: true, defaultValue: "-", description: "Section label. Props: `children`." },
    { name: "DropdownMenuSeparator", type: "ReactNode", optional: true, defaultValue: "-", description: "Visual separator." },
    { name: "DropdownMenuShortcut", type: "ReactNode", optional: true, defaultValue: "-", description: "Keyboard shortcut hint. Props: `children`." },
    { name: "trigger", type: "ReactNode", optional: false, defaultValue: "-", description: "DropdownMenu: trigger element." },
    { name: "onAction", type: "(detail: { value: string; checked?: boolean }) => void", optional: true, defaultValue: "-", description: "DropdownMenu: fires when an item is selected." },
    { name: "align", type: '"start" | "center" | "end"', optional: true, defaultValue: '"start"', description: "DropdownMenu: content alignment." },
    { name: "children", type: "ReactNode", optional: true, defaultValue: "-", description: "Menu content." },
    { name: "className", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  reactComponents.DropdownMenu.events = [];
  reactComponents.DropdownMenu.slots = [];
}
if (reactComponents.HoverCard) {
  reactComponents.HoverCard.props = [
    { name: "trigger", type: "ReactNode", optional: false, defaultValue: "-", description: "Trigger element." },
    { name: "content", type: "ReactNode", optional: false, defaultValue: "-", description: "Hover card content." },
    { name: "open", type: "boolean", optional: true, defaultValue: "-", description: "Controlled visibility." },
    { name: "onOpenChange", type: "(detail: { open: boolean }) => void", optional: true, defaultValue: "-", description: "Fires when visibility changes." },
    { name: "side", type: '"top" | "bottom" | "left" | "right"', optional: true, defaultValue: '"bottom"', description: "Preferred side." },
    { name: "align", type: '"start" | "center" | "end"', optional: true, defaultValue: '"center"', description: "Alignment on the side axis." },
    { name: "className", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  reactComponents.HoverCard.events = [];
  reactComponents.HoverCard.slots = [];
}
if (reactComponents.Tooltip) {
  reactComponents.Tooltip.props = [
    { name: "trigger", type: "ReactNode", optional: false, defaultValue: "-", description: "Trigger element." },
    { name: "content", type: "ReactNode", optional: false, defaultValue: "-", description: "Tooltip content." },
    { name: "open", type: "boolean", optional: true, defaultValue: "-", description: "Controlled visibility." },
    { name: "onOpenChange", type: "(detail: { open: boolean }) => void", optional: true, defaultValue: "-", description: "Fires when visibility changes." },
    { name: "side", type: '"top" | "bottom" | "left" | "right"', optional: true, defaultValue: '"top"', description: "Preferred side." },
    { name: "align", type: '"start" | "center" | "end"', optional: true, defaultValue: '"center"', description: "Alignment on the side axis." },
    { name: "className", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  reactComponents.Tooltip.events = [];
  reactComponents.Tooltip.slots = [];
}
if (reactComponents.Popover) {
  reactComponents.Popover.props = [
    { name: "trigger", type: "ReactNode", optional: false, defaultValue: "-", description: "Trigger element." },
    { name: "content", type: "ReactNode", optional: false, defaultValue: "-", description: "Popover content." },
    { name: "open", type: "boolean", optional: true, defaultValue: "-", description: "Controlled visibility." },
    { name: "onOpenChange", type: "(detail: { open: boolean }) => void", optional: true, defaultValue: "-", description: "Fires when visibility changes." },
    { name: "side", type: '"top" | "bottom" | "left" | "right"', optional: true, defaultValue: '"bottom"', description: "Preferred side." },
    { name: "align", type: '"start" | "center" | "end"', optional: true, defaultValue: '"center"', description: "Alignment on the side axis." },
    { name: "className", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  reactComponents.Popover.events = [];
  reactComponents.Popover.slots = [];
}
if (reactComponents.NavigationMenu) {
  reactComponents.NavigationMenu.props = [
    { name: "NavigationMenu", type: "ReactNode", optional: true, defaultValue: "-", description: "Root nav. Props: `indicator`, `onOpenChange`, `children`, `className`." },
    { name: "NavigationMenuItem", type: "ReactNode", optional: true, defaultValue: "-", description: "Item wrapper. Props: `children`, `className`." },
    { name: "NavigationMenuTrigger", type: "ReactNode", optional: true, defaultValue: "-", description: "Trigger button for a panel. Props: `children`, `className`." },
    { name: "NavigationMenuContent", type: "ReactNode", optional: true, defaultValue: "-", description: "Dropdown panel content. Props: `children`, `className`." },
    { name: "NavigationMenuLink", type: "ReactNode", optional: true, defaultValue: "-", description: "Link inside menu/content. Props: `href`, `current`, `children`, `className`." },
    { name: "indicator", type: "boolean", optional: true, defaultValue: "false", description: "NavigationMenu: renders the active indicator." },
    { name: "onOpenChange", type: "(detail: NavigationMenuChangeDetail) => void", optional: true, defaultValue: "-", description: "NavigationMenu: fires when open state changes." },
    { name: "children", type: "ReactNode", optional: true, defaultValue: "-", description: "Content." },
    { name: "className", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  reactComponents.NavigationMenu.events = [];
  reactComponents.NavigationMenu.slots = [];
}
if (svelteComponents.Toc) {
  svelteComponents.Toc.props = [
    { name: "items", type: "Array<{ id: string; label: string; level?: number }>", optional: false, defaultValue: "-", description: "Table of contents items." },
    { name: "title", type: "string", optional: true, defaultValue: '"On this page"', description: "Title text." },
    { name: "class", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  svelteComponents.Toc.events = [];
  svelteComponents.Toc.slots = [];
}
if (svelteComponents.Mermaid) {
  svelteComponents.Mermaid.props = [
    { name: "source", type: "string", optional: false, defaultValue: "-", description: "Mermaid diagram source." },
    { name: "class", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  svelteComponents.Mermaid.events = [];
  svelteComponents.Mermaid.slots = [];
}
if (svelteComponents.AmbientBackground) {
  svelteComponents.AmbientBackground.props = [
    { name: "accent", type: "string | null", optional: true, defaultValue: "-", description: "Accent color used by the background layers." },
    { name: "children", type: "Snippet", optional: true, defaultValue: "-", description: "Content rendered above the background." },
    { name: "class", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  svelteComponents.AmbientBackground.events = [];
  svelteComponents.AmbientBackground.slots = [];
}
if (svelteComponents.Resizable) {
  svelteComponents.Resizable.props = [
    { name: "ResizableGroup", type: "Snippet", optional: true, defaultValue: "-", description: "Group container. Props: `vertical`, `children`, `class`." },
    { name: "ResizablePanel", type: "Snippet", optional: true, defaultValue: "-", description: "Panel. Props: `defaultSize` (number), `children`, `class`." },
    { name: "ResizableHandle", type: "Snippet", optional: true, defaultValue: "-", description: "Drag handle. Props: `visible` (true), `class`." },
    { name: "children", type: "Snippet", optional: true, defaultValue: "-", description: "Panels and handles." },
    { name: "class", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  svelteComponents.Resizable.events = [];
  svelteComponents.Resizable.slots = [];
}
if (svelteComponents.Carousel) {
  svelteComponents.Carousel.props = [
    { name: "Carousel", type: "Snippet", optional: true, defaultValue: "-", description: "Root carousel. Props: `value`, `onValueChange`, `perView`, `spacing`, `children`, `class`." },
    { name: "CarouselItem", type: "Snippet", optional: true, defaultValue: "-", description: "Slide wrapper. Props: `children`, `class`." },
    { name: "value", type: "number", optional: true, defaultValue: "-", description: "Carousel: controlled active index." },
    { name: "onValueChange", type: "(detail: { index: number }) => void", optional: true, defaultValue: "-", description: "Carousel: fires when the active slide changes." },
    { name: "perView", type: "number", optional: true, defaultValue: "1", description: "Carousel: slides visible at once." },
    { name: "spacing", type: "string", optional: true, defaultValue: "-", description: "Carousel: gap between slides (CSS length)." },
    { name: "children", type: "Snippet", optional: true, defaultValue: "-", description: "Slides." },
    { name: "class", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  svelteComponents.Carousel.events = [];
  svelteComponents.Carousel.slots = [];
}
if (svelteComponents.Chart) {
  svelteComponents.Chart.props = [
    { name: "config", type: "ChartConfig", optional: false, defaultValue: "-", description: "Chart configuration." },
    { name: "canvasStyle", type: "string", optional: true, defaultValue: "-", description: "Inline style applied to the chart canvas (for example minHeight)." },
    { name: "class", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  svelteComponents.Chart.events = [];
  svelteComponents.Chart.slots = [];
}
if (svelteComponents.DatePicker) {
  svelteComponents.DatePicker.props = [
    { name: "value", type: "string | Date | { start?: string | Date | null; end?: string | Date | null } | null", optional: true, defaultValue: "-", description: "Selected value." },
    { name: "onValueChange", type: "(detail: { start: string | null; end: string | null; value: string }) => void", optional: true, defaultValue: "-", description: "Fires when the value changes." },
    { name: "format", type: "string", optional: true, defaultValue: '"PPP"', description: "Display format." },
    { name: "min", type: "string | Date | null", optional: true, defaultValue: "-", description: "Minimum selectable date." },
    { name: "max", type: "string | Date | null", optional: true, defaultValue: "-", description: "Maximum selectable date." },
    { name: "presets", type: "boolean", optional: true, defaultValue: "true", description: "Shows preset ranges." },
    { name: "label", type: "string", optional: true, defaultValue: "-", description: "Accessible label." },
    { name: "class", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  svelteComponents.DatePicker.events = [];
  svelteComponents.DatePicker.slots = [];
}
if (svelteComponents.Command) {
  svelteComponents.Command.props = [
    { name: "items", type: "Array<{ value: string; label: Snippet | string; disabled?: boolean }>", optional: true, defaultValue: "-", description: "Flat list items." },
    { name: "groups", type: "Array<{ label?: Snippet | string; items: CommandItemData[] }>", optional: true, defaultValue: "-", description: "Grouped list items." },
    { name: "placeholder", type: "string", optional: true, defaultValue: "-", description: "Search input placeholder." },
    { name: "emptyText", type: "string", optional: true, defaultValue: '"No results found."', description: "Text shown when no items match." },
    { name: "onAction", type: "(detail: { value: string }) => void", optional: true, defaultValue: "-", description: "Fires when an item is selected." },
    { name: "footer", type: "Snippet", optional: true, defaultValue: "-", description: "Footer content." },
    { name: "children", type: "Snippet", optional: true, defaultValue: "-", description: "Custom list content (takes precedence over items/groups)." },
    { name: "class", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  svelteComponents.Command.events = [];
  svelteComponents.Command.slots = [];
}
if (svelteComponents.ContextMenu) {
  svelteComponents.ContextMenu.props = [
    { name: "ContextMenu", type: "Snippet", optional: true, defaultValue: "-", description: "Root menu. Props: `trigger`, `onAction`, `children`, `class`." },
    { name: "ContextMenuItem", type: "Snippet", optional: true, defaultValue: "-", description: "Menu item. Props: `value`, `destructive`, `children`." },
    { name: "ContextMenuCheckboxItem", type: "Snippet", optional: true, defaultValue: "-", description: "Checkbox item. Props: `value`, `defaultChecked`, `children`." },
    { name: "ContextMenuRadioGroup", type: "Snippet", optional: true, defaultValue: "-", description: "Radio group wrapper. Props: `children`." },
    { name: "ContextMenuRadioItem", type: "Snippet", optional: true, defaultValue: "-", description: "Radio item. Props: `value`, `defaultChecked`, `children`." },
    { name: "ContextMenuSub", type: "Snippet", optional: true, defaultValue: "-", description: "Submenu wrapper. Props: `children`." },
    { name: "ContextMenuSubTrigger", type: "Snippet", optional: true, defaultValue: "-", description: "Submenu trigger. Props: `children`." },
    { name: "ContextMenuSubContent", type: "Snippet", optional: true, defaultValue: "-", description: "Submenu content. Props: `children`." },
    { name: "ContextMenuLabel", type: "Snippet", optional: true, defaultValue: "-", description: "Section label. Props: `children`." },
    { name: "ContextMenuSeparator", type: "Snippet", optional: true, defaultValue: "-", description: "Visual separator." },
    { name: "ContextMenuShortcut", type: "Snippet", optional: true, defaultValue: "-", description: "Keyboard shortcut hint. Props: `children`." },
    { name: "trigger", type: "Snippet", optional: false, defaultValue: "-", description: "ContextMenu: right-click area." },
    { name: "onAction", type: "(detail: { value: string; checked?: boolean }) => void", optional: true, defaultValue: "-", description: "ContextMenu: fires when an item is selected." },
    { name: "children", type: "Snippet", optional: true, defaultValue: "-", description: "Menu content." },
    { name: "class", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  svelteComponents.ContextMenu.events = [];
  svelteComponents.ContextMenu.slots = [];
}
if (svelteComponents.DropdownMenu) {
  svelteComponents.DropdownMenu.props = [
    { name: "DropdownMenu", type: "Snippet", optional: true, defaultValue: "-", description: "Root menu. Props: `trigger`, `align` (\"start\" | \"center\" | \"end\"), `onAction`, `children`, `class`." },
    { name: "DropdownMenuItem", type: "Snippet", optional: true, defaultValue: "-", description: "Menu item. Props: `value`, `destructive`, `children`." },
    { name: "DropdownMenuCheckboxItem", type: "Snippet", optional: true, defaultValue: "-", description: "Checkbox item. Props: `value`, `defaultChecked`, `children`." },
    { name: "DropdownMenuRadioGroup", type: "Snippet", optional: true, defaultValue: "-", description: "Radio group wrapper. Props: `children`." },
    { name: "DropdownMenuRadioItem", type: "Snippet", optional: true, defaultValue: "-", description: "Radio item. Props: `value`, `defaultChecked`, `children`." },
    { name: "DropdownMenuSub", type: "Snippet", optional: true, defaultValue: "-", description: "Submenu wrapper. Props: `children`." },
    { name: "DropdownMenuSubTrigger", type: "Snippet", optional: true, defaultValue: "-", description: "Submenu trigger. Props: `children`." },
    { name: "DropdownMenuSubContent", type: "Snippet", optional: true, defaultValue: "-", description: "Submenu content. Props: `children`." },
    { name: "DropdownMenuLabel", type: "Snippet", optional: true, defaultValue: "-", description: "Section label. Props: `children`." },
    { name: "DropdownMenuSeparator", type: "Snippet", optional: true, defaultValue: "-", description: "Visual separator." },
    { name: "DropdownMenuShortcut", type: "Snippet", optional: true, defaultValue: "-", description: "Keyboard shortcut hint. Props: `children`." },
    { name: "trigger", type: "Snippet", optional: false, defaultValue: "-", description: "DropdownMenu: trigger element." },
    { name: "onAction", type: "(detail: { value: string; checked?: boolean }) => void", optional: true, defaultValue: "-", description: "DropdownMenu: fires when an item is selected." },
    { name: "align", type: '"start" | "center" | "end"', optional: true, defaultValue: '"start"', description: "DropdownMenu: content alignment." },
    { name: "children", type: "Snippet", optional: true, defaultValue: "-", description: "Menu content." },
    { name: "class", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  svelteComponents.DropdownMenu.events = [];
  svelteComponents.DropdownMenu.slots = [];
}
if (svelteComponents.HoverCard) {
  svelteComponents.HoverCard.props = [
    { name: "trigger", type: "Snippet | string", optional: false, defaultValue: "-", description: "Trigger element." },
    { name: "content", type: "Snippet | string", optional: false, defaultValue: "-", description: "Hover card content." },
    { name: "open", type: "boolean", optional: true, defaultValue: "-", description: "Controlled visibility." },
    { name: "onOpenChange", type: "(detail: { open: boolean }) => void", optional: true, defaultValue: "-", description: "Fires when visibility changes." },
    { name: "side", type: '"top" | "bottom" | "left" | "right"', optional: true, defaultValue: '"bottom"', description: "Preferred side." },
    { name: "align", type: '"start" | "center" | "end"', optional: true, defaultValue: '"center"', description: "Alignment on the side axis." },
    { name: "class", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  svelteComponents.HoverCard.events = [];
  svelteComponents.HoverCard.slots = [];
}
if (svelteComponents.Tooltip) {
  svelteComponents.Tooltip.props = [
    { name: "trigger", type: "Snippet | string", optional: false, defaultValue: "-", description: "Trigger element." },
    { name: "content", type: "Snippet | string", optional: false, defaultValue: "-", description: "Tooltip content." },
    { name: "open", type: "boolean", optional: true, defaultValue: "-", description: "Controlled visibility." },
    { name: "onOpenChange", type: "(detail: { open: boolean }) => void", optional: true, defaultValue: "-", description: "Fires when visibility changes." },
    { name: "side", type: '"top" | "bottom" | "left" | "right"', optional: true, defaultValue: '"top"', description: "Preferred side." },
    { name: "align", type: '"start" | "center" | "end"', optional: true, defaultValue: '"center"', description: "Alignment on the side axis." },
    { name: "class", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  svelteComponents.Tooltip.events = [];
  svelteComponents.Tooltip.slots = [];
}
if (svelteComponents.Popover) {
  svelteComponents.Popover.props = [
    { name: "trigger", type: "Snippet | string", optional: false, defaultValue: "-", description: "Trigger element." },
    { name: "content", type: "Snippet | string", optional: false, defaultValue: "-", description: "Popover content." },
    { name: "open", type: "boolean", optional: true, defaultValue: "-", description: "Controlled visibility." },
    { name: "onOpenChange", type: "(detail: { open: boolean }) => void", optional: true, defaultValue: "-", description: "Fires when visibility changes." },
    { name: "side", type: '"top" | "bottom" | "left" | "right"', optional: true, defaultValue: '"bottom"', description: "Preferred side." },
    { name: "align", type: '"start" | "center" | "end"', optional: true, defaultValue: '"center"', description: "Alignment on the side axis." },
    { name: "class", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  svelteComponents.Popover.events = [];
  svelteComponents.Popover.slots = [];
}
if (svelteComponents.NavigationMenu) {
  svelteComponents.NavigationMenu.props = [
    { name: "NavigationMenu", type: "Snippet", optional: true, defaultValue: "-", description: "Root nav. Props: `indicator`, `onOpenChange`, `controller`, `children`, `class`." },
    { name: "NavigationMenuItem", type: "Snippet", optional: true, defaultValue: "-", description: "Item wrapper. Props: `children`, `class`." },
    { name: "NavigationMenuTrigger", type: "Snippet", optional: true, defaultValue: "-", description: "Trigger button for a panel. Props: `children`, `class`." },
    { name: "NavigationMenuContent", type: "Snippet", optional: true, defaultValue: "-", description: "Dropdown panel content. Props: `children`, `class`." },
    { name: "NavigationMenuLink", type: "Snippet", optional: true, defaultValue: "-", description: "Link inside menu/content. Props: `href`, `current`, `children`, `class`." },
    { name: "indicator", type: "boolean", optional: true, defaultValue: "false", description: "NavigationMenu: renders the active indicator." },
    { name: "onOpenChange", type: "(detail: NavigationMenuChangeDetail) => void", optional: true, defaultValue: "-", description: "NavigationMenu: fires when open state changes." },
    { name: "controller", type: "ElementController<NavigationMenuController, HTMLElement>", optional: true, defaultValue: "-", description: "NavigationMenu: bindable engine controller." },
    { name: "children", type: "Snippet", optional: true, defaultValue: "-", description: "Content." },
    { name: "class", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  svelteComponents.NavigationMenu.events = [];
  svelteComponents.NavigationMenu.slots = [];
}
if (svelteComponents.Attachment) {
  svelteComponents.Attachment.props = [
    { name: "title", type: "Snippet | string", optional: false, defaultValue: "-", description: "File name or title." },
    { name: "icon", type: "Snippet | string", optional: false, defaultValue: "-", description: "Leading icon." },
    { name: "description", type: "Snippet | string", optional: true, defaultValue: "-", description: "Secondary text (size, status)." },
    { name: "state", type: '"done" | "uploading" | "error"', optional: true, values: ["done","uploading","error"], defaultValue: '"done"', description: "Visual state." },
    { name: "actions", type: "Snippet | string", optional: true, defaultValue: "-", description: "Trailing actions." },
    { name: "triggerLabel", type: "string", optional: true, defaultValue: "-", description: "Makes the whole row clickable; used as aria-label." },
    { name: "triggerHref", type: "string", optional: true, defaultValue: "-", description: "When set with triggerLabel, renders the trigger as a link." },
    { name: "children", type: "Snippet", optional: true, defaultValue: "-", description: "Extra content between body and actions." },
    { name: "class", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  svelteComponents.Attachment.slots = [];
}
if (svelteComponents.DataTable) {
  svelteComponents.DataTable.props = [
    { name: "DataTable", type: "Snippet", optional: true, defaultValue: "-", description: "Root. Props: `sortComparators`, `onSortChange`, `onSelectionChange`, `onRowAction`, `onLoadMore`, `children`, `controller`, `class`." },
    { name: "DataTableScroll", type: "Snippet", optional: true, defaultValue: "-", description: "Scrollable region. Props: `tabIndex` (0), `role` (`\"region\"`), `children`, `class`." },
    { name: "DataTableSortButton", type: "Snippet", optional: true, defaultValue: "-", description: "Sort trigger inside `th[data-sort-key]`. Props: `children`, `class`." },
    { name: "sortComparators", type: "Partial<Record<string, DataTableSortComparator>>", optional: true, defaultValue: "-", description: "DataTable: per-column comparators for client-side sorting." },
    { name: "onSortChange", type: "(detail: DataTableSortChangeDetail) => void", optional: true, defaultValue: "-", description: "DataTable: fires when sort changes." },
    { name: "onSelectionChange", type: "(detail: DataTableSelectionChangeDetail) => void", optional: true, defaultValue: "-", description: "DataTable: fires when row selection changes." },
    { name: "onRowAction", type: "(detail: DataTableActionDetail) => void", optional: true, defaultValue: "-", description: "DataTable: fires when a row action button is clicked." },
    { name: "onLoadMore", type: "(detail: DataTableLoadMoreDetail) => void", optional: true, defaultValue: "-", description: "DataTable: fires when the scroll sentinel is reached." },
    { name: "children", type: "Snippet", optional: true, defaultValue: "-", description: "Content." },
    { name: "controller", type: "ElementController<DataTableController, HTMLElement>", optional: true, defaultValue: "-", description: "DataTable: bindable engine controller." },
    { name: "class", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  svelteComponents.DataTable.slots = [];
}
if (svelteComponents.Table) {
  svelteComponents.Table.props = [
    { name: "Table", type: "Snippet", optional: true, defaultValue: "-", description: "Root table." },
    { name: "TableHeader", type: "Snippet", optional: true, defaultValue: "-", description: "Header section (`thead`)." },
    { name: "TableBody", type: "Snippet", optional: true, defaultValue: "-", description: "Body section (`tbody`)." },
    { name: "TableFooter", type: "Snippet", optional: true, defaultValue: "-", description: "Footer section (`tfoot`)." },
    { name: "TableRow", type: "Snippet", optional: true, defaultValue: "-", description: "Row (`tr`)." },
    { name: "TableHead", type: "Snippet", optional: true, defaultValue: "-", description: "Header cell (`th`). Prop: `scope` = \"col\" | \"row\" | \"colgroup\" | \"rowgroup\" (default \"col\")." },
    { name: "TableCell", type: "Snippet", optional: true, defaultValue: "-", description: "Data cell (`td`)." },
    { name: "TableCaption", type: "Snippet", optional: true, defaultValue: "-", description: "Caption (`caption`)." },
    { name: "TableScroll", type: "Snippet", optional: true, defaultValue: "-", description: "Scrollable region wrapper. Props: `tabIndex` (0), `role` (\"region\")." },
  ];
  svelteComponents.Table.slots = [];
}
if (svelteComponents.Item) {
  svelteComponents.Item.props = [
    { name: "title", type: "Snippet | string", optional: false, defaultValue: "-", description: "Item title." },
    { name: "description", type: "Snippet | string", optional: true, defaultValue: "-", description: "Secondary text below the title." },
    { name: "icon", type: "Snippet | string", optional: true, defaultValue: "-", description: "Leading icon. Ignored when imageSrc is set." },
    { name: "imageSrc", type: "string", optional: true, defaultValue: "-", description: "Image URL for the leading media." },
    { name: "imageAlt", type: "string", optional: true, defaultValue: '""', description: "Alt text for imageSrc." },
    { name: "actions", type: "Snippet | string", optional: true, defaultValue: "-", description: "Trailing actions." },
    { name: "href", type: "string", optional: true, defaultValue: "-", description: "When set, renders the item as a link." },
    { name: "class", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  svelteComponents.Item.slots = [];
}
if (svelteComponents.Card) {
  svelteComponents.Card.props = [
    { name: "image", type: "Snippet", optional: true, defaultValue: "-", description: "Media shown at the top of the card (or as cover background)." },
    { name: "cover", type: "boolean", optional: true, defaultValue: "false", description: "Makes the image fill the card as a cover background." },
    { name: "title", type: "Snippet | string", optional: true, defaultValue: "-", description: "Structured header title." },
    { name: "description", type: "Snippet | string", optional: true, defaultValue: "-", description: "Structured header description." },
    { name: "action", type: "Snippet", optional: true, defaultValue: "-", description: "Action shown at the top-right of the header." },
    { name: "header", type: "Snippet | string", optional: true, defaultValue: "-", description: "Free-form header content. Takes precedence over title/description/action." },
    { name: "children", type: "Snippet", optional: true, defaultValue: "-", description: "Main card content." },
    { name: "footer", type: "Snippet", optional: true, defaultValue: "-", description: "Footer content." },
    { name: "footerSeparated", type: "boolean", optional: true, defaultValue: "false", description: "Shows a separator line above the footer." },
    { name: "size", type: '"compact" | "spacious"', optional: true, values: ["compact","spacious"], defaultValue: "-", description: "Padding size." },
    { name: "interactive", type: "boolean", optional: true, defaultValue: "false", description: "Adds hover/press feedback for clickable cards." },
    { name: "class", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  svelteComponents.Card.slots = [];
}
if (svelteComponents.MetricCard) {
  svelteComponents.MetricCard.props = [
    { name: "title", type: "Snippet | string", optional: false, defaultValue: "-", description: "Card title." },
    { name: "value", type: "Snippet | string", optional: false, defaultValue: "-", description: "Main metric value." },
    { name: "change", type: "Snippet | string", optional: true, defaultValue: "-", description: "Delta value shown in the trend badge (e.g. 12%)." },
    { name: "changeLabel", type: "Snippet | string", optional: true, defaultValue: "-", description: "Context text next to the change badge (e.g. vs last month)." },
    { name: "trend", type: '"up" | "down"', optional: true, values: ["up","down"], defaultValue: "-", description: "Visual trend for the change." },
    { name: "icon", type: "Snippet | string", optional: true, defaultValue: "-", description: "Optional icon shown in the header." },
    { name: "actions", type: "Snippet | string", optional: true, defaultValue: "-", description: "Optional header actions." },
    { name: "footer", type: "Snippet | string", optional: true, defaultValue: "-", description: "Footer content." },
    { name: "inverse", type: "boolean", optional: true, defaultValue: "false", description: "Inverts trend colors." },
    { name: "size", type: '"sm"', optional: true, values: ["sm"], defaultValue: "-", description: "Compact size." },
    { name: "controller", type: "ElementController<MetricCardController, HTMLElement>", optional: true, defaultValue: "-", description: "Bindable engine controller." },
    { name: "class", type: "string", optional: true, defaultValue: "-", description: "Additional CSS classes." },
  ];
  svelteComponents.MetricCard.slots = [];
}


if (svelteComponents.Calendar) {
  svelteComponents.Calendar.props = (svelteComponents.Calendar.props || []).filter((p) => p.name !== "mode");
  for (const prop of svelteComponents.Calendar.props || []) {
    if (prop.name === "locale") { prop.defaultValue = "-"; prop.description = prop.description || "Locale for month/day labels. Defaults to document/browser locale."; }
    if (prop.name === "label") { prop.defaultValue = "-"; prop.description = prop.description || "Accessible name for the calendar."; }
    if (prop.name === "min" || prop.name === "max") { prop.description = prop.description || (prop.name === "min" ? "Minimum selectable date." : "Maximum selectable date."); }
  }
}
for (const [name, c] of Object.entries(svelteComponents)) {
  c.props = (c.props || []).filter((p) => !["controller", "defaultOpen"].includes(p.name));
  c.events = c.events || [];
  c.slots = c.slots || [];

  if (name === "Calendar") {
    c.events = [];
    c.props = (c.props || []).filter((p) => !["onNavigate","onHover","onFocusMove"].includes(p.name));
    if (!c.props.some((p) => p.name === "onChange")) c.props.push({ name: "onChange", type: "(detail: { value: Date | null }) => void", optional: true, defaultValue: "-", description: "Fires when the selected date changes." });
  }
  if (name === "DataTable") { c.events = []; }
  if (["Combobox","Select","Slider","ToggleGroup","Progress"].includes(name)) {
    const props = c.props || [];
    const pnames = new Set(props.map((p) => p.name));
    for (const ev of (c.events || [])) {
      if (!pnames.has(ev.name)) {
        const row = { name: ev.name, type: ev.type || "-", optional: true, defaultValue: "-", description: ev.description || "Event handler." };
        const classIdx = props.findIndex((p) => p.name === "className" || p.name === "class");
        if (classIdx >= 0) props.splice(classIdx, 0, row); else props.push(row);
        pnames.add(ev.name);
      }
    }
    c.props = props;
    c.events = [];
  }
  const pnames = new Set((c.props || []).map((p) => p.name));
  c.slots = (c.slots || []).filter((s) => !pnames.has(s.name));
  const propsArr = c.props || [];
  const needsChildren = new Set(["Stack","Center","Grid","Container","Cluster","ScrollArea","Kbd","CodeInline","Callout","Empty","Button","Label","Field","Separator","Spacer"]);
  if (needsChildren.has(name) && !propsArr.some((p)=>p.name==="children")) {
    const classIdx2 = propsArr.findIndex((p) => p.name === "className" || p.name === "class");
    const row = { name: "children", type: "Snippet", optional: true, defaultValue: "-", description: "Content." };
    if (classIdx2 >= 0) propsArr.splice(classIdx2, 0, row); else propsArr.push(row);
  }
  const classIdx = propsArr.findIndex((p) => p.name === "className" || p.name === "class");
  if (classIdx !== -1 && classIdx !== propsArr.length - 1) {
    const [cls] = propsArr.splice(classIdx, 1);
    propsArr.push(cls);
  }
  c.props = propsArr;
}
writeFileSync(
  resolve(ROOT, "apps/docs/src/api-svelte.json"),
  JSON.stringify({ version: pkgVersion(), components: svelteComponents }, null, 2),
);

function pkgVersion() {
  return JSON.parse(readFileSync(resolve(ROOT, "package.json"), "utf8")).version;
}

const matrix = buildCanonicalMatrix({
  components,
  reactComponents,
  svelteComponents,
  primaryClasses: PRIMARY_CLASS,
});

writeFileSync(
  resolve(ROOT, "apps/docs/src/api-native.json"),
  JSON.stringify({ matrix }, null, 2),
);

generateSvelteAutoFixtures({ matrix, rootDir: ROOT });

for (const c of Object.values(components)) {
  if (c.name === "Button") {
    c.dataAttributes = (c.dataAttributes || []).filter((a) => !["aria-disabled", "aria-expanded", "data-state"].includes(a.name));
    c.cssVars = (c.cssVars || []).filter((v) => v.name !== "--control-h");
  }
  if (c.name === "Field") {
    c.dataAttributes = [];
    c.classes = (c.classes || []).map((cl) => cl.name === "field-group" ? { ...cl, kind: "Layout", description: "Stack for grouping related fields." } : cl);
  }
  if (c.name === "Input") {
    c.dataAttributes = [];
    c.cssVars = (c.cssVars || []).filter((v) => v.name !== "--control-h");
  }
  if (c.name === "Textarea") {
    c.dataAttributes = [];
    c.cssVars = (c.cssVars || []).filter((v) => v.name !== "--control-h");
    c.classes = (c.classes || []).filter((cl) => !["textarea-wrapper", "textarea-grip"].includes(cl.name));
    c.cssClasses = (c.cssClasses || []).filter((name) => !["textarea-wrapper", "textarea-grip"].includes(name));
  }
  if (c.name === "Slider") {
    c.classes = (c.classes || []).filter((cl) => !["slider-fill", "slider-thumb", "slider-track"].includes(cl.name));
    c.cssClasses = (c.cssClasses || []).filter((name) => !["slider-fill", "slider-thumb", "slider-track"].includes(name));
  }
  if (c.name === "Select") {
    const internalClasses = new Set(["select-check", "select-chevron", "select-content", "select-empty", "select-hint", "select-scroll", "select-search-icon", "select-trigger", "select-value"]);
    c.classes = (c.classes || []).filter((cl) => !internalClasses.has(cl.name));
    c.cssClasses = (c.cssClasses || []).filter((name) => !internalClasses.has(name));
    const internalAttrs = new Set(["aria-disabled", "aria-invalid", "data-highlighted", "data-icon", "data-open", "data-placeholder", "data-placement", "aria-selected"]);
    c.dataAttributes = (c.dataAttributes || []).filter((a) => !internalAttrs.has(a.name));
    c.cssVars = (c.cssVars || []).filter((v) => v.name !== "--control-h");
  }
  if (c.name === "NativeSelect") {
    c.classes = (c.classes || []).filter((cl) => cl.name !== "native-select-wrapper");
    c.cssClasses = (c.cssClasses || []).filter((name) => name !== "native-select-wrapper");
    c.dataAttributes = (c.dataAttributes || []).filter((a) => !["aria-invalid"].includes(a.name));
    c.cssVars = (c.cssVars || []).filter((v) => v.name !== "--control-h");
  }
  if (c.name === "Calendar") {
    const internal = new Set(["calendar","calendar-caption","calendar-caption-month","calendar-caption-year","calendar-day","calendar-day-number","calendar-day-outside","calendar-day-range-end","calendar-grid","calendar-header","calendar-nav","calendar-nav-next","calendar-nav-previous","calendar-weekday","calendar-weekdays"]);
    c.classes = (c.classes || []).filter((cl) => !internal.has(cl.name));
    c.cssClasses = (c.cssClasses || []).filter((name) => !internal.has(name));
    c.dataAttributes = (c.dataAttributes || []).filter((a) => !["aria-current","aria-pressed","data-mode"].includes(a.name));
  }
  if (c.name === "Combobox") {
    const internal = new Set(["combobox-check","combobox-chip","combobox-chip-label","combobox-chip-remove","combobox-chips","combobox-chips-input","combobox-clear","combobox-content","combobox-hint","combobox-input","combobox-selected-icon","combobox-list"]);
    c.classes = (c.classes || []).filter((cl) => !internal.has(cl.name) && cl.name !== "combobox-chips-secondary");
    c.cssClasses = (c.cssClasses || []).filter((name) => !internal.has(name) && name !== "combobox-chips-secondary");
    c.dataAttributes = (c.dataAttributes || []).filter((a) => !["aria-disabled","aria-invalid","aria-selected","data-clearable","data-highlighted","data-icon","data-open","data-placement"].includes(a.name));
    c.cssVars = (c.cssVars || []).filter((v) => v.name !== "--control-h");
  }
  if (c.name === "ToggleGroup") {
    c.dataAttributes = (c.dataAttributes || []).filter((a) => !["aria-pressed"].includes(a.name));
    c.cssVars = (c.cssVars || []).filter((v) => v.name !== "--control-h");
  }
  if (c.name === "Avatar") {
    c.cssVars = (c.cssVars || []).filter((v) => v.name !== "--size");
  }
  if (c.name === "Toast") {
    const internal = new Set(["toast-viewport","toast-content","toast-title","toast-description","toast-icon","toast-actions"]);
    c.classes = (c.classes || []).filter((cl) => !internal.has(cl.name));
    c.cssClasses = (c.cssClasses || []).filter((n) => !internal.has(n));
    c.dataAttributes = [];
    c.cssVars = [];
    c.options = (c.options || []).filter((o) => ["type","title","description","duration","actionProps"].includes(o.name));
    for (const o of c.options) {
      if (o.name === "type") { o.description = "Visual and semantic type of the toast."; o.defaultValue = '"default"'; }
      if (o.name === "title") { o.description = "Main toast text."; o.defaultValue = "-"; }
      if (o.name === "description") { o.description = "Secondary text shown below the title."; o.defaultValue = "-"; }
      if (o.name === "duration") { o.description = "Auto-dismiss time in ms. Use null to keep it visible until dismissed."; o.defaultValue = "5000"; }
      if (o.name === "actionProps") { o.description = "Optional action button shown in the toast."; o.defaultValue = "-"; o.type = "{ children?: string; onClick?: () => void }"; }
    }
  }
  if (c.name === "Card") {
    const hiddenClasses = new Set(["card-header-row", "card-header-text"]);
    c.classes = (c.classes || []).filter((cl) => !hiddenClasses.has(cl.name));
    c.cssClasses = (c.cssClasses || []).filter((n) => !hiddenClasses.has(n));
    for (const cl of c.classes || []) {
      if (cl.name === "card-compact") { cl.kind = "Variant"; cl.description = "Compact padding."; }
      if (cl.name === "card-spacious") { cl.kind = "Variant"; cl.description = "Spacious padding."; }
      if (cl.name === "card-interactive") { cl.kind = "State"; cl.description = "Adds hover/press feedback for clickable cards."; }
      if (cl.name === "card-footer-separated") { cl.kind = "Variant"; cl.description = "Shows a separator line above the footer."; }
      if (cl.name === "card-inset") { cl.kind = "Part"; cl.description = "Nested block using the opposite surface tone."; }
      if (cl.name === "card-title") { cl.kind = "Part"; cl.description = "Title inside the header."; }
      if (cl.name === "card-description") { cl.kind = "Part"; cl.description = "Description inside the header."; }
      if (cl.name === "card-action") { cl.kind = "Part"; cl.description = "Action area at the top-right of the header."; }
      if (cl.name === "card-header") { cl.description = "Header container."; }
      if (cl.name === "card-content") { cl.description = "Main content area."; }
      if (cl.name === "card-footer") { cl.description = "Footer container."; }
      if (cl.name === "card-image") { cl.description = "Image/media area."; }
      if (cl.name === "card-cover") { cl.description = "Cover layout: image fills the card behind content."; }
    }
    c.cssVars = [];
    c.options = [];
  }
  if (c.name === "DataTable") {
    const hidden = new Set(["data-table-sentinel", "data-table-to-top"]);
    c.classes = (c.classes || []).filter((cl) => !hidden.has(cl.name));
    c.cssClasses = (c.cssClasses || []).filter((n) => !hidden.has(n));
    c.cssVars = (c.cssVars || []).filter((v) => !["--control-h"].includes(v.name));
  }
  if (c.name === "Accordion") {
    c.options = [];
    c.nestedOptions = {};
    c.dataAttributes = (c.dataAttributes || []).filter((a) => !["aria-expanded", "data-open", "data-value"].includes(a.name));
  }
  if (c.name === "Tabs") {
    c.options = [];
    c.dataAttributes = (c.dataAttributes || []).filter((a) => !["aria-selected"].includes(a.name));
  }
  if (c.name === "Sidebar") {
    c.dataAttributes = (c.dataAttributes || []).filter((a) => !["aria-expanded", "data-open", "data-sidebar-collapsed", "data-sidebar-open", "data-sidebar-toggle"].includes(a.name));
    const hidden = new Set(["sidebar-group-label-text", "sidebar-backdrop"]);
    c.classes = (c.classes || []).filter((cl) => !hidden.has(cl.name));
    c.cssClasses = (c.cssClasses || []).filter((n) => !hidden.has(n));
  }
  if (c.name === "Modal") {
    c.options = [];
    c.dataAttributes = (c.dataAttributes || []).filter((a) => !["data-open"].includes(a.name));
    const hidden = new Set(["modal-overlay"]);
    c.classes = (c.classes || []).filter((cl) => !hidden.has(cl.name));
    c.cssClasses = (c.cssClasses || []).filter((n) => !hidden.has(n));
  }
  if (c.name === "Sheet") {
    c.options = [];
    const hidden = new Set(["sheet-close"]);
    c.classes = (c.classes || []).filter((cl) => !hidden.has(cl.name));
    c.cssClasses = (c.cssClasses || []).filter((n) => !hidden.has(n));
  }
  if (c.name === "Popover") {
    c.options = [];
    c.dataAttributes = (c.dataAttributes || []).filter((a) => !["data-open", "data-placement"].includes(a.name));
  }
  if (c.name === "Tooltip") {
    c.options = [];
    c.dataAttributes = (c.dataAttributes || []).filter((a) => !["data-open", "data-placement"].includes(a.name));
  }
  if (c.name === "HoverCard") {
    c.options = [];
    c.dataAttributes = (c.dataAttributes || []).filter((a) => !["data-open", "data-placement"].includes(a.name));
    const hidden = new Set(["alert"]);
    c.classes = (c.classes || []).filter((cl) => !hidden.has(cl.name));
    c.cssClasses = (c.cssClasses || []).filter((n) => !hidden.has(n));
  }
  if (c.name === "DropdownMenu") {
    c.options = [];
    c.dataAttributes = (c.dataAttributes || []).filter((a) => !["data-highlighted", "data-open", "aria-checked"].includes(a.name));
    const hidden = new Set(["dropdown-menu-indicator"]);
    c.classes = (c.classes || []).filter((cl) => !hidden.has(cl.name));
    c.cssClasses = (c.cssClasses || []).filter((n) => !hidden.has(n));
  }
  if (c.name === "ContextMenu") {
    c.options = [];
    c.dataAttributes = (c.dataAttributes || []).filter((a) => !["data-highlighted", "data-open", "aria-checked"].includes(a.name));
    const hidden = new Set(["context-menu-indicator"]);
    c.classes = (c.classes || []).filter((cl) => !hidden.has(cl.name));
    c.cssClasses = (c.cssClasses || []).filter((n) => !hidden.has(n));
  }
  if (c.name === "Command") {
    c.options = [];
    c.dataAttributes = (c.dataAttributes || []).filter((a) => !["data-highlighted"].includes(a.name));
  }
  if (c.name === "DatePicker") {
    c.options = [];
    c.dataAttributes = (c.dataAttributes || []).filter((a) => !["aria-expanded", "aria-pressed", "data-open", "data-mode"].includes(a.name));
  }
  if (c.name === "Calendar") {
    c.options = [];
  }
  if (c.name === "Select") {
    c.options = [];
  }
  if (c.name === "DataTable") {
    c.dataAttributes = (c.dataAttributes || []).filter((a) => !["data-highlighted"].includes(a.name));
  }
  if (c.name === "Chart") {
    c.options = [];
    c.dataAttributes = (c.dataAttributes || []).filter((a) => !["aria-pressed", "data-value"].includes(a.name));
    const hidden = new Set(["chart-card-error", "chart-card-control", "chart-card-control-label", "chart-card-controls", "chart-card-desc", "chart-card-expand", "chart-card-header", "chart-card-legend", "chart-card-legend-item", "chart-card-legend-strip", "chart-card-modal", "chart-card-modal-panel", "chart-card-title"]);
    c.classes = (c.classes || []).filter((cl) => !hidden.has(cl.name));
    c.cssClasses = (c.cssClasses || []).filter((n) => !hidden.has(n));
  }
  if (c.name === "Carousel") {
    c.options = [];
    c.dataAttributes = (c.dataAttributes || []).filter((a) => !["data-dragging", "data-goto"].includes(a.name));
    const hidden = new Set(["carousel-controls-between"]);
    c.classes = (c.classes || []).filter((cl) => !hidden.has(cl.name));
    c.cssClasses = (c.cssClasses || []).filter((n) => !hidden.has(n));
  }
  if (c.name === "Resizable") {
    c.options = [];
    c.dataAttributes = (c.dataAttributes || []).filter((a) => !["data-dragging"].includes(a.name));
  }
  if (c.name === "AmbientBackground") {
    c.options = [];
    const hidden = new Set(["layer", "layer-grid", "layer-shader"]);
    c.classes = (c.classes || []).filter((cl) => !hidden.has(cl.name));
    c.cssClasses = (c.cssClasses || []).filter((n) => !hidden.has(n));
  }
  if (c.name === "Mermaid") {
    c.options = [];
    c.dataAttributes = (c.dataAttributes || []).filter((a) => !["data-rendered"].includes(a.name));
    const hidden = new Set(["pele-error", "mermaid-error"]);
    c.classes = (c.classes || []).filter((cl) => !hidden.has(cl.name));
    c.cssClasses = (c.cssClasses || []).filter((n) => !hidden.has(n));
  }
  if (c.name === "CodeBlock") {
    c.options = [];
    c.dataAttributes = (c.dataAttributes || []).filter((a) => !["aria-expanded"].includes(a.name));
    const keepPrefix = ["code-block", "line-numbers", "line-highlight", "diff-", "language-"];
    const keep = (n) => keepPrefix.some(p => n.startsWith(p)) || n === "line-numbers-rows";
    c.classes = (c.classes || []).filter((cl) => keep(cl.name));
    c.cssClasses = (c.cssClasses || []).filter((n) => keep(n));
  }
  if (c.name === "NavigationMenu") {
    const hidden = new Set(["navigation-menu-content-grid", "navigation-menu-group", "navigation-menu-indicator", "navigation-menu-link-description", "navigation-menu-link-title"]);
    c.classes = (c.classes || []).filter((cl) => !hidden.has(cl.name));
    c.cssClasses = (c.cssClasses || []).filter((n) => !hidden.has(n));
    c.dataAttributes = (c.dataAttributes || []).filter((a) => !["data-open"].includes(a.name));
  }
  if (["Select", "Tabs", "Toast"].includes(c.name)) {
    c.nestedOptions = {};
  }
  if (c.name === "MetricCard") {
    const hidden = new Set(["metric-card-accent", "metric-card-accent-bar", "metric-card-error"]);
    c.classes = (c.classes || []).filter((cl) => !hidden.has(cl.name));
    c.cssClasses = (c.cssClasses || []).filter((n) => !hidden.has(n));
    const hasSm = (c.classes || []).some((cl) => cl.name === "metric-card-sm");
    if (!hasSm) c.classes.push({ name: "metric-card-sm", description: "Compact size." });
    if (!(c.cssClasses || []).includes("metric-card-sm")) c.cssClasses.push("metric-card-sm");
    c.dataAttributes = (c.dataAttributes || []).filter((a) => !["data-icon", "data-action"].includes(a.name));
    c.cssVars = (c.cssVars || []).filter((v) => !["--change-color","--height","--width","--control-h"].includes(v.name));
  }
  if (c.name === "Combobox") {
    const internal = new Set(["combobox-check","combobox-chip","combobox-chip-label","combobox-chip-remove","combobox-chips","combobox-chips-input","combobox-clear","combobox-content","combobox-hint","combobox-input","combobox-selected-icon","combobox-list"]);
    c.classes = (c.classes || []).filter((cl) => !internal.has(cl.name) && cl.name !== "combobox-chips-secondary");
    c.cssClasses = (c.cssClasses || []).filter((name) => !internal.has(name) && name !== "combobox-chips-secondary");
    c.dataAttributes = (c.dataAttributes || []).filter((a) => !["aria-disabled","aria-invalid","aria-selected","data-clearable","data-highlighted","data-icon","data-open","data-placement"].includes(a.name));
    c.cssVars = (c.cssVars || []).filter((v) => v.name !== "--control-h");
  }
  if (c.name === "ToggleGroup") {
    c.dataAttributes = (c.dataAttributes || []).filter((a) => !["aria-pressed"].includes(a.name));
    c.cssVars = (c.cssVars || []).filter((v) => v.name !== "--control-h");
  }
  if (c.name === "Avatar") {
    c.cssVars = (c.cssVars || []).filter((v) => v.name !== "--size");
  }
  if (c.name === "Toast") {
    const internal = new Set(["toast-viewport","toast-content","toast-title","toast-description","toast-icon","toast-actions"]);
    c.classes = (c.classes || []).filter((cl) => !internal.has(cl.name));
    c.cssClasses = (c.cssClasses || []).filter((n) => !internal.has(n));
    c.dataAttributes = [];
    c.cssVars = [];
    c.options = (c.options || []).filter((o) => ["type","title","description","duration","actionProps"].includes(o.name));
    for (const o of c.options) {
      if (o.name === "type") { o.description = "Visual and semantic type of the toast."; o.defaultValue = '"default"'; }
      if (o.name === "title") { o.description = "Main toast text."; o.defaultValue = "-"; }
      if (o.name === "description") { o.description = "Secondary text shown below the title."; o.defaultValue = "-"; }
      if (o.name === "duration") { o.description = "Auto-dismiss time in ms. Use null to keep it visible until dismissed."; o.defaultValue = "5000"; }
      if (o.name === "actionProps") { o.description = "Optional action button shown in the toast."; o.defaultValue = "-"; o.type = "{ children?: string; onClick?: () => void }"; }
    }
  }
  if (c.name === "Card") {
    const hiddenClasses = new Set(["card-header-row", "card-header-text"]);
    c.classes = (c.classes || []).filter((cl) => !hiddenClasses.has(cl.name));
    c.cssClasses = (c.cssClasses || []).filter((n) => !hiddenClasses.has(n));
    for (const cl of c.classes || []) {
      if (cl.name === "card-compact") { cl.kind = "Variant"; cl.description = "Compact padding."; }
      if (cl.name === "card-spacious") { cl.kind = "Variant"; cl.description = "Spacious padding."; }
      if (cl.name === "card-interactive") { cl.kind = "State"; cl.description = "Adds hover/press feedback for clickable cards."; }
      if (cl.name === "card-footer-separated") { cl.kind = "Variant"; cl.description = "Shows a separator line above the footer."; }
      if (cl.name === "card-inset") { cl.kind = "Part"; cl.description = "Nested block using the opposite surface tone."; }
      if (cl.name === "card-title") { cl.kind = "Part"; cl.description = "Title inside the header."; }
      if (cl.name === "card-description") { cl.kind = "Part"; cl.description = "Description inside the header."; }
      if (cl.name === "card-action") { cl.kind = "Part"; cl.description = "Action area at the top-right of the header."; }
      if (cl.name === "card-header") { cl.description = "Header container."; }
      if (cl.name === "card-content") { cl.description = "Main content area."; }
      if (cl.name === "card-footer") { cl.description = "Footer container."; }
      if (cl.name === "card-image") { cl.description = "Image/media area."; }
      if (cl.name === "card-cover") { cl.description = "Cover layout: image fills the card behind content."; }
    }
    c.cssVars = [];
    c.options = [];
  }
  if (c.name === "DataTable") {
    const hidden = new Set(["data-table-sentinel", "data-table-to-top"]);
    c.classes = (c.classes || []).filter((cl) => !hidden.has(cl.name));
    c.cssClasses = (c.cssClasses || []).filter((n) => !hidden.has(n));
    c.cssVars = (c.cssVars || []).filter((v) => !["--control-h"].includes(v.name));
  }
  if (c.name === "Accordion") {
    c.options = [];
    c.nestedOptions = {};
    c.dataAttributes = (c.dataAttributes || []).filter((a) => !["aria-expanded", "data-open", "data-value"].includes(a.name));
  }

  if (c.name === "MetricCard") {
    const hidden = new Set(["metric-card-accent", "metric-card-accent-bar", "metric-card-error"]);
    c.classes = (c.classes || []).filter((cl) => !hidden.has(cl.name));
    c.cssClasses = (c.cssClasses || []).filter((n) => !hidden.has(n));
    const hasSm = (c.classes || []).some((cl) => cl.name === "metric-card-sm");
    if (!hasSm) c.classes.push({ name: "metric-card-sm", description: "Compact size." });
    if (!(c.cssClasses || []).includes("metric-card-sm")) c.cssClasses.push("metric-card-sm");
    c.dataAttributes = (c.dataAttributes || []).filter((a) => !["data-icon", "data-action"].includes(a.name));
    c.cssVars = (c.cssVars || []).filter((v) => !["--change-color","--height","--width","--control-h"].includes(v.name));
  }
  if (c.name === "Combobox") {
    const internal = new Set(["combobox-check","combobox-chip","combobox-chip-label","combobox-chip-remove","combobox-chips","combobox-chips-input","combobox-clear","combobox-content","combobox-hint","combobox-input","combobox-selected-icon","combobox-list"]);
    c.classes = (c.classes || []).filter((cl) => !internal.has(cl.name) && cl.name !== "combobox-chips-secondary");
    c.cssClasses = (c.cssClasses || []).filter((name) => !internal.has(name) && name !== "combobox-chips-secondary");
    c.dataAttributes = (c.dataAttributes || []).filter((a) => !["aria-disabled","aria-invalid","aria-selected","data-clearable","data-highlighted","data-icon","data-open","data-placement"].includes(a.name));
    c.cssVars = (c.cssVars || []).filter((v) => v.name !== "--control-h");
  }
  if (c.name === "ToggleGroup") {
    c.dataAttributes = (c.dataAttributes || []).filter((a) => !["aria-pressed"].includes(a.name));
    c.cssVars = (c.cssVars || []).filter((v) => v.name !== "--control-h");
  }
  if (c.name === "Avatar") {
    c.cssVars = (c.cssVars || []).filter((v) => v.name !== "--size");
  }
  if (c.name === "Toast") {
    const internal = new Set(["toast-viewport","toast-content","toast-title","toast-description","toast-icon","toast-actions"]);
    c.classes = (c.classes || []).filter((cl) => !internal.has(cl.name));
    c.cssClasses = (c.cssClasses || []).filter((n) => !internal.has(n));
    c.dataAttributes = [];
    c.cssVars = [];
    c.options = (c.options || []).filter((o) => ["type","title","description","duration","actionProps"].includes(o.name));
    for (const o of c.options) {
      if (o.name === "type") { o.description = "Visual and semantic type of the toast."; o.defaultValue = '"default"'; }
      if (o.name === "title") { o.description = "Main toast text."; o.defaultValue = "-"; }
      if (o.name === "description") { o.description = "Secondary text shown below the title."; o.defaultValue = "-"; }
      if (o.name === "duration") { o.description = "Auto-dismiss time in ms. Use null to keep it visible until dismissed."; o.defaultValue = "5000"; }
      if (o.name === "actionProps") { o.description = "Optional action button shown in the toast."; o.defaultValue = "-"; o.type = "{ children?: string; onClick?: () => void }"; }
    }
  }
  if (c.name === "Card") {
    const hiddenClasses = new Set(["card-header-row", "card-header-text"]);
    c.classes = (c.classes || []).filter((cl) => !hiddenClasses.has(cl.name));
    c.cssClasses = (c.cssClasses || []).filter((n) => !hiddenClasses.has(n));
    for (const cl of c.classes || []) {
      if (cl.name === "card-compact") { cl.kind = "Variant"; cl.description = "Compact padding."; }
      if (cl.name === "card-spacious") { cl.kind = "Variant"; cl.description = "Spacious padding."; }
      if (cl.name === "card-interactive") { cl.kind = "State"; cl.description = "Adds hover/press feedback for clickable cards."; }
      if (cl.name === "card-footer-separated") { cl.kind = "Variant"; cl.description = "Shows a separator line above the footer."; }
      if (cl.name === "card-inset") { cl.kind = "Part"; cl.description = "Nested block using the opposite surface tone."; }
      if (cl.name === "card-title") { cl.kind = "Part"; cl.description = "Title inside the header."; }
      if (cl.name === "card-description") { cl.kind = "Part"; cl.description = "Description inside the header."; }
      if (cl.name === "card-action") { cl.kind = "Part"; cl.description = "Action area at the top-right of the header."; }
      if (cl.name === "card-header") { cl.description = "Header container."; }
      if (cl.name === "card-content") { cl.description = "Main content area."; }
      if (cl.name === "card-footer") { cl.description = "Footer container."; }
      if (cl.name === "card-image") { cl.description = "Image/media area."; }
      if (cl.name === "card-cover") { cl.description = "Cover layout: image fills the card behind content."; }
    }
    c.cssVars = [];
    c.options = [];
  }
  if (c.name === "DataTable") {
    const hidden = new Set(["data-table-sentinel", "data-table-to-top"]);
    c.classes = (c.classes || []).filter((cl) => !hidden.has(cl.name));
    c.cssClasses = (c.cssClasses || []).filter((n) => !hidden.has(n));
    c.cssVars = (c.cssVars || []).filter((v) => !["--control-h"].includes(v.name));
  }
  if (c.name === "Accordion") {
    c.options = [];
    c.nestedOptions = {};
    c.dataAttributes = (c.dataAttributes || []).filter((a) => !["aria-expanded", "data-open", "data-value"].includes(a.name));
  }

  if (c.name === "MetricCard") {
    const hidden = new Set(["metric-card-accent", "metric-card-accent-bar", "metric-card-error"]);
    c.classes = (c.classes || []).filter((cl) => !hidden.has(cl.name));
    c.cssClasses = (c.cssClasses || []).filter((n) => !hidden.has(n));
    const hasSm = (c.classes || []).some((cl) => cl.name === "metric-card-sm");
    if (!hasSm) c.classes.push({ name: "metric-card-sm", description: "Compact size." });
    if (!(c.cssClasses || []).includes("metric-card-sm")) c.cssClasses.push("metric-card-sm");
    c.dataAttributes = (c.dataAttributes || []).filter((a) => !["data-icon", "data-action"].includes(a.name));
    c.cssVars = (c.cssVars || []).filter((v) => !["--change-color","--height","--width","--control-h"].includes(v.name));
  }
  if (c.name === "Combobox") {
    const internal = new Set(["combobox-check","combobox-chip","combobox-chip-label","combobox-chip-remove","combobox-chips","combobox-chips-input","combobox-clear","combobox-content","combobox-hint","combobox-input","combobox-selected-icon","combobox-list"]);
    c.classes = (c.classes || []).filter((cl) => !internal.has(cl.name) && cl.name !== "combobox-chips-secondary");
    c.cssClasses = (c.cssClasses || []).filter((name) => !internal.has(name) && name !== "combobox-chips-secondary");
    c.dataAttributes = (c.dataAttributes || []).filter((a) => !["aria-disabled","aria-invalid","aria-selected","data-clearable","data-highlighted","data-icon","data-open","data-placement"].includes(a.name));
    c.cssVars = (c.cssVars || []).filter((v) => v.name !== "--control-h");
  }
  if (c.name === "ToggleGroup") {
    c.dataAttributes = (c.dataAttributes || []).filter((a) => !["aria-pressed"].includes(a.name));
    c.cssVars = (c.cssVars || []).filter((v) => v.name !== "--control-h");
  }
  if (c.name === "Avatar") {
    c.cssVars = (c.cssVars || []).filter((v) => v.name !== "--size");
  }
  if (c.name === "Toast") {
    const internal = new Set(["toast-viewport","toast-content","toast-title","toast-description","toast-icon","toast-actions"]);
    c.classes = (c.classes || []).filter((cl) => !internal.has(cl.name));
    c.cssClasses = (c.cssClasses || []).filter((n) => !internal.has(n));
    c.dataAttributes = [];
    c.cssVars = [];
    c.options = (c.options || []).filter((o) => ["type","title","description","duration","actionProps"].includes(o.name));
    for (const o of c.options) {
      if (o.name === "type") { o.description = "Visual and semantic type of the toast."; o.defaultValue = '"default"'; }
      if (o.name === "title") { o.description = "Main toast text."; o.defaultValue = "-"; }
      if (o.name === "description") { o.description = "Secondary text shown below the title."; o.defaultValue = "-"; }
      if (o.name === "duration") { o.description = "Auto-dismiss time in ms. Use null to keep it visible until dismissed."; o.defaultValue = "5000"; }
      if (o.name === "actionProps") { o.description = "Optional action button shown in the toast."; o.defaultValue = "-"; o.type = "{ children?: string; onClick?: () => void }"; }
    }
  }
  if (c.name === "Card") {
    const hiddenClasses = new Set(["card-header-row", "card-header-text"]);
    c.classes = (c.classes || []).filter((cl) => !hiddenClasses.has(cl.name));
    c.cssClasses = (c.cssClasses || []).filter((n) => !hiddenClasses.has(n));
    for (const cl of c.classes || []) {
      if (cl.name === "card-compact") { cl.kind = "Variant"; cl.description = "Compact padding."; }
      if (cl.name === "card-spacious") { cl.kind = "Variant"; cl.description = "Spacious padding."; }
      if (cl.name === "card-interactive") { cl.kind = "State"; cl.description = "Adds hover/press feedback for clickable cards."; }
      if (cl.name === "card-footer-separated") { cl.kind = "Variant"; cl.description = "Shows a separator line above the footer."; }
      if (cl.name === "card-inset") { cl.kind = "Part"; cl.description = "Nested block using the opposite surface tone."; }
      if (cl.name === "card-title") { cl.kind = "Part"; cl.description = "Title inside the header."; }
      if (cl.name === "card-description") { cl.kind = "Part"; cl.description = "Description inside the header."; }
      if (cl.name === "card-action") { cl.kind = "Part"; cl.description = "Action area at the top-right of the header."; }
      if (cl.name === "card-header") { cl.description = "Header container."; }
      if (cl.name === "card-content") { cl.description = "Main content area."; }
      if (cl.name === "card-footer") { cl.description = "Footer container."; }
      if (cl.name === "card-image") { cl.description = "Image/media area."; }
      if (cl.name === "card-cover") { cl.description = "Cover layout: image fills the card behind content."; }
    }
    c.cssVars = [];
    c.options = [];
  }
  if (c.name === "DataTable") {
    const hidden = new Set(["data-table-sentinel", "data-table-to-top"]);
    c.classes = (c.classes || []).filter((cl) => !hidden.has(cl.name));
    c.cssClasses = (c.cssClasses || []).filter((n) => !hidden.has(n));
    c.cssVars = (c.cssVars || []).filter((v) => !["--control-h"].includes(v.name));
  }
  if (c.name === "Accordion") {
    c.options = [];
    c.nestedOptions = {};
    c.dataAttributes = (c.dataAttributes || []).filter((a) => !["aria-expanded", "data-open", "data-value"].includes(a.name));
  }

  if (c.name === "MetricCard") {
    const hidden = new Set(["metric-card-accent", "metric-card-accent-bar", "metric-card-error"]);
    c.classes = (c.classes || []).filter((cl) => !hidden.has(cl.name));
    c.cssClasses = (c.cssClasses || []).filter((n) => !hidden.has(n));
    const hasSm = (c.classes || []).some((cl) => cl.name === "metric-card-sm");
    if (!hasSm) c.classes.push({ name: "metric-card-sm", description: "Compact size." });
    if (!(c.cssClasses || []).includes("metric-card-sm")) c.cssClasses.push("metric-card-sm");
    c.dataAttributes = (c.dataAttributes || []).filter((a) => !["data-icon", "data-action"].includes(a.name));
    c.cssVars = (c.cssVars || []).filter((v) => !["--change-color","--height","--width","--control-h"].includes(v.name));
  }
  if (c.name === "Combobox") {
    const internal = new Set(["combobox-check","combobox-chip","combobox-chip-label","combobox-chip-remove","combobox-chips","combobox-chips-input","combobox-clear","combobox-content","combobox-hint","combobox-input","combobox-selected-icon","combobox-list"]);
    c.classes = (c.classes || []).filter((cl) => !internal.has(cl.name) && cl.name !== "combobox-chips-secondary");
    c.cssClasses = (c.cssClasses || []).filter((name) => !internal.has(name) && name !== "combobox-chips-secondary");
    c.dataAttributes = (c.dataAttributes || []).filter((a) => !["aria-disabled","aria-invalid","aria-selected","data-clearable","data-highlighted","data-icon","data-open","data-placement"].includes(a.name));
    c.cssVars = (c.cssVars || []).filter((v) => v.name !== "--control-h");
  }
  if (c.name === "ToggleGroup") {
    c.dataAttributes = (c.dataAttributes || []).filter((a) => !["aria-pressed"].includes(a.name));
    c.cssVars = (c.cssVars || []).filter((v) => v.name !== "--control-h");
  }
  if (c.name === "Avatar") {
    c.cssVars = (c.cssVars || []).filter((v) => v.name !== "--size");
  }
  if (c.name === "Toast") {
    const internal = new Set(["toast-viewport","toast-content","toast-title","toast-description","toast-icon","toast-actions"]);
    c.classes = (c.classes || []).filter((cl) => !internal.has(cl.name));
    c.cssClasses = (c.cssClasses || []).filter((n) => !internal.has(n));
    c.dataAttributes = [];
    c.cssVars = [];
    c.options = (c.options || []).filter((o) => ["type","title","description","duration","actionProps"].includes(o.name));
    for (const o of c.options) {
      if (o.name === "type") { o.description = "Visual and semantic type of the toast."; o.defaultValue = '"default"'; }
      if (o.name === "title") { o.description = "Main toast text."; o.defaultValue = "-"; }
      if (o.name === "description") { o.description = "Secondary text shown below the title."; o.defaultValue = "-"; }
      if (o.name === "duration") { o.description = "Auto-dismiss time in ms. Use null to keep it visible until dismissed."; o.defaultValue = "5000"; }
      if (o.name === "actionProps") { o.description = "Optional action button shown in the toast."; o.defaultValue = "-"; o.type = "{ children?: string; onClick?: () => void }"; }
    }
  }
  if (c.name === "Card") {
    const hiddenClasses = new Set(["card-header-row", "card-header-text"]);
    c.classes = (c.classes || []).filter((cl) => !hiddenClasses.has(cl.name));
    c.cssClasses = (c.cssClasses || []).filter((n) => !hiddenClasses.has(n));
    for (const cl of c.classes || []) {
      if (cl.name === "card-compact") { cl.kind = "Variant"; cl.description = "Compact padding."; }
      if (cl.name === "card-spacious") { cl.kind = "Variant"; cl.description = "Spacious padding."; }
      if (cl.name === "card-interactive") { cl.kind = "State"; cl.description = "Adds hover/press feedback for clickable cards."; }
      if (cl.name === "card-footer-separated") { cl.kind = "Variant"; cl.description = "Shows a separator line above the footer."; }
      if (cl.name === "card-inset") { cl.kind = "Part"; cl.description = "Nested block using the opposite surface tone."; }
      if (cl.name === "card-title") { cl.kind = "Part"; cl.description = "Title inside the header."; }
      if (cl.name === "card-description") { cl.kind = "Part"; cl.description = "Description inside the header."; }
      if (cl.name === "card-action") { cl.kind = "Part"; cl.description = "Action area at the top-right of the header."; }
      if (cl.name === "card-header") { cl.description = "Header container."; }
      if (cl.name === "card-content") { cl.description = "Main content area."; }
      if (cl.name === "card-footer") { cl.description = "Footer container."; }
      if (cl.name === "card-image") { cl.description = "Image/media area."; }
      if (cl.name === "card-cover") { cl.description = "Cover layout: image fills the card behind content."; }
    }
    c.cssVars = [];
    c.options = [];
  }
  if (c.name === "DataTable") {
    const hidden = new Set(["data-table-sentinel", "data-table-to-top"]);
    c.classes = (c.classes || []).filter((cl) => !hidden.has(cl.name));
    c.cssClasses = (c.cssClasses || []).filter((n) => !hidden.has(n));
    c.cssVars = (c.cssVars || []).filter((v) => !["--control-h"].includes(v.name));
  }
  if (c.name === "Accordion") {
    c.options = [];
    c.nestedOptions = {};
    c.dataAttributes = (c.dataAttributes || []).filter((a) => !["aria-expanded", "data-open", "data-value"].includes(a.name));
  }

  if (c.name === "MetricCard") {
    const hidden = new Set(["metric-card-accent", "metric-card-accent-bar", "metric-card-error"]);
    c.classes = (c.classes || []).filter((cl) => !hidden.has(cl.name));
    c.cssClasses = (c.cssClasses || []).filter((n) => !hidden.has(n));
    const hasSm = (c.classes || []).some((cl) => cl.name === "metric-card-sm");
    if (!hasSm) c.classes.push({ name: "metric-card-sm", description: "Compact size." });
    if (!(c.cssClasses || []).includes("metric-card-sm")) c.cssClasses.push("metric-card-sm");
    c.dataAttributes = (c.dataAttributes || []).filter((a) => !["data-icon", "data-action"].includes(a.name));
    c.cssVars = (c.cssVars || []).filter((v) => !["--change-color","--height","--width","--control-h"].includes(v.name));
  }
  if (c.name === "Combobox") {
    const internal = new Set(["combobox-check","combobox-chip","combobox-chip-label","combobox-chip-remove","combobox-chips","combobox-chips-input","combobox-clear","combobox-content","combobox-hint","combobox-input","combobox-selected-icon","combobox-list"]);
    c.classes = (c.classes || []).filter((cl) => !internal.has(cl.name) && cl.name !== "combobox-chips-secondary");
    c.cssClasses = (c.cssClasses || []).filter((name) => !internal.has(name) && name !== "combobox-chips-secondary");
    c.dataAttributes = (c.dataAttributes || []).filter((a) => !["aria-disabled","aria-invalid","aria-selected","data-clearable","data-highlighted","data-icon","data-open","data-placement"].includes(a.name));
    c.cssVars = (c.cssVars || []).filter((v) => v.name !== "--control-h");
  }
  if (c.name === "ToggleGroup") {
    c.dataAttributes = (c.dataAttributes || []).filter((a) => !["aria-pressed"].includes(a.name));
    c.cssVars = (c.cssVars || []).filter((v) => v.name !== "--control-h");
  }
  if (c.name === "Avatar") {
    c.cssVars = (c.cssVars || []).filter((v) => v.name !== "--size");
  }
  if (c.name === "Toast") {
    const internal = new Set(["toast-viewport","toast-content","toast-title","toast-description","toast-icon","toast-actions"]);
    c.classes = (c.classes || []).filter((cl) => !internal.has(cl.name));
    c.cssClasses = (c.cssClasses || []).filter((n) => !internal.has(n));
    c.dataAttributes = [];
    c.cssVars = [];
    c.options = (c.options || []).filter((o) => ["type","title","description","duration","actionProps"].includes(o.name));
    for (const o of c.options) {
      if (o.name === "type") { o.description = "Visual and semantic type of the toast."; o.defaultValue = '"default"'; }
      if (o.name === "title") { o.description = "Main toast text."; o.defaultValue = "-"; }
      if (o.name === "description") { o.description = "Secondary text shown below the title."; o.defaultValue = "-"; }
      if (o.name === "duration") { o.description = "Auto-dismiss time in ms. Use null to keep it visible until dismissed."; o.defaultValue = "5000"; }
      if (o.name === "actionProps") { o.description = "Optional action button shown in the toast."; o.defaultValue = "-"; o.type = "{ children?: string; onClick?: () => void }"; }
    }
  }
  if (c.name === "Card") {
    const hiddenClasses = new Set(["card-header-row", "card-header-text"]);
    c.classes = (c.classes || []).filter((cl) => !hiddenClasses.has(cl.name));
    c.cssClasses = (c.cssClasses || []).filter((n) => !hiddenClasses.has(n));
    for (const cl of c.classes || []) {
      if (cl.name === "card-compact") { cl.kind = "Variant"; cl.description = "Compact padding."; }
      if (cl.name === "card-spacious") { cl.kind = "Variant"; cl.description = "Spacious padding."; }
      if (cl.name === "card-interactive") { cl.kind = "State"; cl.description = "Adds hover/press feedback for clickable cards."; }
      if (cl.name === "card-footer-separated") { cl.kind = "Variant"; cl.description = "Shows a separator line above the footer."; }
      if (cl.name === "card-inset") { cl.kind = "Part"; cl.description = "Nested block using the opposite surface tone."; }
      if (cl.name === "card-title") { cl.kind = "Part"; cl.description = "Title inside the header."; }
      if (cl.name === "card-description") { cl.kind = "Part"; cl.description = "Description inside the header."; }
      if (cl.name === "card-action") { cl.kind = "Part"; cl.description = "Action area at the top-right of the header."; }
      if (cl.name === "card-header") { cl.description = "Header container."; }
      if (cl.name === "card-content") { cl.description = "Main content area."; }
      if (cl.name === "card-footer") { cl.description = "Footer container."; }
      if (cl.name === "card-image") { cl.description = "Image/media area."; }
      if (cl.name === "card-cover") { cl.description = "Cover layout: image fills the card behind content."; }
    }
    c.cssVars = [];
    c.options = [];
  }
  if (c.name === "DataTable") {
    const hidden = new Set(["data-table-sentinel", "data-table-to-top"]);
    c.classes = (c.classes || []).filter((cl) => !hidden.has(cl.name));
    c.cssClasses = (c.cssClasses || []).filter((n) => !hidden.has(n));
    c.cssVars = (c.cssVars || []).filter((v) => !["--control-h"].includes(v.name));
  }
  if (c.name === "Accordion") {
    c.options = [];
    c.nestedOptions = {};
    c.dataAttributes = (c.dataAttributes || []).filter((a) => !["aria-expanded", "data-open", "data-value"].includes(a.name));
  }

  if (c.name === "MetricCard") {
    const hidden = new Set(["metric-card-accent", "metric-card-accent-bar", "metric-card-error"]);
    c.classes = (c.classes || []).filter((cl) => !hidden.has(cl.name));
    c.cssClasses = (c.cssClasses || []).filter((n) => !hidden.has(n));
    const hasSm = (c.classes || []).some((cl) => cl.name === "metric-card-sm");
    if (!hasSm) c.classes.push({ name: "metric-card-sm", description: "Compact size." });
    if (!(c.cssClasses || []).includes("metric-card-sm")) c.cssClasses.push("metric-card-sm");
    c.dataAttributes = (c.dataAttributes || []).filter((a) => !["data-icon", "data-action"].includes(a.name));
    c.cssVars = (c.cssVars || []).filter((v) => !["--change-color","--height","--width","--control-h"].includes(v.name));
  }
}

const pkg = JSON.parse(readFileSync(resolve(ROOT, "package.json"), "utf8"));
mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, JSON.stringify({ version: pkg.version, components, tokens }, null, 2));
console.log(
  `build-api: wrote ${Object.keys(components).length} components, ${tokens.length} tokens -> apps/docs/src/api.json`,
);
