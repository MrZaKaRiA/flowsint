import { useCallback } from 'react'
import { useGraphStore } from '@/stores/graph-store'
// import { useCreateOnPaste } from './use-create-on-paste'
import { useShortcut } from '@/hooks/use-shortcut'

// an open dialog or menu takes Escape for itself; the inspector drawer does not
const OVERLAY = '[role=dialog]:not([data-inspector]), [role=alertdialog], [role=menu]'

export const useKeyboardEvents = (_sketchId: string) => {
  const setSelectedNodes = useGraphStore((s) => s.setSelectedNodes)
  const filteredNodes = useGraphStore((s) => s.filteredNodes)
  const clearSelectedNodes = useGraphStore((s) => s.clearSelectedNodes)
  const clearSelectedEdges = useGraphStore((s) => s.clearSelectedEdges)
  const setCurrentNodeId = useGraphStore((s) => s.setCurrentNodeId)
  const setCurrentEdgeId = useGraphStore((s) => s.setCurrentEdgeId)

  const handleCheckAll = useCallback(() => {
    setSelectedNodes(filteredNodes)
  }, [filteredNodes, setSelectedNodes])

  // useCreateOnPaste(sketchId)
  useShortcut('selectAll', handleCheckAll)
  useShortcut('clearSelection', (event) => {
    const inOverlay = (event.target as Element).closest?.(OVERLAY)
    if (inOverlay || document.querySelector('[data-context-menu]')) return
    clearSelectedNodes()
    clearSelectedEdges()
    setCurrentNodeId(null)
    setCurrentEdgeId(null)
  })
}
