import { fixed, withSign, type Factory } from './format'

type Scale = readonly [threshold: number, label: string]

export function scaled(scales: readonly Scale[], multiplier = 1, zero?: string): Factory {
  return ({ decimals, signed }) => input => {
    const value = input * multiplier
    if (value === 0 && zero !== undefined) return zero

    let index = 0
    while (index + 1 < scales.length && Math.abs(value) >= scales[index + 1][0]) index++

    // Rounding can promote a value across the next unit boundary.
    let text = fixed(value / scales[index][0], decimals)
    while (index + 1 < scales.length &&
      Math.abs(Number(text)) >= scales[index + 1][0] / scales[index][0]) {
      index++
      text = fixed(value / scales[index][0], decimals)
    }
    return withSign(text, signed) + ' ' + scales[index][1]
  }
}
