import { evaluate } from './evaluate'
import { formatResult } from './format'
import type { Action, NumberToken, Operator, State, Token } from './types'
import { initialState } from './types'

export const MAX_DIGITS = 15

const lastToken = (tokens: readonly Token[]): Token | undefined => tokens[tokens.length - 1]

const replaceLast = (tokens: readonly Token[], token: Token): Token[] => [...tokens.slice(0, -1), token]

const countDigits = (value: string): number => value.replace(/\D/g, '').length

/** Numbers in scientific notation only come from results; they cannot be typed into. */
const isScientific = (value: string): boolean => value.includes('e')

const negateValue = (value: string): string => (value.startsWith('-') ? value.slice(1) : `-${value}`)

function startFromResult(state: State): State {
  return { tokens: state.tokens, mode: 'editing', lastExpression: [] }
}

function appendDigit(state: State, digit: string): State {
  if (state.mode !== 'editing') return appendDigit(initialState, digit)

  const last = lastToken(state.tokens)
  if (last?.kind !== 'number') {
    return { ...state, tokens: [...state.tokens, { kind: 'number', value: digit }] }
  }
  if (isScientific(last.value) || countDigits(last.value) >= MAX_DIGITS) return state

  const sign = last.value.startsWith('-') ? '-' : ''
  const unsigned = last.value.slice(sign.length)
  const value = unsigned === '0' ? sign + digit : last.value + digit
  return { ...state, tokens: replaceLast(state.tokens, { kind: 'number', value }) }
}

function appendDecimal(state: State): State {
  if (state.mode !== 'editing') return appendDecimal(initialState)

  const last = lastToken(state.tokens)
  if (last?.kind !== 'number') {
    return { ...state, tokens: [...state.tokens, { kind: 'number', value: '0.' }] }
  }
  if (last.value.includes('.') || isScientific(last.value)) return state
  return { ...state, tokens: replaceLast(state.tokens, { kind: 'number', value: `${last.value}.` }) }
}

function appendOperator(state: State, operator: Operator): State {
  if (state.mode === 'error') return initialState
  const current = state.mode === 'result' ? startFromResult(state) : state

  const last = lastToken(current.tokens)
  if (!last) return current
  const token: Token = { kind: 'operator', value: operator }
  if (last.kind === 'operator') return { ...current, tokens: replaceLast(current.tokens, token) }
  return { ...current, tokens: [...current.tokens, token] }
}

function negate(state: State): State {
  if (state.mode === 'error') return initialState
  const current = state.mode === 'result' ? startFromResult(state) : state

  const last = lastToken(current.tokens)
  if (last?.kind !== 'number') return current
  return { ...current, tokens: replaceLast(current.tokens, { kind: 'number', value: negateValue(last.value) }) }
}

function calculate(state: State): State {
  if (state.mode === 'error') return initialState
  if (state.mode === 'result') return state

  const { tokens } = state
  if (tokens.length < 3 || lastToken(tokens)?.kind !== 'number') return state

  try {
    const value = evaluate(tokens)
    if (!Number.isFinite(value)) return { tokens: [], mode: 'error', lastExpression: tokens }
    const result: NumberToken = { kind: 'number', value: formatResult(value) }
    return { tokens: [result], mode: 'result', lastExpression: tokens }
  } catch {
    // The reducer keeps tokens valid, so the only possible failure is DivisionByZeroError.
    return { tokens: [], mode: 'error', lastExpression: tokens }
  }
}

function backspace(state: State): State {
  if (state.mode === 'error') return initialState
  if (state.mode === 'result') return state

  const last = lastToken(state.tokens)
  if (!last) return state
  if (last.kind === 'operator' || isScientific(last.value)) {
    return { ...state, tokens: state.tokens.slice(0, -1) }
  }

  const value = last.value.slice(0, -1)
  if (value === '' || value === '-') return { ...state, tokens: state.tokens.slice(0, -1) }
  return { ...state, tokens: replaceLast(state.tokens, { kind: 'number', value }) }
}

/** Applies one user action to the calculator state, following the rules in docs/DESIGN.md section 4. */
export function calculatorReducer(state: State, action: Action): State {
  switch (action.type) {
    case 'digit':
      return appendDigit(state, action.digit)
    case 'decimal':
      return appendDecimal(state)
    case 'operator':
      return appendOperator(state, action.operator)
    case 'negate':
      return negate(state)
    case 'equals':
      return calculate(state)
    case 'clear':
      return initialState
    case 'backspace':
      return backspace(state)
  }
}
