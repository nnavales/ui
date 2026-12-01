# How to work per component

Working agreement for when we request changes component by component.

## Minimum input

```
Component: <name>
Change:    <what to modify>
Criterion: <how to verify it's right>
```

Without a criterion, I have to guess what "right" means, and that's what costs the most time.

## Per-component loop

1. **Read** the component's CSS + TS + story and state its current contract: `data-*` attributes, events it emits, public API.
2. **State the contract before touching anything** (2–3 lines). If something doesn't add up, correct course before writing code.
3. **Change only that component.** Don't touch `src/styles/`, `internal/`, or neighboring components unless explicitly asked.
4. **Verify in steps:**
   - `npm run dev` with HMR to see the change instantly (zero builds).
   - `npm run check` (0.5 s): tokens and types.
   - `node ports/web/check.mjs --only=<group>` (~1–3 s): the same style sweep, over less DOM.
   - `npm run build` and `npm run export` only when the change is visual or an artifact is needed.
5. **Don't commit** unless explicitly asked. If asked, one commit per component: `component(<name>): <change>`.

## Work order: impact, not difficulty

What the most other things depend on goes first; difficulty only breaks ties within a level. The live order is in `ports/web/groups.js`:

| Level | Group                  | Criterion                                                           |
| ----- | ---------------------- | ------------------------------------------------------------------- |
| 0     | Introduction           | Orientation                                                         |
| 1     | Cross-cutting base     | Used by almost every story (Button, Icons, layout)                  |
| 2     | Shared primitives      | Other controllers depend on them (Select, Modal, Popover, Calendar) |
| 3     | Leaf controls          | Nothing depends on them                                             |
| 4     | Structure and overlays | Positioning, focus, keyboard                                        |
| 5     | Composites             | Depend on almost everything above                                   |

Above all of them: `src/styles/` (tokens, themes, utilities). It isn't in the catalog, but it has the largest blast radius.

## Limits that apply without repeating them

- Don't touch tokens, themes, or utilities unless it's an explicit systemic change.
- Don't "take the opportunity" to refactor the neighboring component.
- Don't change public event or attribute names: it breaks stories and consumers.
- No component reads another component's private state; compositions go through the public API.
- The full style sweep runs before a commit, not on every change.

## Catalog filters

- `?only=<group>` or `?only=<component>` in the catalog URL.
- `node ports/web/check.mjs --only=<group|component>` to verify only that scope.
