// Standalone browser build: one explicit global namespace for plain HTML.
// Prism, ECharts and SimpleBar are supplied as peer scripts by the bundle build.
import { UI } from "./internal/ui.js";
import { ScrollArea } from "./internal/exports.js";
window.UI = UI;
if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => ScrollArea.init(), { once: true });
}
else {
    ScrollArea.init();
}
