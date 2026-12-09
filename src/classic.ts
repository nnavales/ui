// Standalone browser build: one explicit global namespace for plain HTML.
// Prism and ECharts are supplied as peer scripts by the bundle build.
import * as UI from "./internal/exports.js";

(window as unknown as { UI: typeof UI }).UI = UI;
