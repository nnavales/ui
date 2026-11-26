import "ui-library/bundle.css";

/** @type {import('storybook').Preview} */
const preview = {
  parameters: {
    layout: "padded",
  },
  globalTypes: {
    theme: {
      description: "Library theme",
      defaultValue: "dark",
      toolbar: {
        title: "Theme",
        icon: "sun",
        items: ["dark", "light"],
        dynamicTitle: true,
      },
    },
  },
  decorators: [
    (story, context) => {
      document.documentElement.dataset.theme = context.globals.theme;
      return story();
    },
  ],
};

export default preview;
