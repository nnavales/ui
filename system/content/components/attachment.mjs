export default {
  slug: "attachment",
  when: [
    `Use Attachment to show a file row with its name, details, and actions.`,
    `Use it in upload lists, message composers, and record attachments.`,
  ],
  avoid: [
    `Do not use Attachment for a single action button. Use Button instead.`,
    `Do not use it as a general list item. Use Item instead.`,
  ],
  minimal: {
    vanilla: `<div class="attachment">
  <span class="attachment-media" aria-hidden="true">PDF</span>
  <div class="attachment-content">
    <p class="attachment-title">report.pdf</p>
    <p class="attachment-description">2.4 MB</p>
  </div>
</div>`,
    react: `import { Attachment } from "@nnavales/ui/react";

<Attachment title="report.pdf" description="2.4 MB" icon="PDF" />`,
    svelte: `<script>
  import { Attachment } from "@nnavales/ui/svelte";
</script>

<Attachment title="report.pdf" description="2.4 MB" icon="PDF" />`,
  },
  examples: {
    vanilla: [
      [`Uploading file`, `<div class="attachment attachment-uploading">
  <span class="attachment-media" aria-hidden="true">ZIP</span>
  <div class="attachment-content">
    <p class="attachment-title">assets.zip</p>
    <p class="attachment-description">Uploading 64 percent</p>
  </div>
  <div class="attachment-actions">
    <button class="btn btn-ghost btn-sm" type="button">Cancel</button>
  </div>
</div>`],
      [`Failed upload`, `<div class="attachment attachment-error">
  <span class="attachment-media" aria-hidden="true">IMG</span>
  <div class="attachment-content">
    <p class="attachment-title">cover.png</p>
    <p class="attachment-description">Upload failed. The file is larger than 10 MB.</p>
  </div>
  <div class="attachment-actions">
    <button class="btn btn-ghost btn-sm" type="button">Retry</button>
  </div>
</div>`],
    ],
    react: [
      [`Uploading file`, `import { Attachment, Button } from "@nnavales/ui/react";

<Attachment
  state="uploading"
  title="assets.zip"
  description="Uploading 64 percent"
  icon="ZIP"
  actions={<Button size="sm" variant="ghost">Cancel</Button>}
/>`],
      [`Failed upload`, `import { Attachment, Button } from "@nnavales/ui/react";

<Attachment
  state="error"
  title="cover.png"
  description="Upload failed. The file is larger than 10 MB."
  icon="IMG"
  actions={<Button size="sm" variant="ghost">Retry</Button>}
/>`],
    ],
    svelte: [
      [`Uploading file`, `<script>
  import { Attachment, Button } from "@nnavales/ui/svelte";
</script>

<Attachment
  state="uploading"
  title="assets.zip"
  description="Uploading 64 percent"
  icon="ZIP"
>
  {#snippet actions()}
    <Button size="sm" variant="ghost">Cancel</Button>
  {/snippet}
</Attachment>`],
      [`Failed upload`, `<script>
  import { Attachment, Button } from "@nnavales/ui/svelte";
</script>

<Attachment
  state="error"
  title="cover.png"
  description="Upload failed. The file is larger than 10 MB."
  icon="IMG"
>
  {#snippet actions()}
    <Button size="sm" variant="ghost">Retry</Button>
  {/snippet}
</Attachment>`],
    ],
  },
};
