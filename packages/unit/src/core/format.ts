export interface DisplayOptions {
  /** Use exactly this many decimal places where supported. */
  decimals?: number
  /** BCP 47 locale for Intl numbers and currencies. Defaults to en-US. */
  locale?: string
  /** Show a plus sign for positive values after rounding. */
  signed?: boolean
}

export type Formatter = (value: number) => string
export type Factory = (options: DisplayOptions) => Formatter

export function fixed(value: number, decimals?: number): string {
  if (decimals !== undefined) return value.toFixed(decimals)
  const magnitude = Math.abs(value)
  const digits = magnitude >= 100 ? 0 : magnitude >= 10 ? 1 : 2
  return String(Number(value.toFixed(digits)))
}

export function withSign(text: string, signed?: boolean): string {
  if (!signed) return text
  const rounded = Number(text)
  if (rounded === 0) return text.replace(/^-/, '')
  return rounded > 0 ? '+' + text : text
}

export function labeled(label: string, multiplier = 1): Factory {
  return ({ decimals, signed }) => value =>
    withSign(fixed(value * multiplier, decimals), signed) + label
}
