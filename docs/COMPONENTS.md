# Components

Adding a component is creating two files, sometimes three. No build script or
style manifest needs editing: directories are discovered automatically.

## Steps

1. **Styles** — `src/components/<name>/<name>.css`
   Use global tokens: `var(--spacing-*)`, `var(--text-*)`, `var(--control-*)`,
   semantic colors and `data-*` states. No local custom properties except
   `--width` and `--height`, allowed only in the ten components listed in
   [RULES.md](RULES.md), always with a default derived from `--u`. No raw px
   except hairlines (`1px`, `1.5px`, `0.5px`) and viewport envelopes.

2. **Behavior** — `src/components/<name>/<name>.ts` (only if needed)
   A controller with `init`, and `destroy` when it installs observers or
   listeners. Never hardcode layout numbers: compute from the DOM or toggle a
   context class. Read tokens through `resolveToken()` from
   `src/internal/environments.ts`.

3. **Public API** — one line in `src/internal/exports.ts`
   This file is the single list of exported components. Add the class there;
   both the ESM and Classic entry points pick it up.

4. **Example** — `examples/<group>/<name>.stories.js`
   At minimum a `Default` story, plus `Variants` and `States` where they apply.
   See `examples/README.md` for the format.

## Example format

```js
export default { title: "Foundations/MyComponent" };

export const Default = { render: () => view(`<div class="my-component">…</div>`) };

export const States = {
  render: () => view(`… data-disabled aria-disabled="true" …`),
};
```

`render` returns a real DOM node. For interactive components, do setup in
`beforeEach` and return its cleanup; pin open/active states with `data-*`
attributes so captures are stable.

## Validation

```bash
npm run check       # token contract + TypeScript
npm run build       # all artifacts + browser assertions
npm run export      # PDF and PNG
```

Run `npm run dev` to see the examples with hot reload. The catalog lives in
`ports/web/`. Tokens and full conventions are in [TOKENS.md](TOKENS.md) and
[RULES.md](RULES.md).
