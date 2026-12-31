# Datetime range

[Usage](../../packages/datetime-range/README.md) · [Public API](../../packages/datetime-range/src/index.ts) · [Tests](../../packages/datetime-range/src/__tests__/)

Absolute values carry a Date. Relative values resolve at conversion time. URL values use epoch milliseconds, `now` or relative offsets. Invalid URL input falls back to now. Timestamp helpers expose seconds and milliseconds separately.

Apply requires two valid resolved dates with start strictly before end. Invalid input leaves the editor open with a validation error. Cancel restores committed values and clears errors. Presets commit directly. See the [draft lifecycle](../patterns/lifecycle.md).

Segment edits clamp days at month boundaries, including leap years. Display precision controls the time fields shown.
