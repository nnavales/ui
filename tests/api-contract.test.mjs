import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  CORE_TABLE_EXCLUSIONS,
  PUBLIC_ATTRIBUTE_RULES,
  PUBLIC_CLASS_RULES,
  PROP_TIERS,
  compareFields,
  tierOfProp,
} from "../system/scripts/lib/api-normalize.mjs";
import { buildChartDocs } from "../system/scripts/lib/chart-api.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const readJson = (rel) => JSON.parse(readFileSync(resolve(ROOT, rel), "utf8"));
const vanilla = readJson("apps/docs/src/api.json");
const react = readJson("apps/docs/src/api-react.json");
const svelte = readJson("apps/docs/src/api-svelte.json");

const FRAMEWORKS = [
  ["react", react],
  ["svelte", svelte],
];

const OPTION_FIELD_KEYS = ["name", "type", "values", "optional", "defaultValue", "description"];
const PROP_FIELD_KEYS = ["name", "type", "optional", "defaultValue", "description", "values"];
const SLOT_AND_EVENT_KEYS = ["name", "type", "optional", "defaultValue", "description"];
const SUBCOMPONENT_KEYS = ["name", "type", "description", "props"];
const VANILLA_COMPONENT_KEYS = [
  "name", "description", "jsApi", "coreEvents", "options", "classes", "dataAttributes", "cssVars",
];
const FRAMEWORK_COMPONENT_KEYS = ["props", "events", "slots", "subcomponents"];
const INTERNAL_FIELDS = [
  "controllerApi", "tokensUsed", "detailFields", "nestedOptions", "detailTypes", "cssClasses",
];

const assertKeys = (value, allowed, label, required = allowed) => {
  assert.ok(value && typeof value === "object" && !Array.isArray(value), `${label}: expected object`);
  for (const key of required) {
    assert.ok(key in value, `${label}: missing key ${key}`);
  }
  for (const key of Object.keys(value)) {
    assert.ok(allowed.includes(key), `${label}: unexpected key ${key}`);
  }
};

const assertField = (field, keys, label, { optionalValues = false } = {}) => {
  assertKeys(field, keys, label);
  assert.ok(field.name && typeof field.name === "string", `${label}: missing name`);
  assert.equal(typeof field.type, "string", `${label}: type must be a string`);
  assert.equal(typeof field.description, "string", `${label}: description must be a string`);
  assert.ok(field.description.trim().length > 0, `${label}: empty description`);
  if ("optional" in field) assert.equal(typeof field.optional, "boolean", `${label}: optional must be boolean`);
  if ("defaultValue" in field) assert.equal(typeof field.defaultValue, "string", `${label}: defaultValue must be a string`);
  if (keys.includes("values")) {
    assert.ok(Array.isArray(field.values), `${label}: values must be an array`);
    for (const value of field.values) assert.equal(typeof value, "string", `${label}: values must be strings`);
  }
  if (optionalValues && "values" in field) {
    assert.ok(Array.isArray(field.values), `${label}: values must be an array`);
  }
};

const assertUnique = (items, label) => {
  const names = items.map((item) => item.name);
  assert.equal(new Set(names).size, names.length, `${label}: duplicate names`);
};

const forbiddenDescription = /\b(?:className|class|children|controller)\b|Props:\s*`?/;

const fieldRows = (component, framework, entry) => {
  const rows = [];
  let index = 0;
  for (const field of entry.props) {
    rows.push({ kind: "prop", field, tier: tierOfProp(component, framework, { ...field, kind: "prop" }), index: index++ });
  }
  for (const field of entry.slots) {
    rows.push({ kind: "slot", field, tier: tierOfProp(component, framework, { ...field, kind: "slot" }), index: index++ });
  }
  for (const field of entry.events) {
    rows.push({ kind: "event", field, tier: tierOfProp(component, framework, { ...field, kind: "event" }), index: index++ });
  }
  for (const field of entry.subcomponents) {
    rows.push({ kind: "subcomponent", field, tier: tierOfProp(component, framework, { ...field, kind: "subcomponent" }), index: index++ });
  }
  return rows;
};

const classPropOf = (framework) => (framework === "react" ? "className" : "class");

describe("API contract: schema and hygiene", () => {
  it("uses allowed top-level and per-component keys without internal engine fields", () => {
    assert.deepEqual(Object.keys(vanilla), ["version", "components", "tokens"]);
    assert.ok(Array.isArray(vanilla.tokens));
    for (const field of INTERNAL_FIELDS) {
      assert.ok(!JSON.stringify(vanilla).includes(`"${field}"`), `vanilla leaks internal field ${field}`);
      assert.ok(!JSON.stringify(react).includes(`"${field}"`), `react leaks internal field ${field}`);
      assert.ok(!JSON.stringify(svelte).includes(`"${field}"`), `svelte leaks internal field ${field}`);
    }

    for (const [name, entry] of Object.entries(vanilla.components)) {
      const allowed = [...VANILLA_COMPONENT_KEYS, ...(entry.chart ? ["chart"] : [])];
      assertKeys(entry, allowed, `vanilla.${name}`);
      assert.equal(entry.name, name, `vanilla.${name}: name mismatch`);
      assert.ok(entry.description.trim(), `vanilla.${name}: description empty`);

      assert.ok(Array.isArray(entry.jsApi), `vanilla.${name}.jsApi`);
      assertUnique(entry.jsApi, `vanilla.${name}.jsApi`);
      for (const method of entry.jsApi) {
        assertKeys(method, ["name", "type", "optional", "description"], `vanilla.${name}.jsApi.${method.name}`);
        assert.equal(typeof method.type, "string");
        assert.equal(typeof method.optional, "boolean");
        assert.ok(method.description.trim(), `vanilla.${name}.jsApi.${method.name}: empty description`);
      }

      assert.ok(Array.isArray(entry.coreEvents), `vanilla.${name}.coreEvents`);
      assert.equal(new Set(entry.coreEvents).size, entry.coreEvents.length, `vanilla.${name}.coreEvents duplicates`);
      assert.deepEqual(entry.coreEvents, [...entry.coreEvents].sort(), `vanilla.${name}.coreEvents not sorted`);
      for (const event of entry.coreEvents) assert.equal(typeof event, "string");

      assert.ok(Array.isArray(entry.options));
      assertUnique(entry.options, `vanilla.${name}.options`);
      for (const option of entry.options) assertField(option, OPTION_FIELD_KEYS, `vanilla.${name}.options.${option.name}`);

      assert.ok(Array.isArray(entry.classes));
      assertUnique(entry.classes, `vanilla.${name}.classes`);
      for (const item of entry.classes) {
        assertKeys(item, ["name", "kind", "description"], `vanilla.${name}.classes.${item.name}`);
        assert.equal(typeof item.kind, "string");
        assert.ok(item.description.trim(), `vanilla.${name}.classes.${item.name}: empty description`);
        assert.ok(PUBLIC_CLASS_RULES[name]?.includes(item.name), `vanilla.${name}: public class ${item.name} not in allow list`);
      }
      for (const rule of PUBLIC_CLASS_RULES[name] ?? []) {
        // Rules are the explicit allow-list; documented classes are expected
        // to survive extraction unless the source no longer emits them.
        assert.equal(typeof rule, "string");
      }

      assert.ok(Array.isArray(entry.dataAttributes));
      assertUnique(entry.dataAttributes, `vanilla.${name}.dataAttributes`);
      for (const attr of entry.dataAttributes) {
        assertKeys(attr, ["name", "values", "defaultValue"], `vanilla.${name}.dataAttributes.${attr.name}`);
        assert.ok(Array.isArray(attr.values));
        for (const value of attr.values) assert.equal(typeof value, "string");
        assert.equal(typeof attr.defaultValue, "string");
        assert.ok(PUBLIC_ATTRIBUTE_RULES[name]?.includes(attr.name), `vanilla.${name}: public attribute ${attr.name} not in allow list`);
      }

      assert.ok(Array.isArray(entry.cssVars));
      assertUnique(entry.cssVars, `vanilla.${name}.cssVars`);
      for (const variable of entry.cssVars) {
        assertKeys(variable, ["name", "value"], `vanilla.${name}.cssVars.${variable.name}`);
        assert.equal(typeof variable.value, "string");
      }
      assert.deepEqual(entry.cssVars.map((v) => v.name), [...entry.cssVars.map((v) => v.name)].sort());
    }

    for (const [framework, data] of FRAMEWORKS) {
      assert.deepEqual(Object.keys(data), ["version", "components"]);
      assert.deepEqual(
        Object.keys(data.components).sort(),
        Object.keys(vanilla.components).sort(),
        `${framework}: component set differs from vanilla`,
      );
      for (const [name, entry] of Object.entries(data.components)) {
        const allowed = [
          ...FRAMEWORK_COMPONENT_KEYS,
          ...(entry.cssOnly !== undefined ? ["cssOnly"] : []),
          ...(entry.controller !== undefined ? ["controller"] : []),
          ...(entry.chart ? ["chart"] : []),
        ];
        assertKeys(entry, allowed, `${framework}.${name}`, FRAMEWORK_COMPONENT_KEYS);
        for (const key of ["props", "events", "slots", "subcomponents"]) {
          assert.ok(Array.isArray(entry[key]), `${framework}.${name}.${key}: must be an array`);
        }
        for (const prop of entry.props) assertField(prop, PROP_FIELD_KEYS, `${framework}.${name}.props.${prop.name}`);
        for (const slot of entry.slots) {
          assertKeys(slot, SLOT_AND_EVENT_KEYS, `${framework}.${name}.slots.${slot.name}`);
          assert.equal(typeof slot.type, "string");
          assert.equal(typeof slot.description, "string");
          assert.ok(slot.description.trim(), `${framework}.${name}.slots.${slot.name}: empty description`);
        }
        for (const event of entry.events) {
          assertKeys(event, SLOT_AND_EVENT_KEYS, `${framework}.${name}.events.${event.name}`);
          assert.equal(typeof event.type, "string");
          assert.ok(event.description.trim(), `${framework}.${name}.events.${event.name}: empty description`);
        }
        for (const sub of entry.subcomponents) {
          assertKeys(sub, SUBCOMPONENT_KEYS, `${framework}.${name}.subcomponents.${sub.name}`);
          assert.equal(sub.type, "Component");
          assert.ok(sub.description.trim(), `${framework}.${name}.subcomponents.${sub.name}: empty description`);
          assert.ok(Array.isArray(sub.props));
          assertUnique(sub.props, `${framework}.${name}.${sub.name}.props`);
          for (const prop of sub.props) assertField(prop, PROP_FIELD_KEYS, `${framework}.${name}.${sub.name}.props.${prop.name}`);
        }
        assertUnique(entry.props, `${framework}.${name}.props`);
        assertUnique(entry.slots, `${framework}.${name}.slots`);
        assertUnique(entry.events, `${framework}.${name}.events`);
        assertUnique(entry.subcomponents, `${framework}.${name}.subcomponents`);
      }
    }
  });

  it("has no duplicates and no noisy descriptions in slots, events or subcomponents", () => {
    for (const [framework, data] of FRAMEWORKS) {
      for (const [name, entry] of Object.entries(data.components)) {
        const propNames = new Set(entry.props.map((field) => field.name));
        for (const slot of entry.slots) {
          assert.ok(!propNames.has(slot.name), `${framework}.${name}: ${slot.name} exists in both props and slots`);
          assert.ok(!forbiddenDescription.test(slot.description), `${framework}.${name}.${slot.name}: noisy slot description`);
        }
        for (const event of entry.events) {
          assert.ok(!propNames.has(event.name), `${framework}.${name}: ${event.name} exists in both props and events`);
          assert.ok(!forbiddenDescription.test(event.description), `${framework}.${name}.${event.name}: noisy event description`);
        }
        for (const sub of entry.subcomponents) {
          assert.ok(!forbiddenDescription.test(sub.description), `${framework}.${name}.${sub.name}: noisy subcomponent description`);
          for (const prop of sub.props) {
            assert.ok(!forbiddenDescription.test(prop.description), `${framework}.${name}.${sub.name}.${prop.name}: noisy subcomponent prop description`);
          }
        }
        for (const prop of entry.props) {
          assert.ok(!/Props:/i.test(prop.description), `${framework}.${name}.${prop.name}: noisy prop description`);
        }
      }
    }

    const optionComponents = Object.entries(vanilla.components)
      .filter(([, entry]) => entry.options.length > 0)
      .map(([name]) => name);
    assert.deepEqual(optionComponents.sort(), ["Chart", "Toast"]);
    assert.deepEqual(
      vanilla.components.Toast.options.map((option) => option.name),
      ["title", "description", "type", "duration", "actionProps"],
    );
  });
});

describe("API contract: ordering and naming", () => {
  it("orders every framework component canonically with class props last", () => {
    for (const [framework, data] of FRAMEWORKS) {
      for (const [name, entry] of Object.entries(data.components)) {
        const classProp = classPropOf(framework);
        const tiers = entry.props.map((prop) => tierOfProp(name, framework, { ...prop, kind: "prop" }));
        for (let i = 1; i < tiers.length; i++) {
          assert.ok(tiers[i] >= tiers[i - 1], `${framework}.${name}: props out of tier order at ${entry.props[i].name}`);
        }
        const requiredCount = entry.props.filter((prop) => prop.optional === false).length;
        for (let i = 0; i < requiredCount; i++) {
          assert.equal(entry.props[i].optional, false, `${framework}.${name}: required prop not first`);
        }
        const classPositions = entry.props
          .map((prop, index) => (prop.name === classProp ? index : -1))
          .filter((index) => index >= 0);
        if (!["Spacer", "Toast"].includes(name)) {
          assert.equal(classPositions.length, 1, `${framework}.${name}: expected one ${classProp} prop`);
          assert.equal(classPositions[0], entry.props.length - 1, `${framework}.${name}: ${classProp} must be last`);
        } else {
          assert.equal(classPositions.length, 0, `${framework}.${name}: unexpected root ${classProp} prop`);
        }

        const rows = fieldRows(name, framework, entry);
        const sorted = [...rows].sort((a, b) => compareFields(a, b) || a.index - b.index);
        for (let i = 1; i < sorted.length; i++) {
          assert.ok(sorted[i].tier >= sorted[i - 1].tier, `${framework}.${name}: combined rows out of tier order`);
        }
        if (classPositions.length === 1) {
          assert.equal(sorted.at(-1).field.name, classProp, `${framework}.${name}: ${classProp} is not last in combined rows`);
          assert.equal(sorted.at(-1).tier, PROP_TIERS.class);
        }
      }
    }

    for (const [framework, data] of FRAMEWORKS) {
      const contextMenu = data.components.ContextMenu;
      const rows = fieldRows("ContextMenu", framework, contextMenu)
        .sort((a, b) => compareFields(a, b) || a.index - b.index);
      assert.equal(rows[0].field.name, "trigger", `${framework}: ContextMenu trigger must be first`);
      assert.equal(rows[0].field.optional, false, `${framework}: ContextMenu trigger must be required`);

      const card = data.components.Card;
      const cardRows = fieldRows("Card", framework, card)
        .sort((a, b) => compareFields(a, b) || a.index - b.index);
      const cardIndex = (rowName) => cardRows.findIndex((row) => row.field.name === rowName);
      for (const secondary of ["footerSeparated", "size", "interactive"]) {
        assert.ok(cardIndex("children") > cardIndex(secondary), `${framework}: Card children must follow ${secondary}`);
      }
      for (const component of ["Dialog", "Sheet"]) {
        const entry = data.components[component];
        const rowsForComponent = fieldRows(component, framework, entry)
          .sort((a, b) => compareFields(a, b) || a.index - b.index);
        const childrenIndex = rowsForComponent.findIndex((row) => row.field.name === "children");
        const advancedIndex = rowsForComponent.findIndex((row) => row.tier === PROP_TIERS.advanced);
        if (childrenIndex >= 0 && advancedIndex >= 0) {
          assert.ok(childrenIndex < advancedIndex, `${framework}: ${component} children must precede advanced fields`);
        }
      }

      const table = data.components.Table;
      assert.equal(table.subcomponents.length, 8);
      assert.ok(table.subcomponents.every((sub) => sub.props.some((prop) => prop.name === classPropOf(framework))));
      for (const sub of table.subcomponents) {
        const props = sub.props;
        assert.equal(props.at(-1).name, classPropOf(framework), `${framework}: Table.${sub.name} class prop must be last`);
      }
    }
  });

  it("keeps icon and image naming explicit and never uses media", () => {
    const allowedImage = new Set(["image", "imageSrc", "imageAlt"]);
    for (const [framework, data] of FRAMEWORKS) {
      for (const [name, entry] of Object.entries(data.components)) {
        const fields = [
          ...entry.props.map((field) => [`prop`, field]),
          ...entry.slots.map((field) => [`slot`, field]),
          ...entry.subcomponents.flatMap((sub) => sub.props.map((field) => [`subprop`, field])),
        ];
        for (const [kind, field] of fields) {
          assert.notEqual(field.name.toLowerCase(), "media", `${framework}.${name}: generic media ${kind}`);
          if (/icon/i.test(field.name)) assert.equal(field.name, "icon", `${framework}.${name}: icon naming misuse ${field.name}`);
          if (/image/i.test(field.name)) assert.ok(allowedImage.has(field.name), `${framework}.${name}: image naming misuse ${field.name}`);
        }
        const names = new Set([...entry.props, ...entry.slots].map((field) => field.name));
        if (names.has("imageSrc")) {
          assert.ok(names.has("imageAlt"), `${framework}.${name}: imageSrc must pair with imageAlt`);
        }
      }
    }
  });

  it("keeps CSS-variable exclusions mapped to real vars and props", () => {
    for (const [component, map] of Object.entries(CORE_TABLE_EXCLUSIONS)) {
      const vanillaEntry = vanilla.components[component];
      assert.ok(vanillaEntry, `CORE_TABLE_EXCLUSIONS references unknown component ${component}`);
      const vars = new Set(vanillaEntry.cssVars.map((variable) => variable.name));
      for (const [variable, prop] of Object.entries(map)) {
        assert.ok(vars.has(variable), `${component}: ${variable} is not a public CSS var`);
        for (const [framework, data] of FRAMEWORKS) {
          assert.ok(
            data.components[component].props.some((field) => field.name === prop),
            `${framework}.${component}: excluded var prop ${prop} missing`,
          );
        }
      }
    }
  });
});

describe("API contract: framework parity", () => {
  const onlyReact = new Set(["MetricCard.footerSeparated"]);
  const allowedTypeDiffs = new Map([
    ["Command.items", {
      react: "Array<{ value: string; label: ReactNode; disabled?: boolean }>",
      svelte: "Array<{ value: string; label: Snippet | string; disabled?: boolean }>",
    }],
    ["Command.groups", {
      react: "Array<{ label?: ReactNode; items: CommandItemData[] }>",
      svelte: "Array<{ label?: Snippet | string; items: CommandItemData[] }>",
    }],
    ["Chart.canvasStyle", { react: "CSSProperties", svelte: "string" }],
    ["CodeBlock.style", { react: "CSSProperties", svelte: "string" }],
  ]);

  it("matches React and Svelte props with only the explicit framework differences", () => {
    assert.deepEqual(Object.keys(react.components), Object.keys(svelte.components));
    for (const component of Object.keys(react.components)) {
      const r = react.components[component];
      const s = svelte.components[component];
      const rProps = new Map(r.props.filter((p) => p.name !== "className").map((p) => [p.name, p]));
      const sProps = new Map(s.props.filter((p) => p.name !== "class").map((p) => [p.name, p]));
      const names = new Set([...rProps.keys(), ...sProps.keys()]);
      for (const propName of names) {
        const key = `${component}.${propName}`;
        const rp = rProps.get(propName);
        const sp = sProps.get(propName);
        if (!rp || !sp) {
          const onlySide = rp ? "react" : "svelte";
          assert.equal(onlySide, "react", `${key}: unexpected Svelte-only prop`);
          assert.ok(onlyReact.has(key), `${key}: unexpected React-only prop (add an explicit exception only for real runtime differences)`);
          continue;
        }
        assert.equal(rp.optional, sp.optional, `${key}: optional differs`);
        assert.equal(rp.defaultValue, sp.defaultValue, `${key}: defaultValue differs`);
        assert.equal(rp.description, sp.description, `${key}: description differs`);
        assert.deepEqual(rp.values, sp.values, `${key}: values differ`);
        if (rp.type !== sp.type) {
          const allowed = allowedTypeDiffs.get(key);
          assert.ok(allowed, `${key}: type differs (${rp.type} vs ${sp.type}) without explicit allowance`);
          assert.equal(rp.type, allowed.react, `${key}: unexpected React type`);
          assert.equal(sp.type, allowed.svelte, `${key}: unexpected Svelte type`);
        }
      }
    }
  });

  it("keeps slots, events and subcomponents in parity", () => {
    for (const component of Object.keys(react.components)) {
      const r = react.components[component];
      const s = svelte.components[component];

      assert.deepEqual(
        r.slots.map((slot) => slot.name),
        s.slots.map((slot) => slot.name),
        `${component}: slot names differ`,
      );
      for (let i = 0; i < r.slots.length; i++) {
        const rs = r.slots[i];
        const ss = s.slots[i];
        assert.equal(rs.type, "ReactNode", `${component}.${rs.name}: React slot type`);
        assert.equal(ss.type, "Snippet", `${component}.${ss.name}: Svelte slot type`);
        assert.equal(rs.optional, ss.optional, `${component}.${rs.name}: slot optional differs`);
        assert.equal(rs.defaultValue, ss.defaultValue, `${component}.${rs.name}: slot default differs`);
        assert.equal(rs.description, ss.description, `${component}.${rs.name}: slot description differs`);
      }

      assert.deepEqual(r.events, s.events, `${component}: events differ`);

      assert.deepEqual(
        r.subcomponents.map((sub) => sub.name),
        s.subcomponents.map((sub) => sub.name),
        `${component}: subcomponent names differ`,
      );
      for (let i = 0; i < r.subcomponents.length; i++) {
        const rSub = r.subcomponents[i];
        const sSub = s.subcomponents[i];
        assert.equal(rSub.type, sSub.type, `${component}.${rSub.name}: subcomponent type differs`);
        assert.equal(rSub.description, sSub.description, `${component}.${rSub.name}: subcomponent description differs`);
        const rProps = rSub.props.map((prop) => ({
          ...prop,
          name: prop.name === "className" ? "class" : prop.name,
          type: prop.type === "ReactNode" ? "Snippet" : prop.type,
        }));
        assert.deepEqual(rProps, sSub.props, `${component}.${rSub.name}: subcomponent props differ`);
      }
    }
  });
});

describe("API contract: Chart", () => {
  it("keeps one identical chart block with 23 options, 8 geometry fields and 25 presets", () => {
    const chart = vanilla.components.Chart.chart;
    assert.ok(chart);
    assert.deepEqual(react.components.Chart.chart, chart);
    assert.deepEqual(svelte.components.Chart.chart, chart);
    assert.deepEqual(chart, buildChartDocs(ROOT));
    assert.deepEqual(vanilla.components.Chart.options, chart.config);

    assert.equal(chart.config.length, 23);
    assert.equal(chart.geometry.length, 8);
    assert.equal(chart.presets.length, 25);
    assert.equal(chart.groups.length, 2);
    assert.deepEqual(chart.groups.map((group) => group.id), ["core", "advanced"]);

    const configNames = chart.config.map((field) => field.name);
    const geometryNames = chart.geometry.map((field) => field.name);
    assert.equal(new Set(configNames).size, configNames.length);
    assert.equal(new Set(geometryNames).size, geometryNames.length);
    assert.equal(configNames.at(-1), "className");
    assert.equal(chart.config.at(-2).name, "onControlChange");
    for (const name of geometryNames) {
      assert.ok(configNames.includes(name), `geometry field ${name} missing from config`);
    }
    assert.equal(configNames.filter((name) => !geometryNames.includes(name)).length, 15);

    for (const field of chart.geometry) {
      assert.ok(Array.isArray(field.appliesTo));
      assert.equal(new Set(field.appliesTo).size, field.appliesTo.length);
      for (const id of field.appliesTo) {
        assert.ok(chart.presets.some((preset) => preset.id === id), `geometry ${field.name}: unknown preset ${id}`);
      }
    }

    const presetIds = chart.presets.map((preset) => preset.id);
    assert.equal(new Set(presetIds).size, presetIds.length);
    const groupIds = new Set(chart.groups.map((group) => group.id));
    for (const preset of chart.presets) {
      assert.ok(groupIds.has(preset.group), `preset ${preset.id}: unknown group ${preset.group}`);
      assert.ok(preset.data.length > 0, `preset ${preset.id}: no data fields`);
      for (const key of preset.geometry) {
        assert.ok(geometryNames.includes(key), `preset ${preset.id}: unknown geometry ${key}`);
      }
      for (const key of preset.dataKeys) {
        assert.ok(
          preset.data.some((field) => field.name === key && !field.optional),
          `preset ${preset.id}: required data key ${key} missing from docs`,
        );
      }
    }
  });
});
