import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from '../App'
import { FLASH_MS } from './Calculator'
import { KEYS } from './keys'

const NAMES: Record<string, string> = {
  '+': 'add',
  '-': 'subtract',
  '*': 'multiply',
  '/': 'divide',
  '.': 'decimal point',
  '=': 'equals',
  C: 'clear',
  '⌫': 'backspace',
  '±': 'toggle sign',
}

function setup() {
  const user = userEvent.setup()
  render(<App />)
  const click = async (keys: string) => {
    for (const key of keys) {
      await user.click(screen.getByRole('button', { name: NAMES[key] ?? key }))
    }
  }
  const expression = () => screen.getByTestId('expression').textContent
  const result = () => screen.getByTestId('result').textContent
  return { user, click, expression, result }
}

describe('Calculator', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('starts with 0 on the result line', () => {
    const { expression, result } = setup()
    expect(expression()).toBe('')
    expect(result()).toBe('0')
  })

  it('renders every key with an accessible name', () => {
    setup()
    for (const key of KEYS) {
      expect(screen.getByRole('button', { name: key.ariaLabel })).toHaveTextContent(key.label)
    }
    expect(screen.getAllByRole('button')).toHaveLength(19)
  })

  it('calculates with math order when clicking buttons', async () => {
    const { click, expression, result } = setup()
    await click('2+3*4')
    expect(expression()).toBe('2 + 3 × 4')
    expect(result()).toBe('14')
    expect(screen.getByTestId('result')).toHaveClass('display__result--preview')

    await click('=')
    expect(expression()).toBe('2 + 3 × 4 =')
    expect(result()).toBe('14')
    expect(screen.getByTestId('result')).toHaveClass('display__result--result')
  })

  it('updates the live preview while typing', async () => {
    const { click, result } = setup()
    await click('9')
    expect(result()).toBe('')
    await click('-')
    expect(result()).toBe('')
    await click('1')
    expect(result()).toBe('8')
    await click('2')
    expect(result()).toBe('−3')
  })

  it('enters negative numbers with ±', async () => {
    const { click, expression, result } = setup()
    await click('3*7±=')
    expect(expression()).toBe('3 × (−7) =')
    expect(result()).toBe('−21')
  })

  it('shows Error on division by zero and starts fresh on the next digit', async () => {
    const { click, expression, result } = setup()
    await click('5/0')
    expect(result()).toBe('')
    await click('=')
    expect(result()).toBe('Error')
    expect(screen.getByTestId('result')).toHaveClass('display__result--error')
    await click('4')
    expect(expression()).toBe('4')
  })

  it('clears with C and deletes with backspace', async () => {
    const { click, expression, result } = setup()
    await click('12+34⌫')
    expect(expression()).toBe('12 + 3')
    await click('C')
    expect(expression()).toBe('')
    expect(result()).toBe('0')
  })

  it('picks a font size so the result always fits', async () => {
    const { click, result } = setup()
    const resultLine = () => screen.getByTestId('result')

    await click('123456789+0')
    expect(result()).toBe('123456789')
    expect(resultLine()).not.toHaveClass('display__result--small')
    expect(resultLine()).not.toHaveClass('display__result--xsmall')

    await click('C888*88888888')
    expect(result()).toBe('78933332544')
    expect(resultLine()).toHaveClass('display__result--small')

    await click('C10000000000+1')
    expect(result()).toBe('10000000001')
    expect(resultLine()).toHaveClass('display__result--small')

    await click('=')
    expect(result()).toBe('10000000001')
    expect(resultLine()).toHaveClass('display__result--small')

    await click('C1/3=')
    expect(result()).toBe('0.333333333333')
    expect(resultLine()).toHaveClass('display__result--xsmall')
  })

  it('shows results that are too long in short scientific notation', async () => {
    const { click, result } = setup()
    await click('1/3±*.0001=')
    expect(result()).toBe('−3.3333333333e-5')
    expect(screen.getByTestId('result')).toHaveClass('display__result--xsmall')
  })

  it('continues from the stored result, not the shortened text on screen', async () => {
    const { click, result } = setup()
    await click('1/3±*.0001=*30000=')
    // The stored result has 12 significant digits; the shortened text "−3.3333333333e-5" has 11.
    expect(result()).toBe('−0.999999999999')
  })

  describe('keyboard', () => {
    it('supports digits, operators, decimal point and Enter', async () => {
      const { user, expression, result } = setup()
      await user.keyboard('1.5*4-2/8')
      expect(expression()).toBe('1.5 × 4 − 2 ÷ 8')
      await user.keyboard('{Enter}')
      expect(result()).toBe('5.75')
    })

    it('supports comma as decimal point and = as equals', async () => {
      const { user, result } = setup()
      await user.keyboard('0,5+1=')
      expect(result()).toBe('1.5')
    })

    it('supports Backspace, Escape and Delete', async () => {
      const { user, expression } = setup()
      await user.keyboard('123{Backspace}')
      expect(expression()).toBe('12')
      await user.keyboard('{Escape}')
      expect(expression()).toBe('')
      await user.keyboard('45{Delete}')
      expect(expression()).toBe('')
    })

    it('prevents the default browser action for handled keys only', () => {
      setup()
      const slash = new KeyboardEvent('keydown', { key: '/', cancelable: true })
      window.dispatchEvent(slash)
      expect(slash.defaultPrevented).toBe(true)

      const letter = new KeyboardEvent('keydown', { key: 'a', cancelable: true })
      window.dispatchEvent(letter)
      expect(letter.defaultPrevented).toBe(false)
    })

    it('ignores keys pressed with Ctrl, Meta or Alt', async () => {
      const { user, expression } = setup()
      await user.keyboard('{Control>}1{/Control}{Meta>}2{/Meta}{Alt>}3{/Alt}')
      expect(expression()).toBe('')
    })

    it('does not double-press when Enter is used on a focused button', async () => {
      const { user, expression } = setup()
      await user.keyboard('2+3')
      screen.getByRole('button', { name: '7' }).focus()
      await user.keyboard('{Enter}')
      expect(expression()).toBe('2 + 3 =')
    })

    it('flashes the matching button briefly', () => {
      vi.useFakeTimers()
      setup()
      const button = screen.getByRole('button', { name: 'add' })
      act(() => {
        window.dispatchEvent(new KeyboardEvent('keydown', { key: '1' }))
        window.dispatchEvent(new KeyboardEvent('keydown', { key: '+' }))
      })
      expect(button).toHaveClass('key--flash')
      act(() => {
        vi.advanceTimersByTime(FLASH_MS)
      })
      expect(button).not.toHaveClass('key--flash')
    })
  })
})
