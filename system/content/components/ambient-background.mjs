export default {
  slug: "ambient-background",
  when: [
    `Use AmbientBackground as a decorative backdrop for hero sections and landing pages.`,
    `Use it when a section needs motion and depth behind its content.`,
  ],
  avoid: [
    `Do not use AmbientBackground behind dense forms or long text. Use a plain surface instead.`,
    `Do not place essential content in the layers. The engine owns them.`,
  ],
  minimal: {
    vanilla: `<section class="ambient hero" style="min-height: 100dvh">
  <div class="ambient-background-content stack">
    <h1>Build faster</h1>
    <p>Components for every screen.</p>
  </div>
</section>
<script type="module">
  import { AmbientBackground } from "@nnavales/ui";
  AmbientBackground.init(document);
</script>`,
    react: `import { AmbientBackground } from "@nnavales/ui/react";

<AmbientBackground>
  <h1>Build faster</h1>
  <p>Components for every screen.</p>
</AmbientBackground>`,
    svelte: `<script>
  import { AmbientBackground } from "@nnavales/ui/svelte";
</script>

<AmbientBackground>
  <h1>Build faster</h1>
  <p>Components for every screen.</p>
</AmbientBackground>`,
  },
  examples: {
    vanilla: [
      [`Custom accent`, `<section class="ambient hero" id="hero" style="min-height: 60dvh">
  <div class="ambient-background-content stack">
    <h1>Ship with confidence</h1>
  </div>
</section>
<script type="module">
  import { AmbientBackground } from "@nnavales/ui";
  AmbientBackground.init(document);
  AmbientBackground.setAccent(document.getElementById("hero"), "#f97316");
</script>`],
      [`Reset accent`, `<section class="ambient hero" id="hero">
  <div class="ambient-background-content"><h1>Default accent</h1></div>
</section>
<script type="module">
  import { AmbientBackground } from "@nnavales/ui";
  AmbientBackground.init(document);
  AmbientBackground.setAccent(document.getElementById("hero"), null);
</script>`],
    ],
    react: [
      [`Custom accent`, `import { AmbientBackground } from "@nnavales/ui/react";

<AmbientBackground accent="#f97316" style={{ minHeight: "60dvh" }}>
  <h1>Ship with confidence</h1>
</AmbientBackground>`],
      [`Default accent`, `import { AmbientBackground } from "@nnavales/ui/react";

<AmbientBackground accent={null}>
  <h1>Default accent</h1>
</AmbientBackground>`],
    ],
    svelte: [
      [`Custom accent`, `<script>
  import { AmbientBackground } from "@nnavales/ui/svelte";
</script>

<AmbientBackground accent="#f97316" style="min-height: 60dvh">
  <h1>Ship with confidence</h1>
</AmbientBackground>`],
      [`Default accent`, `<script>
  import { AmbientBackground } from "@nnavales/ui/svelte";
</script>

<AmbientBackground accent={null}>
  <h1>Default accent</h1>
</AmbientBackground>`],
    ],
  },
};
