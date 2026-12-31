import { ICONS } from '@/lib/icons'
import { type LucideIcon } from 'lucide-react'
import { CONFIG } from '@/config'

interface NavItem {
  icon: LucideIcon
  label: string
  href: string
}

export const NAV_ITEMS: NavItem[] = [
  { icon: ICONS.dashboard, label: 'Dashboard', href: '/dashboard/' },
  { icon: ICONS.flow, label: 'Flows', href: '/dashboard/flows' },
  { icon: ICONS.customType, label: 'Custom types', href: '/dashboard/custom-types' },
  ...(CONFIG.ENRICHER_TEMPLATES_FEATURE_FLAG
    ? [{ icon: ICONS.enricher, label: 'Enrichers', href: '/dashboard/enrichers' }]
    : []),
  { icon: ICONS.vault, label: 'Vault', href: '/dashboard/vault' }
]
