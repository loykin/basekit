import { fixed, withSign, type Factory } from '../core/format'
import { scaled } from '../core/scale'

const si = [
  [1, 'B'], [1e3, 'KB'], [1e6, 'MB'], [1e9, 'GB'], [1e12, 'TB'], [1e15, 'PB'],
] as const

function fixedBytes([factor, label]: typeof si[number]): Factory {
  return ({ decimals, signed }) => value =>
    withSign(fixed(value / factor, decimals), signed) + ' ' + label
}

export const siBytes = {
  bytes: scaled(si), kbytes: fixedBytes(si[1]), mbytes: fixedBytes(si[2]),
  gbytes: fixedBytes(si[3]), tbytes: fixedBytes(si[4]), pbytes: fixedBytes(si[5]),
}

const binary = scaled([
  [1, 'B'], [1024, 'KiB'], [1024 ** 2, 'MiB'], [1024 ** 3, 'GiB'],
  [1024 ** 4, 'TiB'], [1024 ** 5, 'PiB'],
])

// All IEC names select binary auto-scaling from raw bytes.
export const iecBytes = {
  kibytes: binary, mibytes: binary, gibytes: binary, tibytes: binary, pibytes: binary,
}

const bitSizes = [[1, 'b'], [1e3, 'Kb'], [1e6, 'Mb'], [1e9, 'Gb']] as const
const bitRates = [
  [1, 'bps'], [1e3, 'Kbps'], [1e6, 'Mbps'], [1e9, 'Gbps'], [1e12, 'Tbps'],
] as const
const byteRates = [
  [1, 'B/s'], [1e3, 'KBps'], [1e6, 'MBps'], [1e9, 'GBps'], [1e12, 'TBps'],
] as const

export const bits = {
  bits: scaled(bitSizes), kbits: scaled(bitSizes, 1e3),
  mbits: scaled(bitSizes, 1e6), gbits: scaled(bitSizes, 1e9),
}

export const bitRate = {
  bps: scaled(bitRates), Kbps: scaled(bitRates, 1e3), Mbps: scaled(bitRates, 1e6),
  Gbps: scaled(bitRates, 1e9), Tbps: scaled(bitRates, 1e12),
}

export const byteRate = {
  Bps: scaled(byteRates), KBps: scaled(byteRates, 1e3), MBps: scaled(byteRates, 1e6),
  GBps: scaled(byteRates, 1e9), TBps: scaled(byteRates, 1e12),
}
