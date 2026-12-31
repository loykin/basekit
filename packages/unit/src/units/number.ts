import { withSign, type Factory } from '../core/format'

function raw(value: number): string {
  if (Number.isInteger(value)) return String(value)
  // Once the integer part fills the precision budget, round only fractional digits.
  const rounded = Math.abs(value) >= 100_000 ? value.toFixed(6) : value.toPrecision(6)
  return String(Number(rounded))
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
