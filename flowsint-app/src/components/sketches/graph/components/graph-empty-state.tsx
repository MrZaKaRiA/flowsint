import { ICONS } from '@/lib/icons'
import { EmptyState } from '@/components/shared/empty-state'
import { Upload } from 'lucide-react'
import { NewButton } from '@/components/dashboard/investigation/section'
import { Button } from '@/components/ui/button'
import { usePermissions } from '@/hooks/use-can'
import { cn } from '@/lib/utils'

interface GraphEmptyStateProps {
  onOpenAddDialog: () => void
  onOpenImportDialog: () => void
  className?: string
  style?: React.CSSProperties
}

export const GraphEmptyState: React.FC<GraphEmptyStateProps> = ({
  onOpenAddDialog,
  onOpenImportDialog,
  className,
  style
}) => {
  const { canEdit } = usePermissions()
  return (
    <div className={cn('h-full w-full', className)} style={style}>
      <EmptyState
        className="h-full justify-center"
        icon={ICONS.sketch}
        title="No entities yet"
        description="Add nodes, discover relationships, and uncover hidden patterns in your data."
      >
        {canEdit && (
          <>
            <NewButton onClick={onOpenAddDialog}>Add entity</NewButton>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 gap-1.5 text-[13px]"
              onClick={onOpenImportDialog}
            >
              <Upload className="size-3.5" />
              Import data
            </Button>
          </>
        )}
      </EmptyState>
    </div>
  )
}
