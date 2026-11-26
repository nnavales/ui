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
        // This commit publishes only a Classic JS bundle. Alias that declared
        // public specifier; CSS now resolves through exports to dist/.
        "ui-library/bundle.js": new URL("../dist/ui-library.js", import.meta.url).pathname,
      },
    },
  }),
};

export default config;
