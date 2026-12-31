# Development principles

- Before changing a feature, trace its public API, implementation, consumers, tests, documentation, and playground examples.
- Identify the root cause and the module that owns the behavior. Rework that design when a new requirement exposes a structural problem.
- Keep one source of truth for shared rules. Consolidate duplicate paths and remove obsolete code in the same change.
- Extract abstractions only for shared behavior. Keep domain-specific rules close to the code that uses them.
- Preserve public APIs and existing behavior outside the intended change. Capture boundary cases in regression tests before refactoring.
- Keep naming, types, and file organization consistent across packages. Update affected examples and consumer checks alongside the implementation.
- Run focused tests during development, then verify the workspace with `pnpm type-check` and `pnpm release:check`. Report any checks that could not run.

## Conventions

- No unnecessary comments — only add when the WHY is non-obvious
- CSS: Tailwind utility classes + CSS custom properties for theming

## Changing a contract

Start with the [package spec](../README.md). Identify the state owner, public callers, and the observable behavior before editing. For changes to ownership or multiple packages, write a proposal in `docs/design/` with affected contracts, alternatives, migration and verification. Move accepted behavior into the spec when implementing it. Record durable tradeoffs in [decisions](../decisions/README.md).
