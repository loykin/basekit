# Unit

[Usage](../../packages/unit/README.md) · [Public API](../../packages/unit/src/index.ts) · [Tests](../../packages/unit/src/__tests__/)

Unit definitions supply the runtime lookup and public unit types. isUnitType accepts exact registered strings. Both APIs share the same formatting rules. A reusable formatter captures the options at creation.

SI bytes auto-scale from bytes, while named SI sizes divide by their fixed factor. IEC names all select binary scaling. Duration uses milliseconds and durationS uses seconds. Promote rounded values that reach the next threshold.

Percent takes percentage values, percentunit scales fractions by 100, and percentpoint labels differences with %p. Signed output suppresses signs at rounded zero. Append suffixes verbatim. Unknown runtime keys use plain formatting with the supplied options.

For `none`, explicit `decimals` sets the number of decimal places. Otherwise integers pass through unchanged. Round non-integers below 100,000 in absolute value to six significant digits, including very small fractions. At or above that magnitude, round to at most six decimal places to preserve large counts. Omit trailing fractional zeros in automatic mode.
