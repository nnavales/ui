export const BUTTON_FEATURED_EXAMPLES = [
  {
    title: "With icon",
    code: `<button type="button" class="btn">
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="2" aria-hidden="true">
    <path d="M20 6 9 17l-5-5" />
  </svg>
  Save changes
</button>`,
    bodyHtml: `<button type="button" class="btn"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg><span>Save changes</span></button>`,
  },
  {
    title: "Block",
    code: `<button type="button" class="btn btn-block">Continue</button>`,
    bodyHtml: `<div class="preview-demo-block"><button type="button" class="btn btn-block">Continue</button></div>`,
  },
] as const;
