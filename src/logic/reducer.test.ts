import { describe, expect, it } from 'vitest'
import { display, press, toActions } from '../test/press'
import { MAX_DIGITS } from './reducer'
import { initialState } from './types'

describe('calculatorReducer', () => {
  describe('4.1 digits and decimal point', () => {
    it.each([
      ['123', '123'],
      ['1'.repeat(MAX_DIGITS + 3), '1'.repeat(MAX_DIGITS)],
      ['1.' + '2'.repeat(MAX_DIGITS), '1.' + '2'.repeat(MAX_DIGITS - 1)],
      ['007', '7'],
      ['0', '0'],
      ['00.5', '0.5'],
      ['.5', '0.5'],
      ['1+.5', '1 + 0.5'],
      ['1.2.3', '1.23'],
      ['1..', '1.'],
    ])('typing %s shows %s', (keys, expression) => {
      expect(display(keys)[0]).toBe(expression)
    })

    it('replaces a negative zero with the typed digit and keeps the sign', () => {
      expect(display('0±5')[0]).toBe('−5')
    })
  })

  describe('4.2 operators', () => {
    it.each([
      ['5+*', '5 ×'],
      ['5+-/', '5 ÷'],
      ['+', ''],
      ['-5', '5'],
      ['*/', ''],
      ['5.+2', '5. + 2'],
    ])('typing %s shows %s', (keys, expression) => {
      expect(display(keys)[0]).toBe(expression)
    })
  })

  describe('4.3 sign button', () => {
    it.each([
      ['3*7±', '3 × (−7)'],
      ['3*7±±', '3 × 7'],
      ['7±', '−7'],
      ['±', ''],
      ['3*±', '3 ×'],
      ['0.5±', '−0.5'],
    ])('typing %s shows %s', (keys, expression) => {
      expect(display(keys)[0]).toBe(expression)
    })

    it('flips the result after = and continues from it', () => {
      expect(display('2+3=±')).toEqual(['−5', ''])
      expect(display('2+3=±+1')).toEqual(['−5 + 1', '−4'])
    })

    it('lets you type more digits after flipping a result', () => {
      expect(display('2+3=±1')).toEqual(['−51', ''])
    })
  })

  describe('4.4 equals', () => {
    it.each([
      ['2+3*4=', '14'],
      ['10-4/2=', '8'],
      ['7*6=', '42'],
      ['1/4=', '0.25'],
      ['.1+.2=', '0.3'],
      ['3*7±=', '−21'],
    ])('%s gives %s', (keys, result) => {
      expect(display(keys)[1]).toBe(result)
    })

    it('shows the finished expression above the result', () => {
      expect(display('2+3*4=')).toEqual(['2 + 3 × 4 =', '14'])
    })

    it('does nothing with an operator at the end', () => {
      expect(press('5+=')).toEqual(press('5+'))
    })

    it('does nothing with a single number', () => {
      expect(press('5=')).toEqual(press('5'))
    })

    it('does nothing when pressed again after a result', () => {
      expect(press('2+3==')).toEqual(press('2+3='))
    })

    it('does nothing on an empty expression', () => {
      expect(press('=')).toEqual(initialState)
    })
  })

  describe('4.5 after a result', () => {
    it('continues from the result when an operator is pressed', () => {
      expect(display('2+3=*2')).toEqual(['5 × 2', '10'])
    })

    it('starts a new calculation when a digit is pressed', () => {
      expect(display('2+3=7')).toEqual(['7', ''])
    })

    it('starts a new calculation when . is pressed', () => {
      expect(display('2+3=.')).toEqual(['0.', ''])
    })

    it('ignores backspace', () => {
      expect(press('2+3=⌫')).toEqual(press('2+3='))
    })

    it('continues from a rounded result', () => {
      expect(display('.1+.2=*3=')).toEqual(['0.3 × 3 =', '0.9'])
    })

    it('does not let digits be typed into a result in scientific notation', () => {
      const big = '9'.repeat(MAX_DIGITS)
      const state = press(`${big}*${big}=±`)
      expect(state.tokens).toEqual([{ kind: 'number', value: '-1e+30' }])
      expect(press('5', state)).toEqual(state)
      expect(press('.', state)).toEqual(state)
    })
  })

  describe('4.6 clear and backspace', () => {
    it('C clears everything', () => {
      expect(press('2+3C')).toEqual(initialState)
      expect(press('2+3=C')).toEqual(initialState)
      expect(press('5/0=C')).toEqual(initialState)
    })

    it.each([
      ['123⌫', '12'],
      ['1⌫', ''],
      ['5+⌫', '5'],
      ['5+3⌫', '5 +'],
      ['3*7±⌫', '3 ×'],
      ['3*72±⌫', '3 × (−7)'],
      ['1.5⌫⌫', '1'],
      ['⌫', ''],
    ])('typing %s shows %s', (keys, expression) => {
      expect(display(keys)[0]).toBe(expression)
    })

    it('removes a scientific notation number in one step', () => {
      const big = '9'.repeat(MAX_DIGITS)
      expect(display(`${big}*${big}=+⌫⌫`)[0]).toBe('')
    })
  })

  describe('4.7 errors', () => {
    it('shows Error on division by zero', () => {
      expect(display('5/0=')).toEqual(['5 ÷ 0 =', 'Error'])
      expect(display('1+5/0*2=')).toEqual(['1 + 5 ÷ 0 × 2 =', 'Error'])
    })

    it('shows Error when the result overflows', () => {
      const big = '9'.repeat(MAX_DIGITS)
      const keys = big + `*${big}`.repeat(21) + '='
      expect(display(keys)[1]).toBe('Error')
    })

    it.each(['7', '.'])('starts fresh when %s is pressed after an error', (key) => {
      expect(press(`5/0=${key}`)).toEqual(press(key))
    })

    it.each(['+', '±', '⌫', '='])('only clears the error when %s is pressed', (key) => {
      expect(press(`5/0=${key}`)).toEqual(initialState)
    })
  })

  it('toActions rejects unknown keys', () => {
    expect(() => toActions('x')).toThrow('Unknown key')
  })
})
