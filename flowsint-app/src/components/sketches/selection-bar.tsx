import { ICONS } from '@/lib/icons'
import { memo } from 'react'
import { useParams } from '@tanstack/react-router'
import { Trash, XIcon, type LucideIcon } from 'lucide-react'
import { toast } from 'sonner'
import { sketchService } from '@/api/sketch-service'
import { useConfirm } from '@/components/use-confirm-dialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { usePermissions } from '@/hooks/use-can'
import { cn } from '@/lib/utils'
import { useGraphStore } from '@/stores/graph-store'
import { useGraphSettingsStore } from '@/stores/graph-settings-store'
import { useLayoutStore } from '@/stores/layout-store'
import LaunchFlow from './launch-enricher'

const PILL = 'h-8 rounded-full'

function BarButton({
  icon: Icon,
  label,
  onClick
}: {
  icon: LucideIcon
  label: string
  onClick: () => void
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="size-8 rounded-full"
          aria-label={label}
          onClick={onClick}
        >
          <Icon className="size-4" strokeWidth={1.5} />
        </Button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}

function Actions() {
  const { id: sketchId } = useParams({ strict: false })
  const { canEdit } = usePermissions()
  const { confirm } = useConfirm()
  const selectedNodes = useGraphStore((s) => s.selectedNodes)
  const removeNodes = useGraphStore((s) => s.removeNodes)
  const clearSelectedNodes = useGraphStore((s) => s.clearSelectedNodes)
  const openChat = useLayoutStore((s) => s.openChat)
  const hasAssistant = useGraphSettingsStore((s) => Boolean(s.settings?.general?.showFlow?.value))

  const count = selectedNodes.length
  const ids = selectedNodes.map((n) => n.id)
  const type = selectedNodes[0].nodeType
  const sameType = selectedNodes.every((n) => n.nodeType === type)

  const handleDelete = async () => {
    if (!sketchId) return
    if (
      !(await confirm({
        title: `You are about to delete ${count} node(s).`,
        message: 'The action is irreversible.'
      }))
    )
      return
    toast.promise(
      (async () => {
        removeNodes(ids)
        clearSelectedNodes()
        return sketchService.deleteNodes(sketchId, JSON.stringify({ nodeIds: ids }))
      })(),
      {
        loading: `Deleting ${count} node(s)...`,
        success: 'Nodes deleted successfully.',
        error: 'Failed to delete selected nodes.'
      }
    )
  }

  return (
    <>
      <Badge variant="outline" className={cn(PILL, 'px-3')}>
        {count} selected
      </Badge>
      {canEdit && hasAssistant && (
        <Button variant="outline" className={PILL} onClick={openChat}>
          <ICONS.assistant /> Ask AI
        </Button>
      )}
      {canEdit && (
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="flex">
              <LaunchFlow disabled={!sameType} values={sameType ? ids : []} type={type}>
                <Button variant="primary" disabled={!sameType} className={PILL}>
                  <ICONS.enricher /> Enrich
                </Button>
              </LaunchFlow>
            </div>
          </TooltipTrigger>
          <TooltipContent>
            {sameType ? 'Launch enricher' : 'All selected items are not the same type'}
          </TooltipContent>
        </Tooltip>
      )}
      <Separator orientation="vertical" className="mx-0.5 data-[orientation=vertical]:h-5" />
      {canEdit && (
        <BarButton icon={Trash} label={`Delete ${count} node(s)`} onClick={handleDelete} />
      )}
      <BarButton icon={XIcon} label="Clear selection" onClick={clearSelectedNodes} />
    </>
  )
}

/** Floating actions for the current node selection, bottom centre of the sketch. */
export const SelectionBar = memo(() => {
  const visible = useGraphStore((s) => s.selectedNodes.length > 0)

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-3 z-40 flex justify-center">
      <div
        role="toolbar"
        aria-label="Selection"
        className={cn(
          'flex h-11 items-center gap-1 rounded-full border bg-card p-1.5',
          'transition-[opacity,translate,scale] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
          visible
            ? 'pointer-events-auto translate-y-0 scale-100 opacity-100'
            : 'translate-y-3 scale-95 opacity-0'
        )}
      >
        {visible && <Actions />}
      </div>
    </div>
  )
})
