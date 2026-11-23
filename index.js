/* Package entry point.
   Consumers with a bundler: import "your-ui-package".
   index.css imports styles/global.css (tokens, themes and base) plus every
   component stylesheet, so one import registers the whole library. */

import "./index.css";

export * from "./components/index.js";
