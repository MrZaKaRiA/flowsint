import { useParams } from '@tanstack/react-router'
import * as Dialog from '@radix-ui/react-dialog'
import { useGraphStore } from '@/stores/graph-store'
import { useLayoutStore } from '@/stores/layout-store'
import NotesPanel from '@/components/analyses/notes-panel'
import DetailsPanel from './details-panel'
import EdgeDetailsPanel from './edge-details-panel'

/**
 * Right drawer over the sketch: non modal, no overlay, the canvas stays usable.
 * Radix rather than `ui/drawer`: vaul 1.1.2 does not forward `modal` to its dialog.
 */
export function InspectorDrawer() {
  const { id, type } = useParams({ strict: false })
  const isOpenAnalysis = useLayoutStore((s) => s.isOpenAnalysis)
  const closeDetails = useLayoutStore((s) => s.closeDetails)
  const hasNode = useGraphStore((s) => !!s.getCurrentNode())
  const hasEdge = useGraphStore((s) => !!s.getCurrentEdge())
  const setCurrentNodeId = useGraphStore((s) => s.setCurrentNodeId)
  const setCurrentEdgeId = useGraphStore((s) => s.setCurrentEdgeId)
  const onSketch = !!id && type === 'graph'

  const close = () => {
    closeDetails()
    setCurrentNodeId(null)
    setCurrentEdgeId(null)
  }

  return (
    <Dialog.Root
      modal={false}
      open={onSketch && (isOpenAnalysis || hasNode || hasEdge)}
      onOpenChange={(open) => !open && close()}
    >
      <Dialog.Portal>
        <Dialog.Content
          aria-describedby={undefined}
          data-inspector
          onInteractOutside={(e) => e.preventDefault()}
          onOpenAutoFocus={(e) => e.preventDefault()}
          className="fixed top-[17px] right-[17px] bottom-[41px] z-50 flex w-96 flex-col overflow-hidden rounded-2xl border border-foreground/15 bg-card outline-none data-[state=open]:animate-in data-[state=open]:slide-in-from-right"
        >
          <Dialog.Title className="sr-only">{isOpenAnalysis ? 'Notes' : 'Inspector'}</Dialog.Title>
          {isOpenAnalysis ? (
            <NotesPanel />
          ) : (
            <>
              {hasNode && (
                <div className="min-h-0 flex-[2]">
                  <DetailsPanel />
                </div>
              )}
              {hasEdge && (
                <div className="min-h-0 flex-1 overflow-y-auto border-t first-of-type:border-t-0">
                  <EdgeDetailsPanel />
                </div>
              )}
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
