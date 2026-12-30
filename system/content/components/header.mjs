export default {
  slug: "header",
  when: [
    `Use Header for the top bar of a site or app, with branding, navigation, and actions.`,
    `Use it as a layout shell. Put your own links, buttons, or menus inside its slots.`,
  ],
  avoid: [
    `Do not use Header for in-page section headings. Use Heading instead.`,
    `Do not put primary page content inside the header.`,
  ],
  minimal: {
    vanilla: `<header class="header">
  <div class="header-inner">
    <div class="header-start">
      <a class="header-logo" href="/" aria-label="Home"><span class="header-logo-mark"></span></a>
    </div>
    <div class="header-center">
      <nav class="header-nav" aria-label="Primary">
        <a class="header-link" href="/products">Products</a>
        <a class="header-link" href="/pricing">Pricing</a>
      </nav>
    </div>
    <div class="header-end">
      <button class="header-icon-btn" type="button" aria-label="Open menu">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
      </button>
    </div>
  </div>
</header>`,
    react: `import { Header, HeaderIconButton, HeaderLink, HeaderLogo, HeaderNav } from "@nnavales/ui/react";

<Header
  start={<HeaderLogo href="/" aria-label="Home" />}
  end={
    <HeaderIconButton aria-label="Open menu">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 6h16M4 12h16M4 18h16" />
      </svg>
    </HeaderIconButton>
  }
>
  <HeaderNav aria-label="Primary">
    <HeaderLink href="/products">Products</HeaderLink>
    <HeaderLink href="/pricing">Pricing</HeaderLink>
  </HeaderNav>
</Header>`,
    svelte: `<script>
  import { Header, HeaderIconButton, HeaderLink, HeaderLogo, HeaderNav } from "@nnavales/ui/svelte";
</script>

<Header>
  {#snippet start()}
    <HeaderLogo href="/" aria-label="Home" />
  {/snippet}

  <HeaderNav aria-label="Primary">
    <HeaderLink href="/products">Products</HeaderLink>
    <HeaderLink href="/pricing">Pricing</HeaderLink>
  </HeaderNav>

  {#snippet end()}
    <HeaderIconButton aria-label="Open menu">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
    </HeaderIconButton>
  {/snippet}
</Header>`,
  },
  examples: {
    vanilla: [
      [`With separated nav groups`, `<header class="header">
  <div class="header-inner">
    <div class="header-start">
      <a class="header-logo" href="/" aria-label="Home"><span class="header-logo-mark"></span></a>
    </div>
    <div class="header-center">
      <nav class="header-nav" aria-label="Primary">
        <a class="header-link" href="#">Products</a>
        <a class="header-link" href="#" aria-current="page">Solutions</a>
        <a class="header-link" href="#">Pricing</a>
      </nav>
      <span class="header-separator" aria-hidden="true"></span>
      <nav class="header-nav" aria-label="Secondary">
        <a class="header-link header-link-external" href="#">GitHub
          <svg class="header-link-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>
        </a>
      </nav>
    </div>
    <div class="header-end">
      <button class="header-icon-btn" type="button" aria-label="Open menu">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
      </button>
    </div>
  </div>
</header>`],
    ],
    react: [
      [`With separated nav groups`, `import { Header, HeaderIconButton, HeaderLink, HeaderLogo, HeaderNav, HeaderSeparator } from "@nnavales/ui/react";

<Header
  start={<HeaderLogo href="/" aria-label="Home" />}
  end={
    <HeaderIconButton aria-label="Open menu">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 6h16M4 12h16M4 18h16" />
      </svg>
    </HeaderIconButton>
  }
>
  <HeaderNav aria-label="Primary">
    <HeaderLink href="#">Products</HeaderLink>
    <HeaderLink href="#" current>Solutions</HeaderLink>
    <HeaderLink href="#">Pricing</HeaderLink>
  </HeaderNav>
  <HeaderSeparator />
  <HeaderNav aria-label="Secondary">
    <HeaderLink href="#" external>GitHub</HeaderLink>
  </HeaderNav>
</Header>`],
    ],
    svelte: [
      [`With separated nav groups`, `<script>
  import { Header, HeaderIconButton, HeaderLink, HeaderLogo, HeaderNav, HeaderSeparator } from "@nnavales/ui/svelte";
</script>

<Header>
  {#snippet start()}
    <HeaderLogo href="/" aria-label="Home" />
  {/snippet}

  <HeaderNav aria-label="Primary">
    <HeaderLink href="#">Products</HeaderLink>
    <HeaderLink href="#" current>Solutions</HeaderLink>
    <HeaderLink href="#">Pricing</HeaderLink>
  </HeaderNav>
  <HeaderSeparator />
  <HeaderNav aria-label="Secondary">
    <HeaderLink href="#" external>GitHub</HeaderLink>
  </HeaderNav>

  {#snippet end()}
    <HeaderIconButton aria-label="Open menu">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
    </HeaderIconButton>
  {/snippet}
</Header>`],
    ],
  },
};
