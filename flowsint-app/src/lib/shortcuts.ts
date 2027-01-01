import { isMac } from '@/lib/utils'

type Shortcut = {
  /** tinykeys presses, any of them triggers */
  keys: string[]
  /** what badges and the help dialog show */
  label: { mac: string; other: string }
  description: string
  category: 'Navigation & panels' | 'Graph' | 'Settings' | 'Chat & assistant' | 'File operations'
  /** still fires while typing in a field */
  inInputs?: boolean
}

export const SHORTCUTS = {
  toggleAnalysis: {
    keys: ['$mod+l'],
    label: { mac: '⌘L', other: 'Ctrl L' },
    description: 'Toggle analysis panel',
    category: 'Navigation & panels',
    inInputs: true
  },
  togglePanel: {
    keys: ['$mod+b'],
    label: { mac: '⌘B', other: 'Ctrl B' },
    description: 'Toggle panel',
    category: 'Navigation & panels',
    inInputs: true
  },
  toggleConsole: {
    keys: ['$mod+d'],
    label: { mac: '⌘D', other: 'Ctrl D' },
    description: 'Toggle console',
    category: 'Navigation & panels',
    inInputs: true
  },
  commandPalette: {
    keys: ['$mod+j'],
    label: { mac: '⌘J', other: 'Ctrl J' },
    description: 'Open command palette',
    category: 'Navigation & panels',
    inInputs: true
  },
  selectMode: {
    keys: ['Shift', 's'],
    label: { mac: '⇧ / S', other: 'Shift / S' },
    description: 'Hold to activate selection',
    category: 'Graph'
  },
  linkNodes: {
    keys: ['Alt'],
    label: { mac: '⌥', other: 'Alt' },
    description: 'Hold and drag to link two nodes',
    category: 'Graph',
    inInputs: true
  },
  fitView: {
    keys: ['f'],
    label: { mac: 'F', other: 'F' },
    description: 'Fit to view',
    category: 'Graph'
  },
  clearSelection: {
    keys: ['Escape'],
    label: { mac: 'Esc', other: 'Esc' },
    description: 'Clear the selection',
    category: 'Graph'
  },
  selectAll: {
    keys: ['$mod+a'],
    label: { mac: '⌘A', other: 'Ctrl A' },
    description: 'Select all nodes',
    category: 'Graph'
  },
  graphSettings: {
    keys: ['$mod+g'],
    label: { mac: '⌘G', other: 'Ctrl G' },
    description: 'Toggle graph settings',
    category: 'Settings',
    inInputs: true
  },
  shortcutsHelp: {
    keys: ['$mod+k'],
    label: { mac: '⌘K', other: 'Ctrl K' },
    description: 'Toggle keyboard shortcuts',
    category: 'Settings',
    inInputs: true
  },
  toggleChat: {
    keys: ['$mod+e'],
    label: { mac: '⌘E', other: 'Ctrl E' },
    description: 'Toggle chat assistant',
    category: 'Chat & assistant',
    inInputs: true
  },
  dismiss: {
    keys: ['Escape'],
    label: { mac: 'Esc', other: 'Esc' },
    description: 'Close chat assistant and menus',
    category: 'Chat & assistant',
    inInputs: true
  },
  save: {
    keys: ['$mod+s'],
    label: { mac: '⌘S', other: 'Ctrl S' },
    description: 'Save (Analysis/Flow)',
    category: 'File operations',
    inInputs: true
  }
} satisfies Record<string, Shortcut>

export type ShortcutId = keyof typeof SHORTCUTS

/** Mouse gestures listed in the help dialog, not bound through tinykeys */
export const MOUSE_GESTURES: {
  key: string
  description: string
  category: Shortcut['category']
}[] = [
  {
    key: 'Shift + click',
    description: 'Add or remove a node from the selection',
    category: 'Graph'
  }
]

export function formatShortcut(id: ShortcutId): string {
  return SHORTCUTS[id].label[isMac ? 'mac' : 'other']
}
