# @loykin/unit

Small TypeScript formatters for bytes, bit rates, time, percentages,
currencies, numbers, throughput, and physical units.

```bash
pnpm add @loykin/unit
```

```ts
import { createFormatter, formatUnit, isUnitType } from '@loykin/unit'

formatUnit(1536, { unit: 'bytes', decimals: 1 }) // "1.5 KB"

const duration = createFormatter({ unit: 'duration' })
duration(3600000) // "1 h"

const delta = createFormatter({ unit: 'percentpoint', decimals: 1, signed: true })
delta(-1.26) // "-1.3%p"
delta(1.26)  // "+1.3%p"
delta(0.01)  // "0.0%p"

formatUnit(1 / 3, { unit: 'none' }) // "0.333333"
formatUnit(88.1234567, { unit: 'none' }) // "88.1235"
formatUnit(29, { unit: 'none', suffix: ' dB' }) // "29 dB"
formatUnit(1234567, { unit: 'none', suffix: '건' }) // "1234567건"

function display(value: number, key: string) {
  return isUnitType(key)
    ? formatUnit(value, { unit: key, decimals: 1 })
    : formatUnit(value, { unit: 'none', decimals: 1, suffix: ' ' + key })
}
```

`percent` takes a percentage such as 42, while `percentunit` takes a fraction
such as 0.42. Both display 42%. Use `percentpoint` for a difference already
expressed in percentage points. Its label is always `%p`.

`signed` adds a plus sign to positive results and suppresses signs on rounded
zero. `suffix` is appended exactly as provided, including spaces, after any
built-in label. Use `none` for a custom label alone. Without `decimals`,
`none` preserves integers and rounds fractions to six significant digits.
For magnitudes of 100,000 or more, it keeps up to six decimal places so
large values such as 1234567.89 retain their integer digits.

`isUnitType` checks exact, case-sensitive unit names. Validate stored keys
before formatting to choose how to handle unknown names. An unrecognized
runtime key falls back to `none` and keeps the supplied formatting options.

See the [BaseKit repository](https://github.com/loykin/basekit) for the full
unit list and playground.
