export default {
  slug: "navigation-menu",
  when: [
    `Use NavigationMenu for the primary navigation of a site or application shell.`,
    `Use trigger panels for grouped links to sections.`,
  ],
  avoid: [
    `Do not use NavigationMenu for in-page table of contents. Use Toc instead.`,
    `Do not include more than two levels of nested panels.`,
  ],
  minimal: {
    vanilla: `<nav class="navigation-menu" aria-label="Main">
  <ul class="navigation-menu-list">
    <li class="navigation-menu-item"><a class="navigation-menu-link" href="/" aria-current="page">Home</a></li>
    <li class="navigation-menu-item">
      <button class="navigation-menu-trigger" type="button">Products</button>
      <div class="navigation-menu-content">
        <a class="navigation-menu-link" href="/analytics">Analytics</a>
        <a class="navigation-menu-link" href="/automation">Automation</a>
      </div>
    </li>
  </ul>
</nav>
<script type="module">
  import { NavigationMenu } from "@nnavales/ui";
  NavigationMenu.init(document);
</script>`,
    react: `import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuTrigger,
} from "@nnavales/ui/react";

<NavigationMenu aria-label="Main">
  <NavigationMenuItem><NavigationMenuLink href="/" current>Home</NavigationMenuLink></NavigationMenuItem>
  <NavigationMenuItem>
    <NavigationMenuTrigger>Products</NavigationMenuTrigger>
    <NavigationMenuContent>
      <NavigationMenuLink href="/analytics">Analytics</NavigationMenuLink>
      <NavigationMenuLink href="/automation">Automation</NavigationMenuLink>
    </NavigationMenuContent>
  </NavigationMenuItem>
</NavigationMenu>`,
    svelte: `<script>
  import {
    NavigationMenu,
    NavigationMenuContent,
    NavigationMenuItem,
    NavigationMenuLink,
    NavigationMenuTrigger,
  } from "@nnavales/ui/svelte";
</script>

<NavigationMenu aria-label="Main">
  <NavigationMenuItem><NavigationMenuLink href="/" current>Home</NavigationMenuLink></NavigationMenuItem>
  <NavigationMenuItem>
    <NavigationMenuTrigger>Products</NavigationMenuTrigger>
    <NavigationMenuContent>
      <NavigationMenuLink href="/analytics">Analytics</NavigationMenuLink>
      <NavigationMenuLink href="/automation">Automation</NavigationMenuLink>
    </NavigationMenuContent>
  </NavigationMenuItem>
</NavigationMenu>`,
  },
  examples: {
    vanilla: [
      [`With indicator`, `<nav class="navigation-menu" aria-label="Main">
  <ul class="navigation-menu-list">
    <li class="navigation-menu-item"><a class="navigation-menu-link" href="/" aria-current="page">Home</a></li>
    <li class="navigation-menu-item"><a class="navigation-menu-link" href="/pricing">Pricing</a></li>
  </ul>
</nav>
<script type="module">
  import { NavigationMenu } from "@nnavales/ui";
  NavigationMenu.init(document);
</script>`],
      [`Single link and panel`, `<nav class="navigation-menu" aria-label="Docs">
  <ul class="navigation-menu-list">
    <li class="navigation-menu-item">
      <button class="navigation-menu-trigger" type="button">Resources</button>
      <div class="navigation-menu-content">
        <a class="navigation-menu-link" href="/docs">Docs</a>
        <a class="navigation-menu-link" href="/blog">Blog</a>
      </div>
    </li>
  </ul>
</nav>
<script type="module">
  import { NavigationMenu } from "@nnavales/ui";
  NavigationMenu.init(document);
</script>`],
    ],
    react: [
      [`Indicator`, `import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
} from "@nnavales/ui/react";

<NavigationMenu indicator aria-label="Main">
  <NavigationMenuItem><NavigationMenuLink href="/" current>Home</NavigationMenuLink></NavigationMenuItem>
  <NavigationMenuItem><NavigationMenuLink href="/pricing">Pricing</NavigationMenuLink></NavigationMenuItem>
</NavigationMenu>`],
      [`Open change handler`, `import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuTrigger,
} from "@nnavales/ui/react";

<NavigationMenu aria-label="Docs" onOpenChange={(detail) => console.log(detail.open)}>
  <NavigationMenuItem>
    <NavigationMenuTrigger>Resources</NavigationMenuTrigger>
    <NavigationMenuContent>
      <NavigationMenuLink href="/docs">Docs</NavigationMenuLink>
      <NavigationMenuLink href="/blog">Blog</NavigationMenuLink>
    </NavigationMenuContent>
  </NavigationMenuItem>
</NavigationMenu>`],
    ],
    svelte: [
      [`Indicator`, `<script>
  import {
    NavigationMenu,
    NavigationMenuItem,
    NavigationMenuLink,
  } from "@nnavales/ui/svelte";
</script>

<NavigationMenu indicator aria-label="Main">
  <NavigationMenuItem><NavigationMenuLink href="/" current>Home</NavigationMenuLink></NavigationMenuItem>
  <NavigationMenuItem><NavigationMenuLink href="/pricing">Pricing</NavigationMenuLink></NavigationMenuItem>
</NavigationMenu>`],
      [`Open change handler`, `<script>
  import {
    NavigationMenu,
    NavigationMenuContent,
    NavigationMenuItem,
    NavigationMenuLink,
    NavigationMenuTrigger,
  } from "@nnavales/ui/svelte";
</script>

<NavigationMenu aria-label="Docs" onOpenChange={(detail) => console.log(detail.open)}>
  <NavigationMenuItem>
    <NavigationMenuTrigger>Resources</NavigationMenuTrigger>
    <NavigationMenuContent>
      <NavigationMenuLink href="/docs">Docs</NavigationMenuLink>
      <NavigationMenuLink href="/blog">Blog</NavigationMenuLink>
    </NavigationMenuContent>
  </NavigationMenuItem>
</NavigationMenu>`],
    ],
  },
};
