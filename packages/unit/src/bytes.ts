import type { SIByteUnit, IECByteUnit, BitUnit, BitRateUnit, ByteRateUnit } from './types';

function fixed(value: number, decimals?: number): string {
  if (decimals !== undefined) return value.toFixed(decimals);
  // Auto: drop trailing zeros
  const d = Math.abs(value) >= 100 ? 0 : Math.abs(value) >= 10 ? 1 : 2;
  return parseFloat(value.toFixed(d)).toString();
}

type Scale = [number, string];

function autoScale(value: number, scales: Scale[], decimals?: number): string {
  let index = 0;
  for (let candidate = scales.length - 1; candidate >= 0; candidate -= 1) {
    if (Math.abs(value) >= scales[candidate][0]) {
      index = candidate;
      break;
    }
  }

  while (index < scales.length - 1) {
    const [threshold] = scales[index];
    const [nextThreshold] = scales[index + 1];
    const rounded = Number(fixed(value / threshold, decimals));
    if (Math.abs(rounded) < nextThreshold / threshold) break;
    index += 1;
  }

  const [threshold, label] = scales[index];
  return `${fixed(value / threshold, decimals)} ${label}`;
}

// ─── SI bytes (1000) ─────────────────────────────────────────────────────────

const SI_SCALES: Scale[] = [
  [1, 'B'], [1e3, 'KB'], [1e6, 'MB'], [1e9, 'GB'], [1e12, 'TB'], [1e15, 'PB'],
];

const SI_FIXED_LABELS: Record<SIByteUnit, string> = {
  bytes: 'B', kbytes: 'KB', mbytes: 'MB', gbytes: 'GB', tbytes: 'TB', pbytes: 'PB',
};

const SI_FIXED_FACTORS: Record<SIByteUnit, number> = {
  bytes: 1, kbytes: 1e3, mbytes: 1e6, gbytes: 1e9, tbytes: 1e12, pbytes: 1e15,
};

export function formatSIBytes(value: number, unit: SIByteUnit, decimals?: number): string {
  if (unit === 'bytes') {
    return autoScale(value, SI_SCALES, decimals);
  }
  return `${fixed(value / SI_FIXED_FACTORS[unit], decimals)} ${SI_FIXED_LABELS[unit]}`;
}

// ─── IEC bytes (1024) ────────────────────────────────────────────────────────

const IEC_SCALES: Scale[] = [
  [1, 'B'], [1024, 'KiB'], [1024 ** 2, 'MiB'], [1024 ** 3, 'GiB'],
  [1024 ** 4, 'TiB'], [1024 ** 5, 'PiB'],
];

export function formatIECBytes(value: number, _unit: IECByteUnit, decimals?: number): string {
  // Always auto-scale from bytes for IEC units — unit name just signals IEC preference
  return autoScale(value, IEC_SCALES, decimals);
}

// ─── Bits ─────────────────────────────────────────────────────────────────────

const BIT_SCALES: Scale[] = [
  [1, 'b'], [1e3, 'Kb'], [1e6, 'Mb'], [1e9, 'Gb'],
];
const BIT_FIXED_FACTORS: Record<BitUnit, number> = {
  bits: 1, kbits: 1e3, mbits: 1e6, gbits: 1e9,
};

function formatBits(value: number, unit: BitUnit, decimals?: number): string {
  return autoScale(value * BIT_FIXED_FACTORS[unit], BIT_SCALES, decimals);
}

export default formatBits

// ─── Data rates ───────────────────────────────────────────────────────────────

const BPS_SCALES: Scale[] = [
  [1, 'bps'], [1e3, 'Kbps'], [1e6, 'Mbps'], [1e9, 'Gbps'], [1e12, 'Tbps'],
];
const BPS_FIXED_FACTORS: Record<BitRateUnit, number> = {
  bps: 1, Kbps: 1e3, Mbps: 1e6, Gbps: 1e9, Tbps: 1e12,
};

export function formatBitRate(value: number, unit: BitRateUnit, decimals?: number): string {
  return autoScale(value * BPS_FIXED_FACTORS[unit], BPS_SCALES, decimals);
}

const BYTE_RATE_SCALES: Scale[] = [
  [1, 'B/s'], [1e3, 'KBps'], [1e6, 'MBps'], [1e9, 'GBps'], [1e12, 'TBps'],
];
const BYTE_RATE_FIXED_FACTORS: Record<ByteRateUnit, number> = {
  Bps: 1, KBps: 1e3, MBps: 1e6, GBps: 1e9, TBps: 1e12,
};

export function formatByteRate(value: number, unit: ByteRateUnit, decimals?: number): string {
  return autoScale(value * BYTE_RATE_FIXED_FACTORS[unit], BYTE_RATE_SCALES, decimals);
}
