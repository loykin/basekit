# Testing

## Testing Conventions

- Unit/component tests live in `packages/<name>/src/__tests__/`
- Use **relative imports** in test files — path aliases are not available in Vitest project configs
  - ✓ `from '../datetime-utils'`
  - ✗ `from '@/datetime-utils'`

## Choose the smallest observable boundary

| Behavior | Check |
| --- | --- |
| Parser, formatter, store | Table of inputs, expected outputs, boundary values and invalid data |
| Draft hook | Open, edit, rerender with new props, cancel, reopen and apply |
| Async operation | Resolve requests out of order, including after cancellation or replacement |
| Component | Use actual user events and assert emitted values, focus or visible state |
| Package exports | Import the packed artifact in the [consumer fixture](../../scripts/verify-package-consumer.mjs) |

Run `pnpm test packages/<name>` while editing. For a regression, first reproduce the failing assertion on the old implementation. Link recurring problems from [failures](../failures/README.md).

Run `pnpm test:coverage` for the full workspace. Include unimported production files and review branches and functions separately. CI enforces workspace and per-package floors in [vitest.config.ts](../../vitest.config.ts). Inspect the local HTML report under `coverage/` when a floor fails. Review new behavior even when coverage is unchanged. jsdom cannot validate actual layout, so also check resizing and portal positioning in the Playground when those behaviors change.

## Commands

```bash
pnpm build            # build all packages (tsc + tsup + CSS)
pnpm test:coverage    # full suite with CI coverage checks
pnpm test             # vitest run (all packages)
pnpm lint             # eslint
pnpm type-check       # tsc --noEmit (all packages)
pnpm test:consumer    # verify published packages can be imported by a consumer app
pnpm release:check    # lint + test + build + test:consumer  ← full release gate
```
