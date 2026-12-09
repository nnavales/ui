import { view } from "../view.js";

const SIZED_COMPONENTS = [
  ["Button", ".btn-sm", ".btn-lg", ".btn", "Height; `lg` also increases horizontal padding and font-size."],
  ["Input", ".input-sm", ".input-lg", ".input", "Height; `lg` also increases horizontal padding and font-size."],
  ["NativeSelect", ".native-select-sm", ".native-select-lg", ".native-select", "Height; `lg` also increases padding and font-size, preserving chevron space."],
  ["Select", ".select-sm", ".select-lg", ".select", "Trigger height; `lg` also increases horizontal padding and font-size. Content items are unaffected."],
  ["Combobox", ".combobox-sm", ".combobox-lg", ".combobox", "Trigger/input/chips height; `lg` also increases trigger padding and font-size. Menu items are unaffected."],
  ["DatePicker", ".date-picker-sm", ".date-picker-lg", ".date-picker", "Trigger height; `lg` also increases horizontal padding and font-size. Calendar and presets are unaffected."],
  ["ToggleGroup", ".toggle-group-sm", ".toggle-group-lg", ".toggle-group", "Item height; `lg` also increases horizontal padding and font-size."],
  ["Textarea", ".textarea-sm", ".textarea-lg", ".textarea", "Minimum height, not `height`. `lg` also increases horizontal padding and font-size. Uses its own values, not `md`."],
  ["Tabs", ".tabs-sm", ".tabs-lg", ".tabs", "Trigger height; `lg` also increases horizontal padding and font-size. Content is unaffected. Uses its own `md`, not `--control-height-md`."],
  ["Avatar", ".avatar-sm", ".avatar-lg", ".avatar", "`--size`, independent of `--control-height-*`. `.avatar-more` can use the same size."],
  ["Spinner", ".spinner-sm", ".spinner-lg", ".spinner", "Width and height, independent of `--control-height-*`. `.spinner-custom` can use the same size."],
];

const ALL_COMPONENTS = [
  "Accordion", "AmbientBackground", "Attachment", "Avatar", "Badge", "Breadcrumb", "Button",
  "Calendar", "Card", "Carousel", "Chart", "Checkbox", "CodeBlock", "Combobox", "Command",
  "ContextMenu", "DatePicker", "Dialog", "DropdownMenu", "Empty", "Field", "HoverCard", "Input",
  "Item", "Kbd", "Label", "MetricCard", "Modal", "NativeSelect", "NavigationMenu", "Pagination",
  "Popover", "Progress", "Radio", "Resizable", "ScrollArea", "Select", "Separator", "Sheet",
  "Sidebar", "Skeleton", "Slider", "Spinner", "Switch", "Table", "Tabs", "Textarea", "Toast",
  "ToggleGroup", "Tooltip",
];

const SIZED_NAMES = SIZED_COMPONENTS.map(([name]) => name);
const NO_SIZE_COMPONENTS = ALL_COMPONENTS.filter((name) => !SIZED_NAMES.includes(name));

const table = (headers, rows) => `
  <div class="table-scroll">
    <table class="table">
      <thead><tr>${headers.map((header) => `<th class="table-head">${header}</th>`).join("")}</tr></thead>
      <tbody>${rows.map((row) => `<tr>${row.map((cell) => `<td class="table-cell">${cell}</td>`).join("")}</tr>`).join("")}</tbody>
    </table>
  </div>`;

const sizedRows = SIZED_COMPONENTS.map(([name, sm, lg, target, notes]) => [
  `<strong>${name}</strong>`,
  `<code>${sm}</code>`,
  `<code>${lg}</code>`,
  `<code>${target}</code>`,
  notes,
]);

const layer = (title, markup) => `<section class="stack" style="gap:var(--spacing-3);width:100%"><h3 class="heading-2">${title}</h3>${markup}</section>`;

export default { title: "Foundations/Sizing" };

export const Overview = {
  render: () =>
    view(
      [
        `<div class="stack" style="gap:var(--spacing-3);width:100%"><h2 class="heading-1">Size system</h2><p class="body" style="margin:0">Four layers, from general to specific. <strong>Explicit per-control <code>size</code> is the last tool.</strong> First use scale, device, and density.</p></div>`,
        layer(
          "1. Scale",
          `<p class="detail" style="margin:0">Every default control starts at <code>md</code>. Shared tokens are <code>--control-height-sm</code>, <code>--control-height-md</code>, <code>--control-height-lg</code>; <code>--control-height</code> aliases <code>md</code>. Components read <code>var(--control-h, var(--control-height-md))</code> when they use shared height, unless their own size table says otherwise.</p>` +
            table(
              ["Token / level", "Base", "What it controls"],
              [
                ["<code>sm</code> / <code>--control-height-sm</code>", "<code>calc(var(--u) * 6)</code>; 24px at base", "Smaller per-control height."],
                ["<code>md</code> / <code>--control-height-md</code>", "<code>calc(var(--u) * 7)</code>; 28px at base", "Default shared control height. No <code>.component-md</code>; use no size class."],
                ["<code>lg</code> / <code>--control-height-lg</code>", "<code>calc(var(--u) * 8)</code>; 32px at base", "Larger per-control height."],
                ["<code>--u</code>", "<code>0.25rem</code>", "Global scale. Changes scale; not a per-device responsive framework."],
              ],
            ),
        ),
        layer(
          "2. Device, automatic",
          `<p class="detail" style="margin:0"><code>@media (pointer: coarse)</code> raises shared sizes. No <code>[data-input]</code> required.</p>` +
            table(
              ["Level", "Coarse pointer", "Fine pointer default"],
              [
                ["<code>sm</code>", "<code>calc(var(--u) * 10)</code>; 40px at base", "24px at base"],
                ["<code>md</code>", "<code>calc(var(--u) * 11)</code>; 44px at base", "28px at base; target touch size on coarse"],
                ["<code>lg</code>", "<code>calc(var(--u) * 12)</code>; 48px at base", "32px at base"],
              ],
            ),
        ),
        layer(
          "3. Context, density",
          `<p class="detail" style="margin:0"><code>[data-density="compact"]</code> on a container. On <code>@media (pointer: fine)</code>, <code>sm</code>, <code>md</code>, <code>lg</code> lower one multiplier. Compact also reduces inherited <code>--u</code>. <code>[data-input="touch"]</code> remains supported; it sets <code>md</code>, legacy <code>--control-height</code>, <code>--control-box</code>; touch <code>md</code> is restored inside compact when both attributes are used.</p>` +
            table(
              ["Level", "Compact + fine", "Explicit always wins"],
              [
                ["<code>sm</code>", "<code>calc(var(--u) * 5);</code>", "<code>.component-sm</code> selects <code>sm</code>; <code>--control-h</code> set on the control wins."],
                ["<code>md</code>", "<code>calc(var(--u) * 6);</code>", "Default <code>md</code>; <code>[data-input=\"touch\"]</code> can restore touch <code>md</code>."],
                ["<code>lg</code>", "<code>calc(var(--u) * 7);</code>", "<code>.component-lg</code> selects <code>lg</code>; explicit <code>--control-h</code> wins."],
              ],
            ) +
            `<p class="caption">Concrete rendered check at base <code>U=4px</code>: compact <code>sm/md/lg</code> =17.5 / 21 / 24.5px; coarse =40 / 44 / 48px. Inside compact, chosen <code>sm</code> means compact <code>sm</code>, not frozen base <code>sm</code>.</p>`,
        ),
        layer(
          "4. Exception, per-control size",
          `<p class="detail" style="margin:0">Use <code>size=sm</code> shorthand conceptually as classes. Real classes are <code>.component-sm</code> / <code>.component-lg</code>, plus no class for <code>md</code>. Classes set <code>--control-h</code> on the control itself. <code>--control-h</code> has highest priority over <code>md</code>, context, and device. It can reference <code>sm</code> / <code>md</code> / <code>lg</code>, which themselves may respond to context. No <code>xs</code>, <code>xl</code>, responsive <code>md:</code>, <code>lg:</code>, or <code>size</code> on unlisted components.</p>` +
            `<pre style="margin:0;padding:var(--spacing-3);overflow-x:auto"><code>&lt;button class="btn btn-lg"&gt;Save&lt;/button&gt;
&lt;input class="input input-sm"&gt;
&lt;div class="select select-lg"&gt;...&lt;/div&gt;</code></pre>`,
        ),
        layer("Components with size", table(["Component", "Small", "Large", "Applied to", "Notes"], sizedRows)),
        layer(
          "Components without size",
          `<p class="detail" style="margin:0">No <code>.component-sm</code> / <code>.component-lg</code> and no <code>size</code>. They retain one size plus any documented variants. Other component ` + "`size`" + `, ` + "`xs`, `xl`" + `, responsive sizes, and context-specific size are not added.</p>` +
            `<ul class="grid" style="--grid-min:180px;margin:0">${NO_SIZE_COMPONENTS.map((name) => `<li class="item"><span class="item-title">${name}</span></li>`).join("")}</ul>` +
            `<p class="caption">Dialog, Modal, Sheet, Card, Badge, Switch, Checkbox, Radio, Slider, Progress, Toast, Tooltip receive no <code>size</code>.</p>`,
        ),
        layer(
          "When to use which",
          `<ol class="stack" style="gap:var(--spacing-2);margin:0">
            <li><strong>Scale:</strong> adjust global <code>--u</code>, contexts, or shared <code>--control-height-*</code>; no per-control class.</li>
            <li><strong>Device:</strong> rely on <code>pointer: coarse</code>; explicitly choose <code>[data-input="touch"]</code> only when needed.</li>
            <li><strong>Density:</strong> apply <code>[data-density="compact"]</code> to a container.</li>
            <li><strong>Exception:</strong> add <code>.component-sm</code> / <code>.component-lg</code>, or set <code>--control-h</code> on the control itself. Not wrappers.</li>
          </ol>` +
            `<p class="detail" style="margin:0">Also see <code>Sizes</code>, <code>Density</code>, <code>docs/RULES.md</code>, and <code>docs/RESPONSIVE.md</code>. Size explicitly only when shared scale, device, and density do not produce the intended result.</p>`,
        ),
      ].join(""),
      "display:flex;flex-direction:column;gap:calc(var(--u) * 8);width:100%",
    ),
};
