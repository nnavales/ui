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
        // Stories consume the modular TypeScript source directly.
        "ui-library": new URL("../src/index.ts", import.meta.url).pathname,
      },
    },
  }),
};

export default config;
