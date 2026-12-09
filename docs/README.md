# Documentation

| Document | What it answers |
|---|---|
| [Architecture](ARCHITECTURE.md) | Where things live and why |
| [Components](COMPONENTS.md) | How to add and validate a component |
| [Tokens](TOKENS.md) | The single scale and its contexts |
| [Rules](RULES.md) | The contract every component must follow |
| [Responsive layouts](RESPONSIVE.md) | Choose responsive primitives and test them |
| [Exports](EXPORTS.md) | How each medium is produced |
| [Workflow](WORKFLOW.md) | How to work component by component, and in what order |
| [Vendored code](VENDOR.md) | Which third-party code is frozen in `vendor/` |
| [Third-party notices](THIRD_PARTY_NOTICES.md) | Licenses and attribution |

License texts live in `docs/licenses/`.

Runtime dependencies: none. Everything in `devDependencies` is a build or
export tool, listed in `package.json` and explained in `ARCHITECTURE.md`.
