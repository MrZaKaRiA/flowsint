import { memo } from 'react'
import { useGraphSaveStatus } from '@/stores/graph-save-status-store'
import { SaveStatusBadge } from '@/components/shared/save-status-badge'

export const SaveStatusIndicator = memo(({ className }: { className?: string }) => {
  const status = useGraphSaveStatus((s) => s.saveStatus)

  return <SaveStatusBadge status={status} className={className} />
})

SaveStatusIndicator.displayName = 'SaveStatusIndicator'
