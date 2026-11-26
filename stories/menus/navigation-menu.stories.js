import { NavigationMenu } from "ui-library";
const openFirstMenu = (root) => {
  root.querySelector(".navigation-menu-trigger")?.click();
};

const activateActiveLink = (root) => {
  root.querySelector(".navigation-menu-item[data-active] > .navigation-menu-link")?.click();
};

const story = (markup, interact = openFirstMenu) => ({
  render: () => {
    const root = document.createElement("div");
    root.innerHTML = markup;
    NavigationMenu.init(root);
    interact(root);
    return root;
  },
});

export default {
  title: "Menus/NavigationMenu",
  parameters: { layout: "padded" },
};

export const Default = story(`
  <p class="type-caption">Hover, focus or click a trigger to open its menu. The Products menu is shown open here.</p>
  <nav class="navigation-menu" aria-label="Main">
    <ul class="navigation-menu-list">
      <li class="navigation-menu-item">
        <a class="navigation-menu-link" href="#home">Home</a>
      </li>
      <li class="navigation-menu-item">
        <button class="navigation-menu-trigger" type="button">Products</button>
        <div class="navigation-menu-content">
          <a class="navigation-menu-link" href="#analytics">Analytics</a>
          <a class="navigation-menu-link" href="#automation">Automation</a>
          <a class="navigation-menu-link" href="#reports">Reports</a>
        </div>
      </li>
      <li class="navigation-menu-item">
        <a class="navigation-menu-link" href="#pricing">Pricing</a>
      </li>
    </ul>
    <span class="navigation-menu-indicator" aria-hidden="true"></span>
  </nav>
`);

export const Groups = story(`
  <p class="type-caption"><code>.navigation-menu-content-grid</code> arranges <code>.navigation-menu-group</code> columns.</p>
  <nav class="navigation-menu" aria-label="Product navigation">
    <ul class="navigation-menu-list">
      <li class="navigation-menu-item">
        <a class="navigation-menu-link" href="#home">Home</a>
      </li>
      <li class="navigation-menu-item">
        <button class="navigation-menu-trigger" type="button">Platform</button>
        <div class="navigation-menu-content navigation-menu-content-grid">
          <div class="navigation-menu-group">
            <div class="type-caption" style="margin:0;">Build</div>
            <a class="navigation-menu-link" href="#studio">
              <span class="navigation-menu-link-title">Studio</span>
              <span class="navigation-menu-link-description">Compose and preview experiences</span>
            </a>
            <a class="navigation-menu-link" href="#api">
              <span class="navigation-menu-link-title">API</span>
              <span class="navigation-menu-link-description">Integrate with your own services</span>
            </a>
          </div>
          <div class="navigation-menu-group">
            <div class="type-caption" style="margin:0;">Learn</div>
            <a class="navigation-menu-link" href="#docs">
              <span class="navigation-menu-link-title">Documentation</span>
              <span class="navigation-menu-link-description">Guides and reference material</span>
            </a>
            <a class="navigation-menu-link" href="#changelog">
              <span class="navigation-menu-link-title">Changelog</span>
              <span class="navigation-menu-link-description">What shipped recently</span>
            </a>
          </div>
        </div>
      </li>
      <li class="navigation-menu-item">
        <button class="navigation-menu-trigger" type="button">Company</button>
        <div class="navigation-menu-content">
          <a class="navigation-menu-link" href="#about">About</a>
          <a class="navigation-menu-link" href="#careers">Careers</a>
        </div>
      </li>
    </ul>
    <span class="navigation-menu-indicator" aria-hidden="true"></span>
  </nav>
`);

export const ActiveLink = story(`
  <p class="type-caption">The active link carries <code>data-active</code> and <code>aria-current</code>; the indicator follows it.</p>
  <nav class="navigation-menu" aria-label="Workspace navigation">
    <ul class="navigation-menu-list">
      <li class="navigation-menu-item">
        <a class="navigation-menu-link" href="#overview">Overview</a>
      </li>
      <li class="navigation-menu-item" data-active>
        <a class="navigation-menu-link" href="#projects" aria-current="page">Projects</a>
      </li>
      <li class="navigation-menu-item">
        <button class="navigation-menu-trigger" type="button">Reports</button>
        <div class="navigation-menu-content">
          <a class="navigation-menu-link" href="#weekly">Weekly</a>
          <a class="navigation-menu-link" href="#monthly">Monthly</a>
        </div>
      </li>
      <li class="navigation-menu-item">
        <a class="navigation-menu-link" href="#settings">Settings</a>
      </li>
    </ul>
    <span class="navigation-menu-indicator" aria-hidden="true"></span>
  </nav>
`, activateActiveLink);

export const Multiple = story(`
  <p class="type-caption">Two independent navigations and a set of actions in the same toolbar. Each navigation keeps its own open menu and indicator.</p>
  <div style="display:flex;flex-wrap:wrap;gap:24px;align-items:center;">
    <nav class="navigation-menu" aria-label="Sections">
      <ul class="navigation-menu-list">
        <li class="navigation-menu-item">
          <button class="navigation-menu-trigger" type="button">Product</button>
          <div class="navigation-menu-content">
            <a class="navigation-menu-link" href="#overview">Overview</a>
            <a class="navigation-menu-link" href="#analytics">Analytics</a>
          </div>
        </li>
        <li class="navigation-menu-item"><a class="navigation-menu-link" href="#docs">Docs</a></li>
      </ul>
      <span class="navigation-menu-indicator" aria-hidden="true"></span>
    </nav>
    <nav class="navigation-menu" aria-label="Workspace">
      <ul class="navigation-menu-list">
        <li class="navigation-menu-item">
          <button class="navigation-menu-trigger" type="button">Workspace</button>
          <div class="navigation-menu-content">
            <a class="navigation-menu-link" href="#members">Members</a>
            <a class="navigation-menu-link" href="#settings">Settings</a>
          </div>
        </li>
        <li class="navigation-menu-item"><a class="navigation-menu-link" href="#billing">Billing</a></li>
      </ul>
      <span class="navigation-menu-indicator" aria-hidden="true"></span>
    </nav>
    <div style="display:flex;gap:8px;">
      <button class="btn btn-secondary" type="button">Invite</button>
      <button class="btn btn-action" type="button">New project</button>
    </div>
  </div>
`);

const specimen = (label, content) => `
  <section style="display:flex;flex-direction:column;gap:8px;">
    <h3 class="type-caption" style="margin:0;">${label}</h3>
    <nav class="navigation-menu" aria-label="${label}">
      <ul class="navigation-menu-list">
        ${content}
      </ul>
      <span class="navigation-menu-indicator" aria-hidden="true"></span>
    </nav>
  </section>
`;

const basicLinks = `
  <li class="navigation-menu-item"><a class="navigation-menu-link" href="#home">Home</a></li>
  <li class="navigation-menu-item">
    <button class="navigation-menu-trigger" type="button">Products</button>
    <div class="navigation-menu-content">
      <a class="navigation-menu-link" href="#analytics">Analytics</a>
      <a class="navigation-menu-link" href="#automation">Automation</a>
    </div>
  </li>
  <li class="navigation-menu-item"><a class="navigation-menu-link" href="#pricing">Pricing</a></li>
`;

export const Gallery = story(`
  <p class="type-caption">Each navigation is initialized independently; one menu or active link is applied per row.</p>
  <div style="display:flex;flex-direction:column;gap:72px;align-items:flex-start;">
    ${specimen("Default", basicLinks)}
    ${specimen("Groups", `
      <li class="navigation-menu-item"><a class="navigation-menu-link" href="#home">Home</a></li>
      <li class="navigation-menu-item">
        <button class="navigation-menu-trigger" type="button">Platform</button>
        <div class="navigation-menu-content navigation-menu-content-grid">
          <div class="navigation-menu-group">
            <a class="navigation-menu-link" href="#studio">
              <span class="navigation-menu-link-title">Studio</span>
              <span class="navigation-menu-link-description">Compose experiences</span>
            </a>
          </div>
          <div class="navigation-menu-group">
            <a class="navigation-menu-link" href="#docs">
              <span class="navigation-menu-link-title">Docs</span>
              <span class="navigation-menu-link-description">Guides and reference</span>
            </a>
          </div>
        </div>
      </li>
    `)}
    ${specimen("Active link", `
      <li class="navigation-menu-item"><a class="navigation-menu-link" href="#overview">Overview</a></li>
      <li class="navigation-menu-item" data-active>
        <a class="navigation-menu-link" href="#projects" aria-current="page">Projects</a>
      </li>
      <li class="navigation-menu-item">
        <button class="navigation-menu-trigger" type="button">Reports</button>
        <div class="navigation-menu-content">
          <a class="navigation-menu-link" href="#weekly">Weekly</a>
        </div>
      </li>
    `)}
    ${specimen("Nested links with descriptions", `
      <li class="navigation-menu-item">
        <button class="navigation-menu-trigger" type="button">Resources</button>
        <div class="navigation-menu-content">
          <a class="navigation-menu-link" href="#guides">
            <span class="navigation-menu-link-title">Guides</span>
            <span class="navigation-menu-link-description">Step-by-step walkthroughs</span>
          </a>
          <a class="navigation-menu-link" href="#support">
            <span class="navigation-menu-link-title">Support</span>
            <span class="navigation-menu-link-description">Get help from the team</span>
          </a>
        </div>
      </li>
      <li class="navigation-menu-item"><a class="navigation-menu-link" href="#contact">Contact</a></li>
    `)}
  </div>
`, (root) => {
  root.querySelectorAll(".navigation-menu").forEach((nav) => {
    const active = nav.querySelector(".navigation-menu-item[data-active] > .navigation-menu-link");
    if (active) active.click();
    else nav.querySelector(".navigation-menu-trigger")?.click();
  });
});
