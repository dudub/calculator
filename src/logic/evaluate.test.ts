import { describe, expect, it } from 'vitest'
import { DivisionByZeroError, InvalidExpressionError, evaluate } from './evaluate'
import type { Token } from './types'

/** Parses "2 + 3 * 4" into tokens. */
function tokens(expression: string): Token[] {
  return expression.split(' ').map((part, i) =>
    i % 2 === 0 ? { kind: 'number', value: part } : { kind: 'operator', value: part as '+' | '-' | '*' | '/' },
  )
}

describe('evaluate', () => {
  it.each([
    ['7', 7],
    ['2 + 3', 5],
    ['10 - 4', 6],
    ['6 * 7', 42],
    ['20 / 8', 2.5],
  ])('handles a single operation: %s = %s', (expression, expected) => {
    expect(evaluate(tokens(expression))).toBe(expected)
  })

  it.each([
    ['2 + 3 * 4', 14],
    ['10 - 4 / 2', 8],
    ['2 * 3 + 4 * 5', 26],
    ['1 + 2 * 3 - 4 / 2', 5],
  ])('applies × and ÷ before + and −: %s = %s', (expression, expected) => {
    expect(evaluate(tokens(expression))).toBe(expected)
  })

  it.each([
    ['10 - 3 - 2', 5],
    ['100 / 10 / 2', 5],
    ['8 / 2 * 4', 16],
    ['1 - 2 + 3', 2],
  ])('works left to right within the same level: %s = %s', (expression, expected) => {
    expect(evaluate(tokens(expression))).toBe(expected)
  })

  it.each([
    ['-7 + 3', -4],
    ['3 * -7', -21],
    ['-6 / -3', 2],
    ['5 - -5', 10],
  ])('handles negative numbers: %s = %s', (expression, expected) => {
    expect(evaluate(tokens(expression))).toBe(expected)
  })

  it('handles decimals, including a trailing point', () => {
    expect(evaluate(tokens('1.5 * 2'))).toBe(3)
    expect(evaluate(tokens('5. + 0.5'))).toBe(5.5)
  })

  it('throws DivisionByZeroError when dividing by zero', () => {
    expect(() => evaluate(tokens('5 / 0'))).toThrow(DivisionByZeroError)
    expect(() => evaluate(tokens('1 + 5 / 0 * 2'))).toThrow(DivisionByZeroError)
  })

  it('throws InvalidExpressionError for malformed token lists', () => {
    expect(() => evaluate([])).toThrow(InvalidExpressionError)
    expect(() => evaluate(tokens('5 +').slice(0, 2))).toThrow(InvalidExpressionError)
    expect(() =>
      evaluate([
        { kind: 'operator', value: '+' },
        { kind: 'operator', value: '+' },
        { kind: 'number', value: '1' },
      ]),
    ).toThrow(InvalidExpressionError)
    expect(() =>
      evaluate([
        { kind: 'number', value: '1' },
        { kind: 'number', value: '2' },
        { kind: 'number', value: '3' },
      ]),
    ).toThrow(InvalidExpressionError)
  })
})
