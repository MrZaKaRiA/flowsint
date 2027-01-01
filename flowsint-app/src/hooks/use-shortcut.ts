import { useEffect, useLayoutEffect, useRef } from 'react'
import { tinykeys, type KeybindingHandler } from 'tinykeys'
import { SHORTCUTS, type ShortcutId } from '@/lib/shortcuts'

const allowInInputs = (event: KeyboardEvent) => event.isComposing

const bind = (keys: string[], handler: KeybindingHandler) =>
  Object.fromEntries(keys.map((key) => [key, handler]))

function useLatest<T>(value: T) {
  const ref = useRef(value)
  useLayoutEffect(() => {
    ref.current = value
  })
  return ref
}

export function useShortcut(id: ShortcutId, handler: (event: KeyboardEvent) => void) {
  const latest = useLatest(handler)

  useEffect(() => {
    const shortcut = SHORTCUTS[id]
    return tinykeys(
      window,
      bind(shortcut.keys, (event) => {
        event.preventDefault()
        latest.current(event)
      }),
      'inInputs' in shortcut ? { ignore: allowInInputs } : undefined
    )
  }, [id, latest])
}

/** Calls `onChange(true)` while a key is down, `onChange(false)` once all are released. */
export function useHoldShortcut(id: ShortcutId, onChange: (held: boolean) => void) {
  const latest = useLatest(onChange)

  useEffect(() => {
    const shortcut = SHORTCUTS[id]
    const down = new Set<string>()
    const releaseAll = () => {
      if (down.size === 0) return
      down.clear()
      latest.current(false)
    }
    const stopPress = tinykeys(
      window,
      Object.fromEntries(
        shortcut.keys.map((key) => [
          key,
          () => {
            down.add(key)
            latest.current(true)
          }
        ])
      ),
      'inInputs' in shortcut ? { ignore: allowInInputs } : undefined
    )
    // the release must register whatever else is held and wherever the focus went
    const stopRelease = tinykeys(
      window,
      Object.fromEntries(
        shortcut.keys.map((key) => [
          `[Shift]+[Control]+[Alt]+[Meta]+${key}`,
          () => {
            if (down.delete(key) && down.size === 0) latest.current(false)
          }
        ])
      ),
      { event: 'keyup', ignore: () => false }
    )
    window.addEventListener('blur', releaseAll)
    return () => {
      stopPress()
      stopRelease()
      window.removeEventListener('blur', releaseAll)
      releaseAll()
    }
  }, [id, latest])
}
