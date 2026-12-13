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
    return trimExponential(rounded.toExponential(SIGNIFICANT_DIGITS - 1))
  }
  return String(rounded)
}

/** The most characters the result line can show; it is sized so this many always fit. */
export const MAX_RESULT_LENGTH = 16

/**
 * Shortens a number's text to at most maxLength characters by switching to
 * scientific notation with fewer digits, e.g. "-0.000123456789012" becomes "-1.2345678901e-4".
 */
export function fitNumberText(value: string, maxLength: number = MAX_RESULT_LENGTH): string {
  if (value.length <= maxLength) return value
  const number = Number(value)
  for (let digits = SIGNIFICANT_DIGITS - 1; digits > 0; digits--) {
    const text = trimExponential(number.toExponential(digits))
    if (text.length <= maxLength) return text
  }
  return number.toExponential(0)
}

function trimExponential(text: string): string {
  const [mantissa, exponent] = text.split('e')
  return `${mantissa.replace(/\.?0+$/, '')}e${exponent}`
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
