import { withSign, type Factory } from '../core/format'

function raw(value: number): string {
  if (Number.isInteger(value)) return String(value)
  // Only shorten floating-point noise when the shorter decimal is within one
  // relative machine epsilon and preserves the integer part.
  const shorter = Number(value.toPrecision(15))
  if (!Number.isInteger(shorter) && Math.trunc(shorter) === Math.trunc(value) &&
      Math.abs(shorter - value) <= Math.abs(value) * Number.EPSILON) {
    return String(shorter)
  }
  return String(value)
}

function localized(options: Intl.NumberFormatOptions): Factory {
  return ({ locale = 'en-US', decimals, signed }) => new Intl.NumberFormat(locale, {
    ...options,
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
    signDisplay: signed ? 'exceptZero' : 'auto',
  }).format
}

export const numbers = {
  none: ({ decimals, signed }) => value =>
    withSign(decimals === undefined ? raw(value) : value.toFixed(decimals), signed),
  short: localized({ notation: 'compact' }),
  scientific: localized({ notation: 'scientific' }),
  locale: localized({}),
} satisfies Record<string, Factory>

function money(currency: string): Factory {
  return localized({ style: 'currency', currency })
}

export const currencies = {
  usd: money('USD'), eur: money('EUR'), krw: money('KRW'), jpy: money('JPY'),
  gbp: money('GBP'), cny: money('CNY'), inr: money('INR'), brl: money('BRL'),
  aud: money('AUD'), cad: money('CAD'), chf: money('CHF'), hkd: money('HKD'),
  sgd: money('SGD'),
}
