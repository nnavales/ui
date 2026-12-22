export default {
  slug: "textarea",
  when: [
    `Use Textarea for multi-line text such as notes, comments, or descriptions.`,
    `Use the size option to match nearby controls.`,
  ],
  avoid: [
    `Do not use Textarea for a single-line value. Use Input instead.`,
    `Do not disable manual resize unless the layout requires a fixed height.`,
  ],
  minimal: {
    vanilla: `<label class="label" for="notes">Notes</label>
<textarea class="textarea" id="notes" rows="3" placeholder="Write a note"></textarea>
<script type="module">
  import { Textarea } from "@nnavales/ui";
  Textarea.init(document);
</script>`,
    react: `import { Label, Textarea } from "@nnavales/ui/react";

<Label htmlFor="notes">Notes</Label>
<Textarea id="notes" rows={3} placeholder="Write a note" />`,
    svelte: `<script>
  import { Label, Textarea } from "@nnavales/ui/svelte";
</script>

<Label htmlFor="notes">Notes</Label>
<Textarea id="notes" rows={3} placeholder="Write a note" />`,
  },
  examples: {
    vanilla: [
      [`Invalid textarea`, `<label class="label" for="message">Message</label>
<textarea class="textarea" id="message" aria-invalid="true" rows="3">Too short</textarea>
<script type="module">
  import { Textarea } from "@nnavales/ui";
  Textarea.init(document);
</script>`],
      [`Small textarea`, `<textarea class="textarea textarea-sm" rows="2" aria-label="Reply" placeholder="Write a reply"></textarea>
<script type="module">
  import { Textarea } from "@nnavales/ui";
  Textarea.init(document);
</script>`],
    ],
    react: [
      [`Invalid textarea`, `import { Label, Textarea } from "@nnavales/ui/react";

<Label htmlFor="message">Message</Label>
<Textarea id="message" aria-invalid="true" rows={3} defaultValue="Too short" />`],
      [`Small textarea`, `import { Textarea } from "@nnavales/ui/react";

<Textarea size="sm" rows={2} aria-label="Reply" placeholder="Write a reply" />`],
    ],
    svelte: [
      [`Invalid textarea`, `<script>
  import { Label, Textarea } from "@nnavales/ui/svelte";
</script>

<Label htmlFor="message">Message</Label>
<Textarea id="message" aria-invalid="true" rows={3} defaultValue="Too short" />`],
      [`Small textarea`, `<script>
  import { Textarea } from "@nnavales/ui/svelte";
</script>

<Textarea size="sm" rows={2} aria-label="Reply" placeholder="Write a reply" />`],
    ],
  },
};
