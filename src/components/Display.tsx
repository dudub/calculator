import { useLayoutEffect, useRef } from 'react'
import type { DisplayModel } from '../logic/selectors'

// The font sizes in styles.css are chosen so these lengths always fit the display width.
function resultSizeClass(result: string): string {
  if (result.length > 12) return 'display__result--xsmall'
  if (result.length > 9) return 'display__result--small'
  return ''
}

export function Display({ expression, result, resultKind }: DisplayModel) {
  const expressionRef = useRef<HTMLDivElement>(null)

  // Keep the end of a long expression in view.
  useLayoutEffect(() => {
    const element = expressionRef.current
    if (element) element.scrollLeft = element.scrollWidth
  }, [expression])

  return (
    <div className="display">
      <div ref={expressionRef} className="display__expression" data-testid="expression">
        {expression}
      </div>
      <div
        className={`display__result display__result--${resultKind} ${resultSizeClass(result)}`.trim()}
        data-testid="result"
        aria-live="polite"
      >
        {result}
      </div>
    </div>
  )
}
