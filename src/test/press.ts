import { calculatorReducer } from '../logic/reducer'
import { selectDisplay } from '../logic/selectors'
import type { Action, State } from '../logic/types'
import { initialState } from '../logic/types'

const KEY_ACTIONS: Record<string, Action> = {
  '.': { type: 'decimal' },
  '+': { type: 'operator', operator: '+' },
  '-': { type: 'operator', operator: '-' },
  '*': { type: 'operator', operator: '*' },
  '/': { type: 'operator', operator: '/' },
  '=': { type: 'equals' },
  C: { type: 'clear' },
  '⌫': { type: 'backspace' },
  '±': { type: 'negate' },
}

/** Turns a key sequence like "2+3*4=" into actions. Each character is one key press. */
export function toActions(keys: string): Action[] {
  return [...keys].map((key) => {
    if (/^\d$/.test(key)) return { type: 'digit', digit: key }
    const action = KEY_ACTIONS[key]
    if (!action) throw new Error(`Unknown key "${key}"`)
    return action
  })
}

export function press(keys: string, from: State = initialState): State {
  return toActions(keys).reduce(calculatorReducer, from)
}

/** Presses keys and returns [expression line, result line]. */
export function display(keys: string): [string, string] {
  const { expression, result } = selectDisplay(press(keys))
  return [expression, result]
}
