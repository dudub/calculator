import { describe, expect, it } from 'vitest'
import { MAX_RESULT_LENGTH, fitNumberText, formatExpression, formatNumberText, formatResult, operatorSymbol } from './format'

describe('formatResult', () => {
  it('hides floating point noise by rounding to 12 significant digits', () => {
    expect(formatResult(0.1 + 0.2)).toBe('0.3')
    expect(formatResult(1 / 3)).toBe('0.333333333333')
    expect(formatResult(2 / 3)).toBe('0.666666666667')
  })

  it('keeps whole numbers without a decimal point', () => {
    expect(formatResult(42)).toBe('42')
    expect(formatResult(-42)).toBe('-42')
  })

  it('shows zero and negative zero as 0', () => {
    expect(formatResult(0)).toBe('0')
    expect(formatResult(-0)).toBe('0')
  })

  it('uses plain notation just below the large limit', () => {
    expect(formatResult(999_999_999_999)).toBe('999999999999')
  })

  it('uses scientific notation from 1e12 up', () => {
    expect(formatResult(1e12)).toBe('1e+12')
    expect(formatResult(1_234_567_890_000_000)).toBe('1.23456789e+15')
    expect(formatResult(-2.5e20)).toBe('-2.5e+20')
  })

  it('uses plain notation at the small limit', () => {
    expect(formatResult(0.000001)).toBe('0.000001')
  })

  it('uses scientific notation below 0.000001', () => {
    expect(formatResult(0.0000001)).toBe('1e-7')
    expect(formatResult(-0.00000012345)).toBe('-1.2345e-7')
  })

  it('returns Error for non-finite values', () => {
    expect(formatResult(Infinity)).toBe('Error')
    expect(formatResult(NaN)).toBe('Error')
  })
})

describe('operatorSymbol', () => {
  it('maps operators to display symbols', () => {
    expect(operatorSymbol('+')).toBe('+')
    expect(operatorSymbol('-')).toBe('−')
    expect(operatorSymbol('*')).toBe('×')
    expect(operatorSymbol('/')).toBe('÷')
  })
})

describe('formatNumberText', () => {
  it('uses a real minus sign', () => {
    expect(formatNumberText('-7')).toBe('−7')
    expect(formatNumberText('7')).toBe('7')
  })
})

describe('formatExpression', () => {
  it('joins tokens with symbols and spaces', () => {
    expect(
      formatExpression([
        { kind: 'number', value: '2' },
        { kind: 'operator', value: '+' },
        { kind: 'number', value: '3' },
        { kind: 'operator', value: '*' },
      ]),
    ).toBe('2 + 3 ×')
  })

  it('wraps negative numbers after an operator in brackets, but not the first number', () => {
    expect(
      formatExpression([
        { kind: 'number', value: '-7' },
        { kind: 'operator', value: '/' },
        { kind: 'number', value: '-2' },
      ]),
    ).toBe('−7 ÷ (−2)')
  })

  it('returns an empty string for no tokens', () => {
    expect(formatExpression([])).toBe('')
  })
})

describe('fitNumberText', () => {
  it('keeps text that already fits', () => {
    expect(fitNumberText('78933332544')).toBe('78933332544')
    expect(fitNumberText('1234567890123456')).toBe('1234567890123456')
  })

  it('switches long numbers to scientific notation with fewer digits', () => {
    expect(fitNumberText('-0.000123456789012')).toBe('-1.2345678901e-4')
    expect(fitNumberText('-123456789012.345')).toBe('-1.23456789e+11')
  })

  it('keeps shortening until it fits the limit', () => {
    expect(fitNumberText('-1.23456789012e+300')).toBe('-1.23456789e+300')
    expect(fitNumberText('123456789', 5)).toBe('1e+8')
  })

  it('never returns more than the limit for any formatted result', () => {
    const values = [-0.000123456789012, -987654321.123456, 1 / 3, -1 / 7e-5, -1.7976931348623157e308, -5e-324]
    for (const value of values) {
      expect(fitNumberText(formatResult(value)).length).toBeLessThanOrEqual(MAX_RESULT_LENGTH)
    }
  })
})
