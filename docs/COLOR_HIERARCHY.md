# Color hierarchy

## 1. Surface hierarchy

The interface uses two background tones that alternate to establish visual depth:

- Page backgrounds use `--bg`.
- Raised surfaces use `--surface`.
- Nested surfaces use the background tone opposite to their parent.
- Further nesting continues alternating between both tones.

**Rule:** Every nested surface uses the background tone opposite to its parent.

`--bg` → `--surface` → `--bg` → `--surface`

`--hover` is reserved for interaction states. It is not a third background level.

## 2. Interface controls

Interface controls follow the variant of their containing surface.

This includes both standalone interface controls and controls provided by components.

- On `--bg`: use `ghost`.
- On `--surface`: use `default`.

## 3. User-provided controls

User-provided controls follow these variants:

- On `--bg`: use `default`.
- On `--surface`: use `secondary`.

## 4. Control group consistency

Controls belonging to the same visual group must share the same background color, regardless of component type, variant, or ownership.

**Rule:** All controls within a visual group must have matching background colors.

## 5. Action hierarchy

The affirmative action uses `.btn-action`.

Other actions follow the surface-based variant rules.
