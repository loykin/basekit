# Cron input

[Usage](../../packages/cron-input/README.md) · [Public API](../../packages/cron-input/src/index.ts) · [Tests](../../packages/cron-input/src/__tests__/)

Expressions have five fields in minute, hour, day of month, month and weekday order. Numeric bounds are 0–59, 0–23, 1–31, 1–12 and 0–7. Accept unsigned decimal integers, wildcards, positive wildcard steps within the field maximum, ordered inclusive ranges and comma lists. Validate whole tokens.

The parser maps recognized schedules to editable modes and preserves unsupported or invalid input as custom text. Both 0 and 7 denote Sunday. The weekly UI keeps at least one day selected. An empty programmatic list serializes to a wildcard.

The editor follows the [draft lifecycle](../patterns/lifecycle.md). The component disables Apply for invalid custom text. Headless callers should validate custom text before applying.
