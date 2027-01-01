import { formatShortcut, type ShortcutId } from '@/lib/shortcuts'

/** Muted key hint placed after a tooltip label */
export function ShortcutBadge({ id }: { id: ShortcutId }) {
  return <span className="ml-2 text-muted-foreground">{formatShortcut(id)}</span>
}
