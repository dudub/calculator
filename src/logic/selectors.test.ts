import { describe, expect, it } from 'vitest'
import { press } from '../test/press'
import { selectDisplay, selectPreview } from './selectors'
import { initialState } from './types'

describe('selectPreview', () => {
  it.each([
    ['2+3*4', '14'],
    ['.1+.2', '0.3'],
    ['3*7±', '-21'],
  ])('shows a live result for %s', (keys, preview) => {
    expect(selectPreview(press(keys))).toBe(preview)
  })

  it.each([
    ['empty', ''],
    ['a single number', '12'],
    ['a trailing operator', '2+3*'],
    ['division by zero', '5/0'],
  ])('is empty for %s', (_, keys) => {
    expect(selectPreview(press(keys))).toBe('')
  })

  it('is empty when the value overflows', () => {
    const big = '9'.repeat(15)
    expect(selectPreview(press(big + `*${big}`.repeat(21)))).toBe('')
  })
})

describe('selectDisplay', () => {
  it('shows 0 when empty', () => {
    expect(selectDisplay(initialState)).toEqual({ expression: '', result: '0', resultKind: 'empty' })
  })

  it('shows the expression without a result for a single number', () => {
    expect(selectDisplay(press('12'))).toEqual({ expression: '12', result: '', resultKind: 'empty' })
  })

  it('shows a preview while typing', () => {
    expect(selectDisplay(press('2+3*4'))).toEqual({ expression: '2 + 3 × 4', result: '14', resultKind: 'preview' })
  })

  it('shows a negative preview with a real minus sign', () => {
    expect(selectDisplay(press('2-5')).result).toBe('−3')
  })

  it('shows the result after =', () => {
    expect(selectDisplay(press('2+3*4='))).toEqual({ expression: '2 + 3 × 4 =', result: '14', resultKind: 'result' })
  })

  it('shows Error after division by zero', () => {
    expect(selectDisplay(press('5/0='))).toEqual({ expression: '5 ÷ 0 =', result: 'Error', resultKind: 'error' })
  })

})
