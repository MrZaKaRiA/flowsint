import { isMac } from '@/lib/utils'

type Shortcut = {
  /** tinykeys presses, any of them triggers */
  keys: string[]
  description: string
  category: 'Navigation & panels' | 'Graph' | 'Settings' | 'Chat & assistant' | 'File operations'
  /** still fires while typing in a field */
  inInputs?: boolean
}

export const SHORTCUTS = {
  toggleAnalysis: {
    keys: ['$mod+l'],
    description: 'Toggle analysis panel',
    category: 'Navigation & panels',
    inInputs: true
  },
  togglePanel: {
    keys: ['$mod+b'],
    description: 'Toggle panel',
    category: 'Navigation & panels',
    inInputs: true
  },
  toggleConsole: {
    keys: ['$mod+d'],
    description: 'Toggle console',
    category: 'Navigation & panels',
    inInputs: true
  },
  commandPalette: {
    keys: ['$mod+j'],
    description: 'Open command palette',
    category: 'Navigation & panels',
    inInputs: true
  },
  selectMode: {
    keys: ['Shift', 's'],
    description: 'Hold to activate selection',
    category: 'Graph'
  },
  linkNodes: {
    keys: ['Alt'],
    description: 'Hold and drag to link two nodes',
    category: 'Graph',
    inInputs: true
  },
  fitView: { keys: ['f'], description: 'Fit to view', category: 'Graph' },
  selectAll: { keys: ['$mod+a'], description: 'Select all nodes', category: 'Graph' },
  graphSettings: {
    keys: ['$mod+g'],
    description: 'Toggle graph settings',
    category: 'Settings',
    inInputs: true
  },
  shortcutsHelp: {
    keys: ['$mod+k'],
    description: 'Toggle keyboard shortcuts',
    category: 'Settings',
    inInputs: true
  },
  toggleChat: {
    keys: ['$mod+e'],
    description: 'Toggle chat assistant',
    category: 'Chat & assistant',
    inInputs: true
  },
  dismiss: {
    keys: ['Escape'],
    description: 'Close chat assistant and menus',
    category: 'Chat & assistant',
    inInputs: true
  },
  save: {
    keys: ['$mod+s'],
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
  return SHORTCUTS[id].keys
    .map((key) =>
      key
        .replace('$mod', isMac ? '⌘' : 'Ctrl')
        .replace(/(^|\+)([a-z])$/, (_, plus, letter) => plus + letter.toUpperCase())
    )
    .join(' or ')
}
