// Document-only browser build: the `window.UI` subset a Doc page
// needs, paired with `@nnavales/ui/pdf.css`. Prism, ECharts and Pele
// stay sibling peers, loaded on first use exactly as in the full
// bundle.
import { AmbientBackground } from "./components/ambient-background/ambient-background.js";
import { Chart } from "./components/chart/chart.js";
import { CodeBlock } from "./components/code-block/code-block.js";
import { Doc } from "./components/doc/doc.js";
import { Mermaid } from "./components/mermaid/mermaid.js";

const UI = { AmbientBackground, Chart, CodeBlock, Doc, Mermaid };

(window as unknown as { UI: typeof UI }).UI = UI;
