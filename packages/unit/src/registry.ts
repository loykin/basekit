import type { Factory } from './core/format'
import { siBytes, iecBytes, bits, bitRate, byteRate } from './units/bytes'
import { time } from './units/time'
import { numbers, currencies } from './units/number'
import { percentages, throughput, temperature, length, weight, angle, velocity } from './units/labels'

export const units = {
  ...siBytes, ...iecBytes, ...bits, ...bitRate, ...byteRate, ...time,
  ...numbers, ...currencies, ...percentages, ...throughput, ...temperature,
  ...length, ...weight, ...angle, ...velocity,
} satisfies Record<string, Factory>

export type UnitType = keyof typeof units
export type SIByteUnit = keyof typeof siBytes
export type IECByteUnit = keyof typeof iecBytes
export type BitUnit = keyof typeof bits
export type BitRateUnit = keyof typeof bitRate
export type ByteRateUnit = keyof typeof byteRate
export type TimeUnit = keyof typeof time
export type NumberUnit = keyof typeof numbers
export type CurrencyUnit = keyof typeof currencies
export type PercentUnit = keyof typeof percentages
export type ThroughputUnit = keyof typeof throughput
export type TemperatureUnit = keyof typeof temperature
export type LengthUnit = keyof typeof length
export type WeightUnit = keyof typeof weight
export type AngleUnit = keyof typeof angle
export type VelocityUnit = keyof typeof velocity

export function isUnitType(value: unknown): value is UnitType {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(units, value)
}
