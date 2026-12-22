export default {
  slug: "metric-card",
  when: [
    `Use MetricCard to show one key number with a label, trend, and optional actions.`,
    `Use it on dashboards and overview pages.`,
  ],
  avoid: [
    `Do not use MetricCard as a generic content card. Use Card instead.`,
    `Do not show a trend without a period or context label.`,
  ],
  minimal: {
    vanilla: `<div class="metric-card">
  <div class="metric-card-header">
    <span class="metric-card-title">Revenue</span>
  </div>
  <div class="metric-card-value">$12,400</div>
  <div class="metric-card-change"><span>+12%</span><span class="metric-card-change-label">this month</span></div>
  <div class="metric-card-footer"><span class="caption">Updated 2 minutes ago</span></div>
</div>`,
    react: `import { MetricCard } from "@nnavales/ui/react";

<MetricCard
  title="Revenue"
  value="$12,400"
  change="+12%"
  changeLabel="this month"
  trend="up"
  footer="Updated 2 minutes ago"
/>`,
    svelte: `<script>
  import { MetricCard } from "@nnavales/ui/svelte";
</script>

<MetricCard
  title="Revenue"
  value="$12,400"
  change="+12%"
  changeLabel="this month"
  trend="up"
  footer="Updated 2 minutes ago"
/>`,
  },
  examples: {
    vanilla: [
      [`Downward trend with action`, `<div class="metric-card">
  <div class="metric-card-header">
    <span class="metric-card-title">Churn</span>
    <span class="metric-card-actions"><button class="btn btn-icon" type="button" data-action="info" aria-label="Info">i</button></span>
  </div>
  <div class="metric-card-value">2.4%</div>
  <div class="metric-card-change"><span>-0.6%</span><span class="metric-card-change-label">vs last month</span></div>
</div>`],
      [`Clickable card`, `<div class="metric-card metric-card-sm" data-action="open">
  <div class="metric-card-header">
    <span class="metric-card-dot" aria-hidden="true"></span>
    <span class="metric-card-title">Open tickets</span>
  </div>
  <div class="metric-card-value">38</div>
</div>`],
    ],
    react: [
      [`Downward trend with action`, `import { Button, MetricCard } from "@nnavales/ui/react";

<MetricCard
  title="Churn"
  value="2.4%"
  change="-0.6%"
  changeLabel="vs last month"
  trend="down"
  inverse
  actions={<Button variant="ghost" icon aria-label="Info">i</Button>}
/>`],
      [`Small card`, `import { MetricCard } from "@nnavales/ui/react";

<MetricCard size="sm" title="Open tickets" value="38" footerSeparated footer="Assigned to you" />`],
    ],
    svelte: [
      [`Downward trend with action`, `<script>
  import { Button, MetricCard } from "@nnavales/ui/svelte";
</script>

<MetricCard
  title="Churn"
  value="2.4%"
  change="-0.6%"
  changeLabel="vs last month"
  trend="down"
  inverse
>
  {#snippet actions()}
    <Button variant="ghost" icon aria-label="Info">i</Button>
  {/snippet}
</MetricCard>`],
      [`Small card`, `<script>
  import { MetricCard } from "@nnavales/ui/svelte";
</script>

<MetricCard size="sm" title="Open tickets" value="38" footerSeparated footer="Assigned to you" />`],
    ],
  },
};
