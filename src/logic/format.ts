import type { Operator, Token } from './types'

const SIGNIFICANT_DIGITS = 12
const LARGE_LIMIT = 1e12
const SMALL_LIMIT = 1e-6

/**
 * Formats a calculation result for display: rounds to 12 significant digits
 * and switches to scientific notation for very large or very small values.
 */
export function formatResult(value: number): string {
  if (!Number.isFinite(value)) return 'Error'
  if (value === 0) return '0'

  const rounded = Number(value.toPrecision(SIGNIFICANT_DIGITS))
  const abs = Math.abs(rounded)
  if (abs >= LARGE_LIMIT || abs < SMALL_LIMIT) {
    const [mantissa, exponent] = rounded.toExponential(SIGNIFICANT_DIGITS - 1).split('e')
    // toExponential(11) always has a decimal point, so trailing zeros are safe to strip.
    const trimmed = mantissa.replace(/\.?0+$/, '')
    return `${trimmed}e${exponent}`
  }
  return String(rounded)
}

const OPERATOR_SYMBOLS: Record<Operator, string> = {
  '+': '+',
  '-': '−',
  '*': '×',
  '/': '÷',
}

export function operatorSymbol(operator: Operator): string {
  return OPERATOR_SYMBOLS[operator]
}

/** Shows a typed number with a real minus sign: "-7" becomes "−7". */
export function formatNumberText(value: string): string {
  return value.startsWith('-') ? `−${value.slice(1)}` : value
}

/**
 * Builds the expression line, e.g. "3 × (−7)".
 * Negative numbers after an operator are wrapped in brackets.
 */
export function formatExpression(tokens: readonly Token[]): string {
  return tokens
    .map((token, index) => {
      if (token.kind === 'operator') return operatorSymbol(token.value)
      const text = formatNumberText(token.value)
      return index > 0 && token.value.startsWith('-') ? `(${text})` : text
    })
    .join(' ')
}
