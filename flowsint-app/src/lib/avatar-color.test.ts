import { describe, expect, it } from 'vitest'
import { getAvatarColor } from './avatar-color'

// CSS Color 4 HSL to RGB, rounded as the screen renders it
const rgb = (color: string) => {
  const [h, s, l] = color.match(/\d+/g)!.map(Number)
  const a = (s / 100) * Math.min(l / 100, 1 - l / 100)
  return [0, 8, 4]
    .map((n) => {
      const k = (n + h / 30) % 12
      return Math.round(255 * (l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))))
    })
    .join()
}

describe('getAvatarColor', () => {
  it('gives each of the 26 letters its own RGB', () => {
    const letters = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ']
    expect(new Set(letters.map((l) => rgb(getAvatarColor(l)!))).size).toBe(26)
  })

  it('colours by first letter, whatever the case or accent', () => {
    expect(getAvatarColor('alice')).toBe('hsl(0 65% 30%)')
    expect(getAvatarColor(' Émile')).toBe(getAvatarColor('eve'))
  })

  it('stays neutral without a letter', () => {
    expect(getAvatarColor('  ')).toBeUndefined()
    expect(getAvatarColor('?')).toBeUndefined()
  })
})
