import { labeled } from '../core/format'
import { scaled } from '../core/scale'

const durations = [
  [0.001, 'µs'], [1, 'ms'], [1000, 's'], [60_000, 'min'],
  [3_600_000, 'h'], [86_400_000, 'd'],
] as const

export const time = {
  ns: labeled(' ns'), us: labeled(' µs'), ms: labeled(' ms'), s: labeled(' s'),
  min: labeled(' min'), h: labeled(' h'), d: labeled(' d'),
  duration: scaled(durations, 1, '0 ms'),
  durationS: scaled(durations, 1000, '0 ms'),
}
