import { Popover } from "ui-library";
const floating = ({ kind = "popover", side = "bottom" } = {}) => {
  const root = document.createElement("div");
  if (kind === "popover") {
    root.className = "popover";
    root.dataset.side = side;
    root.dataset.align = "center";
    root.innerHTML = `
      <button class="btn" type="button">Open popover</button>
      <div class="popover-content">
        <div class="popover-header">
          <p class="popover-title">Dimensions</p>
          <p class="popover-description">Adjust the layout from this panel.</p>
        </div>
        <div class="field">
          <label class="label" for="popover-width">Width</label>
          <input class="input input-secondary" id="popover-width" type="text" value="320px">
        </div>
      </div>`;
  } else if (kind === "tooltip") {
    root.className = "tooltip";
    root.dataset.side = "top";
    root.innerHTML = `
      <button class="btn" type="button">Hover me</button>
      <div class="tooltip-content" role="tooltip">Copy the item ID to your clipboard.</div>`;
  } else {
    root.className = "hover-card";
    root.dataset.side = "bottom";
    root.innerHTML = `
      <button class="btn btn-link" type="button">@ada</button>
      <div class="hover-card-content">
        <p class="field-title">Ada Lovelace</p>
        <p class="field-description">Mathematician and the first computer programmer.</p>
      </div>`;
  }
  return root;
};

const openOnPlay = ({ canvasElement }) => {
  const host = canvasElement.querySelector(".popover, .tooltip, .hover-card");
  if (host && host._popover) host._popover.open();
};

const renderFloating = (options) => () => {
  const root = floating(options);
  Popover.init(root);
  return root;
};

export default {
  title: "Forms/Popover",
};

export const Default = {
  render: renderFloating({}),
};

export const Open = {
  render: renderFloating({}),
  play: openOnPlay,
};

export const TooltipOpen = {
  render: renderFloating({ kind: "tooltip" }),
  play: openOnPlay,
};

export const HoverCardOpen = {
  render: renderFloating({ kind: "hover-card" }),
  play: openOnPlay,
};

export const Sides = {
  // The panel flips to the opposite side when there is not enough room, so
  // each trigger sits far enough from the viewport edges for its named side.
  parameters: { layout: "fullscreen" },
  render: () => {
    const root = document.createElement("div");
    root.style.cssText = "position:relative;width:100%;height:100vh;min-height:600px";
    const note = document.createElement("p");
    note.className = "type-caption";
    note.style.cssText = "position:absolute;top:16px;left:16px;margin:0";
    note.textContent = "Each button requests a side; the panel flips only when there is not enough room.";
    root.append(note);
    [
      ["top", 30, 43],
      ["bottom", 62, 43],
      ["left", 30, 62],
      ["right", 62, 78],
    ].forEach(([side, x, y]) => {
      const host = floating({ side });
      host.style.cssText = `position:absolute;left:${x}%;top:${y}%`;
      host.querySelector("button").textContent = `Open ${side}`;
      root.append(host);
    });
    Popover.init(root);
    return root;
  },
  play: ({ canvasElement }) => {
    canvasElement.querySelectorAll(".popover").forEach((host) => host._popover?.open());
  },
};

export const Gallery = {
  render: () => {
    const root = document.createElement("div");
    root.className = "field-group";
    root.innerHTML = `
      <div><p class="field-title">Popover</p><div data-specimen></div></div>
      <div><p class="field-title">Tooltip</p><div data-specimen></div></div>
      <div><p class="field-title">Hover card</p><div data-specimen></div></div>`;
    const hosts = root.querySelectorAll("[data-specimen]");
    hosts[0].append(floating({}));
    hosts[1].append(floating({ kind: "tooltip" }));
    hosts[2].append(floating({ kind: "hover-card" }));
    Popover.init(root);
    return root;
  },
};
