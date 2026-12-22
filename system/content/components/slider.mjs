export default {
  slug: "slider",
  when: [
    `Use Slider to pick a number or a range from a continuous scale.`,
    `Pass one value for a single thumb, or an array for a range.`,
  ],
  avoid: [
    `Do not use Slider for an exact value that users must type. Pair it with Input instead.`,
    `Do not use Slider for a small set of named options. Use ToggleGroup or Radio instead.`,
  ],
  minimal: {
    vanilla: `<label class="label" for="volume">Volume</label>
<div class="slider" id="volume" aria-label="Volume" data-value="35"></div>
<script type="module">
  import { Slider } from "@nnavales/ui";
  Slider.init(document);
</script>`,
    react: `import { Label, Slider } from "@nnavales/ui/react";

<Label htmlFor="volume">Volume</Label>
<Slider id="volume" aria-label="Volume" defaultValue={35} />`,
    svelte: `<script>
  import { Label, Slider } from "@nnavales/ui/svelte";
</script>

<Label htmlFor="volume">Volume</Label>
<Slider id="volume" aria-label="Volume" defaultValue={35} />`,
  },
  examples: {
    vanilla: [
      [`Range with two thumbs`, `<label class="label" for="price-range">Price range</label>
<div class="slider" id="price-range" aria-label="Price range" data-value="20,80"></div>
<script type="module">
  import { Slider } from "@nnavales/ui";
  Slider.init(document);
</script>`],
      [`Stepped slider`, `<label class="label" for="rating">Rating</label>
<div class="slider" id="rating" aria-label="Rating" data-value="4" data-min="0" data-max="10" data-step="1"></div>
<script type="module">
  import { Slider } from "@nnavales/ui";
  Slider.init(document);
</script>`],
    ],
    react: [
      [`Range with two thumbs`, `import { Label, Slider } from "@nnavales/ui/react";

<Label htmlFor="price-range">Price range</Label>
<Slider id="price-range" aria-label="Price range" defaultValue={[20, 80]} />`],
      [`Stepped and disabled`, `import { Slider } from "@nnavales/ui/react";

<Slider aria-label="Rating" defaultValue={4} min={0} max={10} step={1} />
<Slider aria-label="Locked volume" defaultValue={40} disabled />`],
    ],
    svelte: [
      [`Range with two thumbs`, `<script>
  import { Label, Slider } from "@nnavales/ui/svelte";
</script>

<Label htmlFor="price-range">Price range</Label>
<Slider id="price-range" aria-label="Price range" defaultValue={[20, 80]} />`],
      [`Stepped and disabled`, `<script>
  import { Slider } from "@nnavales/ui/svelte";
</script>

<Slider aria-label="Rating" defaultValue={4} min={0} max={10} step={1} />
<Slider aria-label="Locked volume" defaultValue={40} disabled />`],
    ],
  },
};
