export type Operator = '+' | '-' | '*' | '/'

export type NumberToken = { kind: 'number'; value: string }
export type OperatorToken = { kind: 'operator'; value: Operator }
export type Token = NumberToken | OperatorToken

export type Mode = 'editing' | 'result' | 'error'

export type State = {
  /** Alternates number, operator, number... Never starts with an operator. */
  tokens: Token[]
  mode: Mode
  /** The expression that produced the current result or error. */
  lastExpression: Token[]
}

export type Action =
  | { type: 'digit'; digit: string }
  | { type: 'decimal' }
  | { type: 'operator'; operator: Operator }
  | { type: 'negate' }
  | { type: 'equals' }
  | { type: 'clear' }
  | { type: 'backspace' }

export const initialState: State = {
  tokens: [],
  mode: 'editing',
  lastExpression: [],
}
