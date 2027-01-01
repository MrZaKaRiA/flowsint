import {
  Braces,
  FileText,
  FolderOpen,
  LayoutDashboard,
  List,
  MapPin,
  Lock,
  NotebookPen,
  Sparkles,
  Table,
  Waypoints,
  Workflow,
  Zap,
  type LucideIcon
} from 'lucide-react'

/**
 * One icon per domain concept. Use `<ICONS.flow />` rather than importing from
 * lucide, so a concept looks the same everywhere.
 */
export const ICONS = {
  dashboard: LayoutDashboard,
  investigation: FolderOpen,
  sketch: Waypoints,
  analysis: FileText,
  nodes: List,
  edges: Table,
  map: MapPin,
  notes: NotebookPen,
  enricher: Zap,
  flow: Workflow,
  customType: Braces,
  vault: Lock,
  assistant: Sparkles
} satisfies Record<string, LucideIcon>
