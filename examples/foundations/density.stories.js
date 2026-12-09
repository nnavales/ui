import { view } from "../view.js";

const filters = `
  <div class="cluster" style="align-items:center;gap:var(--spacing-2);margin-block-end:var(--spacing-3)">
    <input class="input" value="Filter" aria-label="Filter" style="width:160px">
    <div class="select" style="width:150px"><button class="select-trigger" type="button"><span class="select-value">Status</span></button></div>
    <button class="btn" type="button">Reset</button>
    <button class="btn btn-action" type="button">Apply</button>
    <button class="btn btn-sm" type="button">Small</button>
    <button class="btn btn-lg" type="button">Large</button>
  </div>`;

const table = `
  <div class="table-scroll">
    <table class="table">
      <thead><tr><th class="table-head">Name</th><th class="table-head">Status</th><th class="table-head">Amount</th></tr></thead>
      <tbody>
        <tr><td class="table-cell">Alpha</td><td class="table-cell">Active</td><td class="table-cell">$120</td></tr>
        <tr><td class="table-cell">Beta</td><td class="table-cell">Pending</td><td class="table-cell">$80</td></tr>
        <tr><td class="table-cell">Gamma</td><td class="table-cell">Closed</td><td class="table-cell">$45</td></tr>
      </tbody>
    </table>
  </div>`;

const panel = (label, density = false) =>
  `<div class="stack" style="gap:var(--spacing-3);min-width:0"${density ? ' data-density="compact"' : ""}>` +
  `<span class="caption">${label}</span>${filters}${table}</div>`;

export default { title: "Foundations/Density" };

export const Overview = {
  render: () =>
    view(
      `<div class="grid" style="--grid-min:320px;width:100%">${panel("Outside compact")}${panel("Inside compact", true)}</div>`,
      "display:flex;flex-direction:column;gap:calc(var(--u) * 4);width:100%",
    ),
};
