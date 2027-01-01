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

export function useShortcut(id: ShortcutId, handler: () => void) {
  const latest = useLatest(handler)

  useEffect(() => {
    const shortcut = SHORTCUTS[id]
    return tinykeys(
      window,
      bind(shortcut.keys, (event) => {
        event.preventDefault()
        latest.current()
      }),
      'inInputs' in shortcut ? { ignore: allowInInputs } : undefined
    )
  }, [id, latest])
}

/** Calls `onChange(true)` while a key is down, `onChange(false)` once it is released. */
export function useHoldShortcut(id: ShortcutId, onChange: (held: boolean) => void) {
  const latest = useLatest(onChange)

  useEffect(() => {
    const { keys } = SHORTCUTS[id]
    const release = () => latest.current(false)
    const stopPress = tinykeys(
      window,
      bind(keys, () => latest.current(true))
    )
    // the release must register whatever else is held and wherever the focus went
    const stopRelease = tinykeys(
      window,
      bind(
        keys.map((key) => `[Shift]+[Control]+[Alt]+[Meta]+${key}`),
        release
      ),
      { event: 'keyup', ignore: () => false }
    )
    window.addEventListener('blur', release)
    return () => {
      stopPress()
      stopRelease()
      window.removeEventListener('blur', release)
      release()
    }
  }, [id, latest])
}
