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
    vanilla: `<p>Run <code class="code-inline">npm install @nnavales/ui</code> to add the package.</p>`,
    react: `import { CodeInline } from "@nnavales/ui/react";

<p>Run <CodeInline>npm install @nnavales/ui</CodeInline> to add the package.</p>`,
    svelte: `<script>
  import { CodeInline } from "@nnavales/ui/svelte";
</script>

<p>Run <CodeInline>npm install @nnavales/ui</CodeInline> to add the package.</p>`,
  },
  examples: {
    vanilla: [
      [`Token name`, `<p>Set <code class="code-inline">--u</code> to change the base scale.</p>`],
      [`File path`, `<p>Open <code class="code-inline">docs/RULES.md</code> for the full contract.</p>`],
    ],
    react: [
      [`Token name`, `import { CodeInline } from "@nnavales/ui/react";

<p>Set <CodeInline>--u</CodeInline> to change the base scale.</p>`],
      [`File path`, `import { CodeInline } from "@nnavales/ui/react";

<p>Open <CodeInline>docs/RULES.md</CodeInline> for the full contract.</p>`],
    ],
    svelte: [
      [`Token name`, `<script>
  import { CodeInline } from "@nnavales/ui/svelte";
</script>

<p>Set <CodeInline>--u</CodeInline> to change the base scale.</p>`],
      [`File path`, `<script>
  import { CodeInline } from "@nnavales/ui/svelte";
</script>

<p>Open <CodeInline>docs/RULES.md</CodeInline> for the full contract.</p>`],
    ],
  },
};
