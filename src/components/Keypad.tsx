import { KEYS } from './keys'
import type { KeyConfig } from './keys'

type KeypadProps = {
  onPress: (key: KeyConfig) => void
  flashedKeyId: string | null
}

export function Keypad({ onPress, flashedKeyId }: KeypadProps) {
  return (
    <div className="keypad">
      {KEYS.map((key) => {
        const classes = ['key', `key--${key.variant}`]
        if (key.wide) classes.push('key--wide')
        if (key.id === flashedKeyId) classes.push('key--flash')
        return (
          <button
            key={key.id}
            type="button"
            className={classes.join(' ')}
            aria-label={key.ariaLabel}
            onClick={() => onPress(key)}
          >
            {key.label}
          </button>
        )
      })}
    </div>
  )
}
