import { useNavigate, useParams } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'
import { ImportSheet } from '../sketches/import-sheet'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Ellipsis } from 'lucide-react'
import { useGraphSettingsStore } from '@/stores/graph-settings-store'
import { useMutation } from '@tanstack/react-query'
import { useConfirm } from '../use-confirm-dialog'
import { sketchService } from '@/api/sketch-service'
import { exportToPNG } from '../sketches/graph/utils/export-to-png'
import { toast } from 'sonner'
import { useShortcut } from '@/hooks/use-shortcut'
import { usePermissions } from '@/hooks/use-can'
import { formatShortcut } from '@/lib/shortcuts'

export function InvestigationMenu({
  investigationId,
  sketchId
}: {
  investigationId?: string
  sketchId: string
}) {
  const { canEdit } = usePermissions()
  const toggleSettingsModal = useGraphSettingsStore((s) => s.toggleSettingsModal)
  const toggleKeyboardShortcutsModal = useGraphSettingsStore((s) => s.toggleKeyboardShortcutsModal)
  const { type } = useParams({ strict: false })

  const handleExport = async (format: 'json' | 'png') => {
    try {
      if (format === 'png') await exportToPNG('null', 'null')
      else await sketchService.exportSketch(sketchId, format)
      toast.success(`Sketch exported as ${format.toUpperCase()}`)
    } catch (error) {
      toast.error(
        `Failed to export sketch: ${error instanceof Error ? error.message : 'Unknown error'}`
      )
    }
  }
  const navigate = useNavigate()
  const { confirm } = useConfirm()

  useShortcut('graphSettings', toggleSettingsModal)

  useShortcut('shortcutsHelp', toggleKeyboardShortcutsModal)

  // Delete sketch mutation
  const deleteSketchMutation = useMutation({
    mutationFn: sketchService.delete,
    onSuccess: () => {
      if (investigationId) {
        navigate({
          to: '/dashboard/investigations/$investigationId',
          params: {
            investigationId: investigationId as string
          }
        })
      }
    },
    onError: (error) => {
      console.error('Error deleting sketch:', error)
    }
  })

  const handleDelete = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    const confirmed = await confirm({
      title: 'Delete Sketch',
      message: `Are you sure you want to delete this sketch ? This action cannot be undone.`
    })

    if (confirmed) {
      toast.promise(deleteSketchMutation.mutateAsync(sketchId), {
        loading: 'Deleting sketch...',
        success: () => `Sketch has been deleted`,
        error: 'Failed to delete sketch'
      })
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button size="icon" variant="ghost" className="size-7" title="Sketch settings">
          <Ellipsis className="size-4 opacity-70" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="start">
        <DropdownMenuGroup>
          <DropdownMenuItem onClick={toggleSettingsModal}>
            General
            <DropdownMenuShortcut>{formatShortcut('graphSettings')}</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={toggleKeyboardShortcutsModal}>
            Keyboard shortcuts
            <DropdownMenuShortcut>{formatShortcut('shortcutsHelp')}</DropdownMenuShortcut>
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        {type === 'graph' && (
          <>
            <DropdownMenuItem onSelect={() => handleExport('json')}>
              Export as JSON
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => handleExport('png')}>Export as PNG</DropdownMenuItem>
            <DropdownMenuSeparator />
          </>
        )}
        <DropdownMenuItem>
          <a
            className="h-full w-full"
            target="_blank"
            rel="noopener noreferrer"
            href="https://github.com/flowsint/flowsint"
          >
            GitHub
          </a>
        </DropdownMenuItem>
        <DropdownMenuItem>
          <a
            className="h-full w-full"
            target="_blank"
            rel="noopener noreferrer"
            href="https://github.com/flowsint/flowsint/issues"
          >
            Support
          </a>
        </DropdownMenuItem>
        {canEdit && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleDelete} variant="destructive">
              Delete sketch
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
      {canEdit && <ImportSheet sketchId={sketchId} />}
    </DropdownMenu>
  )
}
