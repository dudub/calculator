import { evaluate } from './evaluate'
import { fitNumberText, formatExpression, formatNumberText, formatResult } from './format'
import type { State } from './types'

export type ResultKind = 'empty' | 'preview' | 'result' | 'error'

export type DisplayModel = {
  expression: string
  result: string
  resultKind: ResultKind
}

/** Live result while typing: only for a complete expression with at least one operator. */
export function selectPreview(state: State): string {
  const { tokens } = state
  if (tokens.length < 3 || tokens[tokens.length - 1].kind !== 'number') return ''
  try {
    const value = evaluate(tokens)
    return Number.isFinite(value) ? formatResult(value) : ''
  } catch {
    return ''
  }
}

/** Everything the display needs, as ready-to-show strings. */
export function selectDisplay(state: State): DisplayModel {
  if (state.mode === 'error') {
    return { expression: `${formatExpression(state.lastExpression)} =`, result: 'Error', resultKind: 'error' }
  }
  if (state.mode === 'result') {
    return {
      expression: `${formatExpression(state.lastExpression)} =`,
      result: formatNumberText(fitNumberText(state.tokens[0].value)),
      resultKind: 'result',
    }
  }
  if (state.tokens.length === 0) return { expression: '', result: '0', resultKind: 'empty' }

  const preview = selectPreview(state)
  return {
    expression: formatExpression(state.tokens),
    result: formatNumberText(fitNumberText(preview)),
    resultKind: preview ? 'preview' : 'empty',
  }
}
