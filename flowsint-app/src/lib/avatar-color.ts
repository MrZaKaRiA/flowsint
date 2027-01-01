/** One background per initial. Undefined keeps the neutral fallback, when there is no letter. */
export function getAvatarColor(name: string): string | undefined {
  // NFD splits accents off, so "É" colours like "E"
  const first = name.trim().normalize('NFD').charAt(0).toUpperCase()
  if (!first || first === '?') return undefined
  const index = (first.charCodeAt(0) - 'A'.charCodeAt(0) + 26) % 26
  // 7 is coprime with 26: 26 distinct hues, and neighbouring letters land far apart.
  // 30% lightness keeps white text readable on every hue.
  return `hsl(${Math.round((((index * 7) % 26) * 360) / 26)} 65% 30%)`
}
