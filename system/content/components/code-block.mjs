export default {
  slug: "code-block",
  when: [
    `Use CodeBlock to show source code, configuration, or command output.`,
    `Use the copy button so readers can reuse the snippet.`,
  ],
  avoid: [
    `Do not use CodeBlock for inline fragments inside a sentence. Use CodeInline instead.`,
    `Do not use CodeBlock for a single short value. Use preformatted text instead.`,
  ],
  minimal: {
    vanilla: `<div class="code-block">
  <div class="code-block-header">
    <span class="code-block-filename">answer.js</span>
    <button class="code-block-copy" type="button">Copy</button>
  </div>
  <pre class="code-block-content"><code class="language-javascript">const answer = 42;</code></pre>
</div>
<script type="module">
  import { CodeBlock } from "@nnavales/ui";
  CodeBlock.init(document);
</script>`,
    react: `import { CodeBlock } from "@nnavales/ui/react";

<CodeBlock code="const answer = 42;" language="javascript" filename="answer.js" />`,
    svelte: `<script>
  import { CodeBlock } from "@nnavales/ui/svelte";
</script>

<CodeBlock code="const answer = 42;" language="javascript" filename="answer.js" />`,
  },
  examples: {
    vanilla: [
      [`With line numbers`, `<div class="code-block line-numbers">
  <div class="code-block-header">
    <span class="code-block-filename">totals.js</span>
    <button class="code-block-copy" type="button">Copy</button>
  </div>
  <pre class="code-block-content"><code class="language-javascript">const prices = [12, 19, 14];
const total = prices.reduce((sum, n) => sum + n, 0);</code></pre>
</div>
<script type="module">
  import { CodeBlock } from "@nnavales/ui";
  CodeBlock.init(document);
</script>`],
      [`Collapsed source`, `<div class="code-block" style="--code-block-collapsed-height: 6rem">
  <div class="code-block-header">
    <span class="code-block-filename">schema.ts</span>
    <button class="code-block-copy" type="button">Copy</button>
  </div>
  <pre class="code-block-content"><code class="language-typescript">export type User = {
  id: string;
  name: string;
  email: string;
  role: "admin" | "member";
};</code></pre>
  <button class="code-block-show-more" type="button">Show more</button>
</div>
<script type="module">
  import { CodeBlock } from "@nnavales/ui";
  CodeBlock.init(document);
</script>`],
    ],
    react: [
      [`With line numbers`, `import { CodeBlock } from "@nnavales/ui/react";

<CodeBlock
  language="javascript"
  filename="totals.js"
  lineNumbers
  code={\`const prices = [12, 19, 14];
const total = prices.reduce((sum, n) => sum + n, 0);\`}
/>`],
      [`Collapsed source`, `import { CodeBlock } from "@nnavales/ui/react";

<CodeBlock
  language="typescript"
  filename="schema.ts"
  collapsedHeight={120}
  code={\`export type User = {
  id: string;
  name: string;
  role: "admin" | "member";
};\`}
/>`],
    ],
    svelte: [
      [`With line numbers`, `<script>
  import { CodeBlock } from "@nnavales/ui/svelte";
</script>

<CodeBlock
  language="javascript"
  filename="totals.js"
  lineNumbers
  code={"const prices = [12, 19, 14];
const total = prices.reduce((sum, n) => sum + n, 0);"}
/>`],
      [`Collapsed source`, `<script>
  import { CodeBlock } from "@nnavales/ui/svelte";
</script>

<CodeBlock
  language="typescript"
  filename="schema.ts"
  collapsedHeight={120}
  code={"export type User = {
  id: string;
  role: "admin" | "member";
};"}
/>`],
    ],
  },
};
