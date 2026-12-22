export default {
  slug: "code-inline",
  when: [
    `Use CodeInline to mark a command, file name, token, or short identifier in body text.`,
    `Use it for short inline fragments only.`,
  ],
  avoid: [
    `Do not use CodeInline for multiline snippets. Use CodeBlock instead.`,
    `Do not use it for emphasis or ordinary prose.`,
  ],
  minimal: {
    vanilla: `<p>Run <code class="code-inline">npm install ui-library</code> to add the package.</p>`,
    react: `import { CodeInline } from "ui-library/react";

<p>Run <CodeInline>npm install ui-library</CodeInline> to add the package.</p>`,
    svelte: `<script>
  import { CodeInline } from "ui-library/svelte";
</script>

<p>Run <CodeInline>npm install ui-library</CodeInline> to add the package.</p>`,
  },
  examples: {
    vanilla: [
      [`Token name`, `<p>Set <code class="code-inline">--u</code> to change the base scale.</p>`],
      [`File path`, `<p>Open <code class="code-inline">docs/RULES.md</code> for the full contract.</p>`],
    ],
    react: [
      [`Token name`, `import { CodeInline } from "ui-library/react";

<p>Set <CodeInline>--u</CodeInline> to change the base scale.</p>`],
      [`File path`, `import { CodeInline } from "ui-library/react";

<p>Open <CodeInline>docs/RULES.md</CodeInline> for the full contract.</p>`],
    ],
    svelte: [
      [`Token name`, `<script>
  import { CodeInline } from "ui-library/svelte";
</script>

<p>Set <CodeInline>--u</CodeInline> to change the base scale.</p>`],
      [`File path`, `<script>
  import { CodeInline } from "ui-library/svelte";
</script>

<p>Open <CodeInline>docs/RULES.md</CodeInline> for the full contract.</p>`],
    ],
  },
};
