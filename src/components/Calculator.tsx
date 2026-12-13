import { useCallback, useEffect, useReducer, useState } from 'react'
import { useKeyboard } from '../hooks/useKeyboard'
import { calculatorReducer } from '../logic/reducer'
import { selectDisplay } from '../logic/selectors'
import { initialState } from '../logic/types'
import { Display } from './Display'
import { Keypad } from './Keypad'
import { KEYS_BY_ID } from './keys'
import type { KeyConfig } from './keys'

export const FLASH_MS = 150

export function Calculator() {
  const [state, dispatch] = useReducer(calculatorReducer, initialState)
  const [flashedKeyId, setFlashedKeyId] = useState<string | null>(null)

  const press = useCallback((key: KeyConfig) => dispatch(key.action), [])

  useKeyboard((keyId) => {
    press(KEYS_BY_ID[keyId])
    setFlashedKeyId(keyId)
  })

  useEffect(() => {
    if (!flashedKeyId) return
    const timer = setTimeout(() => setFlashedKeyId(null), FLASH_MS)
    return () => clearTimeout(timer)
  }, [flashedKeyId])

  return (
    <main className="calculator" aria-label="Calculator">
      <Display {...selectDisplay(state)} />
      <Keypad onPress={press} flashedKeyId={flashedKeyId} />
    </main>
  )
}
