import type { Operator, Token } from './types'

export class DivisionByZeroError extends Error {
  constructor() {
    super('Division by zero')
    this.name = 'DivisionByZeroError'
  }
}

export class InvalidExpressionError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'InvalidExpressionError'
  }
}

function applyOperator(left: number, operator: Operator, right: number): number {
  switch (operator) {
    case '+':
      return left + right
    case '-':
      return left - right
    case '*':
      return left * right
    case '/':
      if (right === 0) throw new DivisionByZeroError()
      return left / right
  }
}

/**
 * Evaluates an alternating list of number and operator tokens,
 * applying × and ÷ before + and −, left to right within each level.
 *
 * @throws DivisionByZeroError when dividing by zero
 * @throws InvalidExpressionError when the tokens do not alternate number, operator, number
 */
export function evaluate(tokens: readonly Token[]): number {
  if (tokens.length === 0 || tokens.length % 2 === 0) {
    throw new InvalidExpressionError('Expression must start and end with a number')
  }

  const toNumber = (token: Token): number => {
    if (token.kind !== 'number') throw new InvalidExpressionError('Expected a number')
    return Number(token.value)
  }
  const toOperator = (token: Token): Operator => {
    if (token.kind !== 'operator') throw new InvalidExpressionError('Expected an operator')
    return token.value
  }

  // First pass: resolve × and ÷ into terms joined by + and −.
  const terms: number[] = [toNumber(tokens[0])]
  const additive: Operator[] = []
  for (let i = 1; i < tokens.length; i += 2) {
    const operator = toOperator(tokens[i])
    const right = toNumber(tokens[i + 1])
    if (operator === '*' || operator === '/') {
      terms[terms.length - 1] = applyOperator(terms[terms.length - 1], operator, right)
    } else {
      additive.push(operator)
      terms.push(right)
    }
  }

  // Second pass: apply + and − left to right.
  return additive.reduce((acc, operator, i) => applyOperator(acc, operator, terms[i + 1]), terms[0])
}
