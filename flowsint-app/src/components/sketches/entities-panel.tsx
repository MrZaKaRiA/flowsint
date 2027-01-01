import { memo } from 'react'
import { useGraphStore } from '@/stores/graph-store'
import { useLayoutStore } from '@/stores/layout-store'
import { useGraphControls } from '@/stores/graph-controls-store'
import { cn } from '@/lib/utils'
import NodesPanel from './graph/panels/nodes-panel'
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable'

export const EntitiesPanel = memo(() => {
  const isOpen = useLayoutStore((s) => s.isOpenPanel)
  const view = useGraphControls((s) => s.view)
  const nodes = useGraphStore((s) => s.nodes)

  if (!isOpen) return null

  return (
    // spans the canvas so the panel can be sized against it, and lets clicks through
    <div
      className={cn(
        'pointer-events-none absolute top-12.5 right-2 bottom-2 z-30',
        view === 'graph' || view === 'map' ? 'left-13' : 'left-2'
      )}
    >
      <ResizablePanelGroup direction="horizontal" autoSaveId="entities-panel">
        <ResizablePanel defaultSize={28} minSize={20} maxSize={60} className="pointer-events-auto">
          <aside
            aria-label="Entities"
            className="flex h-full flex-col overflow-hidden rounded-xl border bg-card"
          >
            <div className="min-h-0 flex-1">
              <NodesPanel nodes={nodes} />
            </div>
          </aside>
        </ResizablePanel>
        {/* the whole right edge is the handle, drawn in coral while hovered or dragged */}
        <ResizableHandle
          aria-label="Resize entities panel"
          className="pointer-events-auto z-10 w-0 bg-transparent after:w-2 before:absolute before:inset-y-2.5 before:-left-0.5 before:w-0.5 before:rounded-full before:bg-primary/40 before:opacity-0 before:transition-opacity hover:before:opacity-100 focus-visible:ring-0 focus-visible:before:opacity-100 data-[resize-handle-state=drag]:before:opacity-100"
        />
        <ResizablePanel className="pointer-events-none" />
      </ResizablePanelGroup>
    </div>
  )
})
