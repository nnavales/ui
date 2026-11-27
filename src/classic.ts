// Standalone browser build: one explicit global namespace for plain HTML.
// Prism, ECharts and SimpleBar are supplied as peer scripts by the bundle build.
import * as UI from "./internal/exports.js";
import { ScrollArea } from "./internal/exports.js";

(window as unknown as { UI: typeof UI }).UI = UI;

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => ScrollArea.init(), { once: true });
} else {
  ScrollArea.init();
}
