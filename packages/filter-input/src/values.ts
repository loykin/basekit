import type { DateRangeValue, FilterOption, FilterOptionValue, FilterValue, NumberRangeValue } from './types'

export function stringifyValue(value: FilterOptionValue) {
  return String(value)
}

export function normalizeText(value: FilterValue) {
  if (value === null || value === undefined) return ''
  return String(value)
}

export function toMultiValue(value: FilterValue): FilterOptionValue[] {
  if (!Array.isArray(value)) return []
  return value
}

export function getDateRange(value: FilterValue): DateRangeValue {
  if (!value || Array.isArray(value) || typeof value !== 'object') return {}
  return value as DateRangeValue
}

export function getNumberRange(value: FilterValue): NumberRangeValue {
  if (!value || Array.isArray(value) || typeof value !== 'object') return {}
  return value as NumberRangeValue
}

export function optionMatches(option: FilterOption, value: FilterOptionValue) {
  return option.value === value || stringifyValue(option.value) === stringifyValue(value)
}

export function selectedOptions<TMeta>(options: FilterOption<TMeta>[], value: FilterValue): FilterOption<TMeta>[] {
  if (Array.isArray(value)) {
    return value.map((item) => options.find((option) => optionMatches(option, item)) ?? {
      label: stringifyValue(item),
      value: item,
    } as FilterOption<TMeta>)
  }

  if (value === null || value === undefined || typeof value === 'object') return []
  const option = options.find((item) => optionMatches(item, value))
  return option ? [option] : [{ label: stringifyValue(value), value } as FilterOption<TMeta>]
}

export function valueFromString(value: string, options: FilterOption[]) {
  const option = options.find((item) => stringifyValue(item.value) === value)
  return option?.value ?? value
}
