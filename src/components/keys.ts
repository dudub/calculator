import type { Action } from '../logic/types'

export type KeyVariant = 'digit' | 'operator' | 'function' | 'equals'

export type KeyConfig = {
  id: string
  label: string
  ariaLabel: string
  action: Action
  variant: KeyVariant
  wide?: boolean
}

const digit = (d: string): KeyConfig => ({
  id: d,
  label: d,
  ariaLabel: d,
  action: { type: 'digit', digit: d },
  variant: 'digit',
})

/** The keypad, row by row, in display order. */
export const KEYS: KeyConfig[] = [
  { id: 'clear', label: 'C', ariaLabel: 'clear', action: { type: 'clear' }, variant: 'function' },
  { id: 'backspace', label: '⌫', ariaLabel: 'backspace', action: { type: 'backspace' }, variant: 'function' },
  { id: 'negate', label: '±', ariaLabel: 'toggle sign', action: { type: 'negate' }, variant: 'function' },
  { id: 'divide', label: '÷', ariaLabel: 'divide', action: { type: 'operator', operator: '/' }, variant: 'operator' },
  digit('7'),
  digit('8'),
  digit('9'),
  { id: 'multiply', label: '×', ariaLabel: 'multiply', action: { type: 'operator', operator: '*' }, variant: 'operator' },
  digit('4'),
  digit('5'),
  digit('6'),
  { id: 'subtract', label: '−', ariaLabel: 'subtract', action: { type: 'operator', operator: '-' }, variant: 'operator' },
  digit('1'),
  digit('2'),
  digit('3'),
  { id: 'add', label: '+', ariaLabel: 'add', action: { type: 'operator', operator: '+' }, variant: 'operator' },
  { ...digit('0'), wide: true },
  { id: 'decimal', label: '.', ariaLabel: 'decimal point', action: { type: 'decimal' }, variant: 'digit' },
  { id: 'equals', label: '=', ariaLabel: 'equals', action: { type: 'equals' }, variant: 'equals' },
]

export const KEYS_BY_ID: Record<string, KeyConfig> = Object.fromEntries(KEYS.map((key) => [key.id, key]))

/** Keyboard key (KeyboardEvent.key) to keypad key id. */
export const KEYBOARD_MAP: Record<string, string> = {
  ...Object.fromEntries([...'0123456789'].map((d) => [d, d])),
  '.': 'decimal',
  ',': 'decimal',
  '+': 'add',
  '-': 'subtract',
  '*': 'multiply',
  '/': 'divide',
  Enter: 'equals',
  '=': 'equals',
  Backspace: 'backspace',
  Escape: 'clear',
  Delete: 'clear',
}
