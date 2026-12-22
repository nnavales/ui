export default {
  slug: "progress",
  when: [
    `Use Progress to show how much of a task is complete.`,
    `Use it for uploads, imports, and onboarding steps.`,
  ],
  avoid: [
    `Do not use Progress for an unknown duration. Use Spinner instead.`,
    `Do not show a percentage without a label that names the task.`,
  ],
  minimal: {
    vanilla: `<div class="progress-wrapper">
  <div class="progress-header">
    <span class="progress-label">Upload progress</span>
    <span class="progress-value"></span>
  </div>
  <progress class="progress" value="45" max="100"></progress>
</div>
<script type="module">
  import { Progress } from "@nnavales/ui";
  Progress.init(document);
</script>`,
    react: `import { Progress } from "@nnavales/ui/react";

<Progress label="Upload progress" defaultValue={45} />`,
    svelte: `<script>
  import { Progress } from "@nnavales/ui/svelte";
</script>

<Progress label="Upload progress" defaultValue={45} />`,
  },
  examples: {
    vanilla: [
      [`Controlled value`, `<div class="progress-wrapper" id="upload-progress">
  <div class="progress-header">
    <span class="progress-label">Import contacts</span>
    <span class="progress-value"></span>
  </div>
  <progress class="progress" value="20" max="100"></progress>
</div>
<script type="module">
  import { Progress } from "@nnavales/ui";
  Progress.init(document);
  const controller = Progress.of(document.getElementById("upload-progress"));
  controller?.setValue(70);
</script>`],
      [`No value output`, `<div class="progress-wrapper">
  <div class="progress-header">
    <span class="progress-label">Preparing workspace</span>
  </div>
  <progress class="progress" value="60" max="100"></progress>
</div>
<script type="module">
  import { Progress } from "@nnavales/ui";
  Progress.init(document);
</script>`],
    ],
    react: [
      [`No value output`, `import { Progress } from "@nnavales/ui/react";

<Progress label="Preparing workspace" defaultValue={60} showValue={false} />`],
      [`Custom maximum`, `import { Progress } from "@nnavales/ui/react";

<Progress label="Steps" defaultValue={3} max={5} onValueChange={(detail) => console.log(detail.value)} />`],
    ],
    svelte: [
      [`No value output`, `<script>
  import { Progress } from "@nnavales/ui/svelte";
</script>

<Progress label="Preparing workspace" defaultValue={60} showValue={false} />`],
      [`Custom maximum`, `<script>
  import { Progress } from "@nnavales/ui/svelte";
</script>

<Progress label="Steps" defaultValue={3} max={5} onValueChange={(detail) => console.log(detail.value)} />`],
    ],
  },
};
