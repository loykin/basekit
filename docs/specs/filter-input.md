# Filter input

[Usage](../../packages/filter-input/README.md) · [Public API](../../packages/filter-input/src/index.ts) · [Tests](../../packages/filter-input/src/__tests__/)

The parent supplies the value. Changes report the configured key and available options. FilterVariable forwards sibling values as filters and displays the label once. Single numbers and dates clear to null. Range edits preserve the other endpoint and use undefined for a cleared endpoint. Tags are trimmed and deduplicated.

Remote options activate immediately or on first open. Debounce the query, pass filters and an AbortSignal, and ignore obsolete completions. Falling below the minimum length clears options, errors and loading even when the previous fetch ignores abort.

Autocomplete closes on selection by default. Multi-select stays open by default. Explicit closeOnSelect overrides these defaults.
