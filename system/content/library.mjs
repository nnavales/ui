export default {
  title: "@nnavales/ui",
  summary:
    "Accessible, responsive vanilla JavaScript and CSS component library with a centralized design system. No runtime dependencies. React and Svelte wrappers share the same engine.",
  imports: {
    vanilla: `import "@nnavales/ui/styles.css";
import { Dialog, Toast } from "@nnavales/ui";

Dialog.init(document);
Toast.show({ title: "Saved" });`,
    react: `import "@nnavales/ui/styles.css";
import { Button, Dialog, Select } from "@nnavales/ui/react";`,
    svelte: `<script lang="ts">
  import "@nnavales/ui/styles.css";
  import { Button, Dialog, Select } from "@nnavales/ui/svelte";
</script>`,
  },
  rules: [
    "Import one CSS entry once: `styles.css` for the full bundle, `core.css` for tokens and base only, or `pdf.css` for documents.",
    "Vanilla CSS-only components use classes directly. Components with behavior expose `init`, `of`, and `destroy`; call `Component.init(document)` after the markup exists.",
    "Use native HTML semantics and ARIA first. Use only the documented public classes, data attributes, and CSS variables.",
    "Use the `--u` scale and design tokens. Do not write literal sizes in component markup or CSS.",
    "Dark is the default theme. Set `data-theme=\"light\"` on `<html>` to opt into light.",
    "Sizes are per control: `sm` and `lg`, with default `md` and no class or prop value. Only components with a size option expose them.",
    "Components declare only `--width` and `--height` as local size overrides. Layout utilities use their own documented variables.",
    "React and Svelte wrappers keep the engine API. Events are `on*` callbacks, slots are `ReactNode` or Svelte `Snippet` values, and the class prop is `className` in React or `class` in Svelte.",
    "`Chart` and `CodeBlock` load optional peers. In vanilla pages, load `@nnavales/ui/echarts.js` or `@nnavales/ui/prism.js` before module code. `Mermaid` loads its renderer on demand.",
    "The API in each component page is generated from the frozen JSON contract. Treat it as the source of truth.",
  ],
  foundations: [
    "Color roles (semantic): `--bg` (page/background), `--foreground` (primary text), `--surface` (raised/card surface), `--muted-foreground` (secondary text), `--border` (borders/dividers), `--hover`/`--press` (interaction states), `--overlay`/`--shadow` (depth).",
    "Status/accent colors: `--info`, `--success`, `--warning`, `--destructive`, and accents `--accent-blue|green|red|yellow|orange|rose|sky|cyan|lilac`.",
    "Spacing/size scale: `--u` is the base unit; use spacing tokens (`--spacing-*`) and control tokens (`--control-height-*`, `--icon-size`). Avoid raw px/rem literals.",
    "Typography: `--font-sans`, `--font-mono`, text sizes `--text-xs|table|sm|md|lg|xl`, weights and leading tokens.",
    "Layout primitives: use `.stack` (vertical flow), `.cluster` (horizontal wrap), `.grid`, `.center` / `.page` patterns and documented `--page-width-*`/layout vars instead of ad-hoc layout CSS.",
    "Page building: start with semantic structure + layout primitives, place components with their documented classes/props, style with tokens/vars, and keep theme via `data-theme` on `<html>`.",
  ],
};
