import { useEffect, useRef } from 'react'
import { KEYBOARD_MAP } from '../components/keys'

/** Calls onKey with the keypad key id for every supported keyboard key press. */
export function useKeyboard(onKey: (keyId: string) => void): void {
  const onKeyRef = useRef(onKey)
  useEffect(() => {
    onKeyRef.current = onKey
  })

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return
      const keyId = KEYBOARD_MAP[event.key]
      if (!keyId) return
      // Stops "/" from opening quick find, and Enter from also clicking a focused button.
      event.preventDefault()
      onKeyRef.current(keyId)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])
}
