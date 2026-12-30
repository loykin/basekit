import type { DisplayOptions, Formatter } from './core/format'
import { isUnitType, units, type UnitType } from './registry'

export interface FormatterOptions extends DisplayOptions {
  unit: UnitType
  /** Appended verbatim, including any leading space, after the built-in unit. */
  suffix?: string
}

/** Resolve the unit and its formatting options once for a series of values. */
export function createFormatter(options: FormatterOptions): Formatter {
  const { unit, suffix } = options
  const factory = isUnitType(unit) ? units[unit] : units.none
  const format = factory(options)
  return suffix ? value => format(value) + suffix : format
}

export function formatUnit(value: number, options: FormatterOptions): string {
  return createFormatter(options)(value)
}
