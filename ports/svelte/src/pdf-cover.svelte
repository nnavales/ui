<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";
  import type { Snippet } from "svelte";

  export type PdfCoverAuthor = {
    name: string;
    role?: string;
  };

  export interface PdfCoverProps extends Omit<HTMLAttributes, "class"> {
    brand?: string;
    logo?: string;
    title: string;
    titleSecondary?: string;
    authors?: readonly PdfCoverAuthor[];
    publishedAt?: string;
    /** Accent color for the built-in ambient background. Ignored when `ambient` is provided. */
    accent?: string;
    /** Background layer snippet. Defaults to an `AmbientBackground`. Pass null for none. */
    ambient?: Snippet | null;
    publishedLabel?: string;
    authorsLabel?: string;
    class?: string;
  }
</script>

<script lang="ts">
  import AmbientBackground from "./ambient-background.svelte";
  import { cx } from "./internal.js";

  let {
    brand,
    logo,
    title,
    titleSecondary,
    authors,
    publishedAt,
    accent,
    ambient,
    publishedLabel = "Published",
    authorsLabel = "Authors",
    class: className,
    ...rest
  }: PdfCoverProps = $props();

  const showMeta = $derived(
    publishedAt !== undefined || (authors !== undefined && authors.length > 0),
  );
</script>

<section class={cx("pdf-cover", className)} {...rest}>
  {#if ambient === undefined}
    <AmbientBackground {accent} class="pdf-cover-ambient" />
  {:else if ambient}
    {@render ambient()}
  {/if}
  <div class="ambient-background-content pdf-cover-content">
    {#if logo || brand}
      <div class="pdf-cover-brand">
        {#if logo}
          <img class="pdf-cover-logo" src={logo} alt="" />
        {:else}
          <span class="pdf-cover-mark">{brand}</span>
        {/if}
      </div>
    {/if}
    <div class="pdf-cover-main">
      <h1 class="pdf-cover-title">
        {title}{#if titleSecondary}<span>{title.endsWith(":") ? " " : ": "}</span><span class="pdf-cover-title-secondary">{titleSecondary}</span>{/if}
      </h1>
      <hr class="pdf-cover-rule" />
    </div>
    {#if showMeta}
      <div class="pdf-cover-meta">
        {#if publishedAt}
          <div class="pdf-cover-meta-group">
            <span class="pdf-cover-meta-label">{publishedLabel}</span>
            <span class="pdf-cover-date">{publishedAt}</span>
          </div>
        {/if}
        {#if authors && authors.length > 0}
          <div class="pdf-cover-meta-group pdf-cover-meta-authors">
            <span class="pdf-cover-meta-label">{authorsLabel}</span>
            {#each authors as author (author.name)}
              <span class="pdf-cover-authors">
                {author.role ? `${author.name} (${author.role})` : author.name}
              </span>
            {/each}
          </div>
        {/if}
      </div>
    {/if}
  </div>
</section>
