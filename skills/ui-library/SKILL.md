---
name: ui-library
description: Build web and desktop UI with the local @nnavales/ui design system (Vanilla, React, Svelte). Use when creating pages, screens, components, forms, dashboards, or app UI with @nnavales/ui, or when the user asks how to use a @nnavales/ui component.
---

# UI Library (Web/Desktop)

Use this skill to build interfaces with `@nnavales/ui` without requiring prior knowledge of the component API.

## Source of truth

Read these files before inventing props or markup:

1. `llms.txt` (index, imports, global rules).
2. `components/<slug>.md` for the exact component.
3. `recipes/<slug>.md` for common compositions.

Resolve them in this order:
- `context/` next to this skill (created by `ui skills install`, for portable installs).
- Repository/package root: `llms.txt`, `docs/components/<slug>.md`, `docs/recipes/<slug>.md` (when using this repo or an installed `@nnavales/ui` package).
- Installed package: `node_modules/@nnavales/ui/llms.txt` and `node_modules/@nnavales/ui/docs/...`.

## Catalog

- Index/rules/foundations: `llms.txt` (imports, global rules, tokens/page-building foundations, component index, recipes).
- Component API: `components/<slug>.md` (or `docs/components/<slug>.md`).
- Recipes/compositions: `recipes/<slug>.md` (or `docs/recipes/<slug>.md`).

## Workflow

1. Identify the framework: `react`, `svelte`, or `vanilla`. If unclear, ask one question.
2. **Discover**: read `llms.txt` and pick the smallest set of components/recipes that solve the request.
3. **Read**: open the relevant component/recipe markdown files.
4. **Implement**: use only documented public API (props, classes, data attributes, CSS vars).
5. **Deliver**: complete copy-paste code with imports and required CSS import/init.

## Rules

- Import CSS once: `import "@nnavales/ui/styles.css";` (or `core.css` / `pdf.css` only when appropriate).
- Vanilla components with behavior need init after markup exists: `Component.init(document)`.
- Prefer documented recipes for composition (forms, dialogs, sidebar layout, table actions).
- Use design tokens/`--u` scale; do not invent literal sizes or undocumented classes.
- Do not expose or use internal icon APIs; use documented icon/image props.
- React/Svelte wrappers are thin wrappers over the vanilla core; keep the same component concept.

## Output

Return:
- framework chosen,
- files to create/change,
- complete code,
- any required init/peer dependency note (ECharts, Mermaid, Prism load on demand when used).
