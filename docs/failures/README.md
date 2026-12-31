# Regression history

Search by symptom before changing a lifecycle or parser. Each entry records a reproduced sequence and points to its permanent check. Current behavior belongs to the linked spec.

| Symptom and reproduction | Cause and prevention | Contract and regression |
| --- | --- | --- |
| Search for two letters, delete one below the minimum, then resolve the old fetch. Stale options reappear. | The request counter only advanced on another fetch. Check the aborted signal before updating results, errors and loading. | [Filter input](../specs/filter-input.md) · [remote tests](../../packages/filter-input/src/__tests__/remote.test.tsx) |
| Start closing A, open B, then approve A. B disappears. | The approval used the current store without verifying the opening. Check the captured session after awaiting permission. | [Side panel](../specs/side-panel.md) · [lifecycle tests](../../packages/side-panel/src/__tests__/lifecycle.test.tsx) |
| A malformed step such as `*/5abc` or a range with an empty endpoint passes validation. | Prefix parsing and number coercion accepted malformed tokens. Validate each complete decimal token before checking bounds. | [Cron input](../specs/cron-input.md) · [grammar tests](../../packages/cron-input/src/__tests__/cron-utils.test.ts) |
| Applying a range with an invalid Date succeeds. | An unordered comparison with NaN returned false. Require a strictly ascending pair. | [Datetime range](../specs/datetime-range.md) · [range tests](../../packages/datetime-range/src/__tests__/datetime-utils.test.ts) |
| Start with no tabs and open the first one. The body reserves no space. | The observer ran once before the bar existed. Tie its lifetime to visibility and release the height when hidden. | [Control bar](../specs/control-bar.md) · [lifecycle tests](../../packages/control-bar/src/__tests__/lifecycle.test.tsx) |
| Plain formatting changed 1234567 to 1234570. The first fix then displayed all digits of 1/3. | A single precision rule lost either integer accuracy or compact fractions. Test both sides of the precision boundary and explicit decimals. | [Unit](../specs/unit.md) · [precision tests](../../packages/unit/src/__tests__/options.test.ts) |
