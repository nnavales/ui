/** @type {import('storybook').StorybookConfig} */
const config = {
  stories: ["../stories/**/*.stories.js"],
  framework: {
    name: "@storybook/html-vite",
    options: {},
  },
  staticDirs: ["../dist"],
  viteFinal: (config) => ({
    ...config,
    resolve: {
      ...config.resolve,
      alias: {
        ...config.resolve?.alias,
        // These are the package's declared public subpaths. At this commit the
        // manifest points at files that were moved under src/, so alias only
        // these two specifiers; stories never import internals.
        "ui-library/bundle.css": new URL("../src/styles/bundle.css", import.meta.url).pathname,
        "ui-library/bundle.js": new URL("../dist/ui-library.js", import.meta.url).pathname,
      },
    },
  }),
};

export default config;
