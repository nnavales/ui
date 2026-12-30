import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { ROOT, launchBrowser } from "./helpers/docs-demo.mjs";
import { CLASS_TABLE_EXEMPTIONS, CORE_TABLE_EXCLUSIONS } from "../system/scripts/lib/api-normalize.mjs";

const api = JSON.parse(readFileSync(resolve(ROOT, "apps/docs/src/api.json"), "utf8"));
const chartDocs = api.components.Chart.chart;
const GEOMETRY_NAMES = chartDocs.geometry.map((field) => field.name);
const SAMPLE = ["Button", "Card", "Stack", "Grid", "Carousel", "CodeBlock", "ContextMenu", "Table", "Header", "Chart"];
const WITH_CHILDREN = new Set(["Button", "Card", "Stack", "Grid", "Carousel", "ContextMenu", "Header", "Table"]);
const INTERNAL_TEXT = [
  "controllerApi",
  "tokensUsed",
  "detailFields",
  "nestedOptions",
  "detailTypes",
  "cssClasses",
  "chart-card-canvas",
  "chart-chrome",
  "--icon-size",
  "Props: `",
];

const slugify = (value) =>
  value
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1-$2")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-");

const collectApi = (page) =>
  page.evaluate(() => {
    const section = document.querySelector("section:has(#api)");
    if (!section) return null;
    const groups = [...section.querySelectorAll("h3.heading-3")].map((heading) => {
      const stack = heading.parentElement;
      const tables = [...stack.querySelectorAll("table")].map((table) => ({
        head: [...table.querySelectorAll("thead th")].map((cell) => cell.textContent.trim()),
        rows: [...table.querySelectorAll("tbody tr")].map((row) => {
          const cells = [...row.querySelectorAll("td")].map((cell) => cell.textContent.trim());
          return cells;
        }),
      }));
      return { title: heading.textContent.trim(), tables };
    });
    const h2s = [...section.querySelectorAll("h2")].map((node) => node.textContent.trim());
    return { text: section.textContent, groups, h2s };
  });

describe("docs API render: normalized contract in the browser", () => {
  let browser;
  before(async () => {
    browser = await launchBrowser();
  });
  after(async () => {
    await browser.close();
  });

  it("renders canonical API tables for representative components in all three frameworks", async () => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(`pageerror: ${error.message}`));
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(`console.error: ${message.text()}`);
    });
    const base = `file://${resolve(ROOT, "apps/docs/dist/index.html")}`;
    try {
      for (const fw of ["vanilla", "react", "svelte"]) {
        for (const name of SAMPLE) {
          const slug = slugify(name);
          const url = fw === "vanilla" ? `${base}?page=${slug}` : `${base}?page=${slug}&fw=${fw}`;
          await page.goto(url, { waitUntil: "domcontentloaded" });
          await page.waitForFunction(
            (expectedFw) => {
              const overview = document.querySelector("#generic-overview");
              return overview?.getAttribute("data-fw-mounted") === expectedFw;
            },
            fw,
            { timeout: 10000 },
          );
          const data = await collectApi(page);
          assert.ok(data, `${name} (${fw}): API section missing`);
          assert.deepEqual(data.h2s, ["API"], `${name} (${fw}): API heading repeated or wrong`);
          for (const needle of INTERNAL_TEXT) {
            assert.ok(!data.text.includes(needle), `${name} (${fw}): leaks internal text ${needle}`);
          }
          assert.ok(!/Props:\s*`/.test(data.text), `${name} (${fw}): leaks Props list description`);

          const groupTitles = data.groups.map((group) => group.title);
          assert.equal(new Set(groupTitles).size, groupTitles.length, `${name} (${fw}): duplicate API group titles`);

          const allRows = data.groups.flatMap((group) => group.tables.flatMap((table) => table.rows));
          const childrenRows = allRows.filter((cells) => cells[0] === "children");
          assert.equal(
            childrenRows.length,
            fw !== "vanilla" && WITH_CHILDREN.has(name) ? 1 : 0,
            `${name} (${fw}): children should appear exactly once when supported`,
          );

          // Every rendered props/events table has unique row names.
          for (const group of data.groups) {
            if (!["Props", "Advanced props and events"].includes(group.title)) continue;
            for (const table of group.tables) {
              const names = table.rows.map((cells) => cells[0].replace(/\s+required$/, ""));
              assert.equal(new Set(names).size, names.length, `${name} (${fw}): duplicate ${group.title} rows`);
            }
          }

          const classProp = fw === "react" ? "className" : "class";
          if (name === "Header" && fw !== "vanilla") {
            const subGroup = data.groups.find((group) => group.title === "Children and subcomponents");
            assert.ok(subGroup, `${fw}: Header subcomponents group missing`);
            assert.equal(subGroup.tables.length, 5, `${fw}: Header should render 5 subcomponents`);
            for (const table of subGroup.tables) {
              assert.equal(table.rows.at(-1)[0], classProp, `${fw}: Header subcomponent ${classProp} must be last`);
            }
          } else if (name === "Table") {
            if (fw !== "vanilla") {
              const subGroup = data.groups.find((group) => group.title === "Children and subcomponents");
              assert.ok(subGroup, `${fw}: Table subcomponents group missing`);
              assert.equal(subGroup.tables.length, 8, `${fw}: Table should render 8 subcomponents`);
              for (const table of subGroup.tables) {
                assert.equal(table.rows.at(-1)[0], classProp, `${fw}: Table subcomponent ${classProp} must be last`);
              }
            }
          } else if (name === "Chart") {
            const options = data.groups.find((group) => group.title === "Chart options");
            assert.ok(options, `${fw}: Chart options missing`);
            const optionRows = options.tables[0].rows.map((cells) => cells[0]);
            assert.equal(optionRows.at(-1), "className", `${fw}: Chart options className must be last`);
            for (const geometry of GEOMETRY_NAMES) {
              assert.ok(!optionRows.includes(geometry), `${fw}: geometry ${geometry} duplicated in Chart options`);
            }
            const geometry = data.groups.find((group) => group.title === "Geometry options");
            assert.ok(geometry, `${fw}: Geometry options missing`);
            assert.deepEqual(geometry.tables[0].rows.map((cells) => cells[0]), GEOMETRY_NAMES);

            const presetGroups = ["Core presets", "Advanced presets"].map((title) =>
              data.groups.find((group) => group.title === title),
            );
            for (const presetGroup of presetGroups) assert.ok(presetGroup, `${fw}: preset section missing`);
            assert.equal(
              presetGroups[0].tables[0].rows.length,
              chartDocs.presets.filter((preset) => preset.group === "core").length,
              `${fw}: Core presets count`,
            );
            assert.equal(
              presetGroups[1].tables[0].rows.length,
              chartDocs.presets.filter((preset) => preset.group === "advanced").length,
              `${fw}: Advanced presets count`,
            );

            const expectedOrder = fw === "vanilla"
              ? ["Chart options", "Geometry options", "Core presets", "Advanced presets"]
              : ["Props", "Chart options", "Geometry options", "Core presets", "Advanced presets"];
            const positions = expectedOrder.map((title) => {
              const matches = groupTitles.filter((candidate) => candidate === title);
              assert.equal(matches.length, 1, `${fw}: expected one ${title} section`);
              return groupTitles.indexOf(title);
            });
            for (let i = 1; i < positions.length; i++) {
              assert.ok(positions[i] > positions[i - 1], `${fw}: Chart sections out of order`);
            }
            if (fw !== "vanilla") {
              const props = data.groups.find((group) => group.title === "Props");
              assert.ok(props, `${fw}: Chart wrapper props missing`);
              assert.equal(props.tables[0].rows.at(-1)[0], classProp, `${fw}: wrapper ${classProp} last`);
            }
          } else if (fw !== "vanilla") {
            const propGroups = data.groups.filter((group) =>
              ["Props", "Advanced props and events"].includes(group.title),
            );
            assert.ok(propGroups.length > 0, `${fw}: ${name} props table missing`);
            const lastGroup = propGroups.at(-1);
            const lastTable = lastGroup.tables.at(-1);
            assert.equal(
              lastTable.rows.at(-1)[0],
              classProp,
              `${name} (${fw}): ${classProp} must be the last API row`,
            );
          }

          if (name === "ContextMenu" && fw !== "vanilla") {
            const props = data.groups.find((group) => group.title === "Props");
            const firstRow = props.tables[0].rows[0][0];
            assert.match(firstRow, /^trigger\b/, `${fw}: ContextMenu trigger must be first`);
            assert.match(firstRow, /\brequired\b/, `${fw}: ContextMenu trigger must be required`);
            assert.ok(
              data.groups.some((group) => group.title === "Children and subcomponents"),
              `${fw}: ContextMenu subcomponents group missing`,
            );
          }

          // Base tables are rendered in every framework with the same rules;
          // React and Svelte omit CSS variables covered by framework props.
          const vanilla = api.components[name];
          const expectedClasses = vanilla.classes.map((item) => `.${item.name}`);
          const classesGroup = data.groups.find((group) => group.title === "CSS classes");
          if (CLASS_TABLE_EXEMPTIONS.has(name) && fw !== "vanilla") {
            assert.ok(!classesGroup, `${name} (${fw}): unexpected CSS classes table`);
          } else {
            assert.ok(classesGroup, `${name} (${fw}): CSS classes table missing`);
            assert.deepEqual(
              classesGroup.tables[0].rows.map((cells) => cells[0]),
              expectedClasses,
              `${name} (${fw}): CSS classes rows`,
            );
          }

          const expectedAttrs = vanilla.dataAttributes.map((attr) => attr.name);
          const attrsGroup = data.groups.find((group) => group.title === "Data attributes");
          if (expectedAttrs.length) {
            assert.ok(attrsGroup, `${name} (${fw}): data attributes table missing`);
            assert.deepEqual(
              attrsGroup.tables[0].rows.map((cells) => cells[0]),
              expectedAttrs,
              `${name} (${fw}): data attributes rows`,
            );
          } else {
            assert.ok(!attrsGroup, `${name} (${fw}): unexpected data attributes table`);
          }

          const excluded = fw === "vanilla" ? {} : CORE_TABLE_EXCLUSIONS[name] ?? {};
          const expectedVars = vanilla.cssVars
            .map((variable) => variable.name)
            .filter((variable) => !(variable in excluded));
          const varsGroup = data.groups.find((group) => group.title === "CSS variables");
          if (expectedVars.length) {
            assert.ok(varsGroup, `${name} (${fw}): CSS variables table missing`);
            assert.deepEqual(
              varsGroup.tables[0].rows.map((cells) => cells[0]),
              expectedVars,
              `${name} (${fw}): CSS variables rows`,
            );
          } else {
            assert.ok(!varsGroup, `${name} (${fw}): unexpected CSS variables table`);
          }
        }
      }
      assert.deepEqual(
        errors.filter((error) => !error.includes("favicon")),
        [],
        `Unexpected browser errors:\n${errors.join("\n")}`,
      );
    } finally {
      await context.close();
    }
  });
});
