import { Icons } from "ui-library";
// Foundations/Sidebar — CSS-only. The open state is author-driven: the CSS
// reads body[data-sidebar-open]; no library script manages it.

const view = (html, style = "") => {
 const root = document.createElement("div");
 if (style) root.setAttribute("style", style);
 root.innerHTML = html.trim();
 return root;
};

const icon = (name) => Icons.create(name).outerHTML;

const frame = (markup, height = 300) =>
 `<div style="position:relative;transform:translateZ(0);width:100%;height:${height}px;overflow:hidden;border:1px solid var(--border);border-radius:var(--radius);background:var(--bg)">${markup}</div>`;

const navLink = (label, glyph, active = false) =>
 `<a class="sidebar-link" href="#"${active ? " data-active" : ""}>${icon(glyph)}<span>${label}</span></a>`;

const sidebar = () =>
 `<aside class="sidebar" style="height:100%">` +
 `<div class="sidebar-header"><span class="sidebar-title">Documentation</span><span class="field-description">v1.0.0</span></div>` +
 `<nav class="sidebar-nav" aria-label="Sidebar">` +
 `<div class="sidebar-group"><span class="sidebar-label">Getting started</span>${navLink("Introduction", "infoCircle", true)}${navLink("Installation", "checkCircle")}</div>` +
 `<div class="sidebar-group"><span class="sidebar-label">Components</span>${navLink("Buttons", "check")}${navLink("Forms", "search")}</div>` +
 `</nav><div class="sidebar-footer"><span class="field-description">Maintained by the UI team</span></div></aside>` +
 `<div class="sidebar-backdrop"></div>`;

export default {
 title: "Foundations/Sidebar",
 parameters: { layout: "fullscreen" },
 beforeEach: () => () => {
 document.body.removeAttribute("data-sidebar-open");
 },
};

export const Closed = { render: () => view(frame(sidebar()), "width:100%") };

export const Open = {
 render: () => {
 document.body.setAttribute("data-sidebar-open", "");
 return view(frame(sidebar()), "width:100%");
 },
};

export const Gallery = {
 render: () => {
 const root = view(
 `<div style="display:flex;flex-direction:column;gap:calc(var(--u) * 3);padding:calc(var(--u) * 4)">` +
 `<p style="margin:0;font-size:calc(var(--u) * 3);color:var(--muted-foreground)">Open state is authored with <code>body[data-sidebar-open]</code>; below calc(var(--u) * 225) the sidebar slides in and the backdrop appears. Use the toggle to change it.</p>` +
 `<button class="btn" data-toggle-sidebar>Toggle body[data-sidebar-open]</button>` +
 `<div style="display:flex;flex-wrap:wrap;gap:calc(var(--u) * 4)">` +
 `<div style="display:flex;flex-direction:column;gap:calc(var(--u) * 2);width:calc(var(--u) * 85);max-width:100%"><span style="font-size:calc(var(--u) * 2.75);color:var(--muted-foreground)">Sticky sidebar</span>${frame(sidebar())}</div>` +
 `</div></div>`,
 );
 root.querySelector("[data-toggle-sidebar]").addEventListener("click", () => {
 if (document.body.hasAttribute("data-sidebar-open")) document.body.removeAttribute("data-sidebar-open");
 else document.body.setAttribute("data-sidebar-open", "");
 });
 return root;
 },
};
