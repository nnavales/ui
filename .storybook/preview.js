import "../dist/ui-library.css";
import { ScrollArea } from "ui-library";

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
      const result = story();
      // Stories render after DOMContentLoaded; wire passive scrollbars after
      // the canvas is in the document, like the classic entry does at load.
      setTimeout(() => ScrollArea.init(document), 0);
      return result;
    },
  ],
};

export default preview;
