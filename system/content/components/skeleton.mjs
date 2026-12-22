export default {
  slug: "skeleton",
  when: [
    `Use Skeleton to reserve space while content loads.`,
    `Match the size and shape of the content that will replace it.`,
  ],
  avoid: [
    `Do not show Skeleton for more than a few seconds without a status message.`,
    `Do not animate Skeleton when the user prefers reduced motion. The library respects the setting.`,
  ],
  minimal: {
    vanilla: `<div class="skeleton" style="width: 16rem; height: 1rem"></div>`,
    react: `import { Skeleton } from "@nnavales/ui/react";

<Skeleton style={{ width: "16rem", height: "1rem" }} />`,
    svelte: `<script>
  import { Skeleton } from "@nnavales/ui/svelte";
</script>

<Skeleton style="width: 16rem; height: 1rem" />`,
  },
  examples: {
    vanilla: [
      [`Card placeholder`, `<div class="stack">
  <div class="skeleton" style="width: 60%; height: 1.25rem"></div>
  <div class="skeleton" style="width: 100%; height: 0.75rem"></div>
  <div class="skeleton" style="width: 80%; height: 0.75rem"></div>
</div>`],
      [`Avatar placeholder`, `<div class="cluster">
  <span class="skeleton" style="width: 2.5rem; height: 2.5rem; border-radius: 999px"></span>
  <div class="stack">
    <div class="skeleton" style="width: 10rem; height: 0.875rem"></div>
    <div class="skeleton" style="width: 7rem; height: 0.75rem"></div>
  </div>
</div>`],
    ],
    react: [
      [`Card placeholder`, `import { Skeleton, Stack } from "@nnavales/ui/react";

<Stack>
  <Skeleton style={{ width: "60%", height: "1.25rem" }} />
  <Skeleton style={{ width: "100%", height: "0.75rem" }} />
  <Skeleton style={{ width: "80%", height: "0.75rem" }} />
</Stack>`],
      [`Avatar placeholder`, `import { Cluster, Skeleton, Stack } from "@nnavales/ui/react";

<Cluster>
  <Skeleton style={{ width: "2.5rem", height: "2.5rem", borderRadius: "999px" }} />
  <Stack>
    <Skeleton style={{ width: "10rem", height: "0.875rem" }} />
    <Skeleton style={{ width: "7rem", height: "0.75rem" }} />
  </Stack>
</Cluster>`],
    ],
    svelte: [
      [`Card placeholder`, `<script>
  import { Skeleton, Stack } from "@nnavales/ui/svelte";
</script>

<Stack>
  <Skeleton style="width: 60%; height: 1.25rem" />
  <Skeleton style="width: 100%; height: 0.75rem" />
  <Skeleton style="width: 80%; height: 0.75rem" />
</Stack>`],
      [`Avatar placeholder`, `<script>
  import { Cluster, Skeleton, Stack } from "@nnavales/ui/svelte";
</script>

<Cluster>
  <Skeleton style="width: 2.5rem; height: 2.5rem; border-radius: 999px" />
  <Stack>
    <Skeleton style="width: 10rem; height: 0.875rem" />
    <Skeleton style="width: 7rem; height: 0.75rem" />
  </Stack>
</Cluster>`],
    ],
  },
};
