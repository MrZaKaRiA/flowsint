import { useCallback } from 'react'
import { useGraphStore } from '@/stores/graph-store'
// import { useCreateOnPaste } from './use-create-on-paste'
import { useShortcut } from '@/hooks/use-shortcut'

export const useKeyboardEvents = (_sketchId: string) => {
  const setSelectedNodes = useGraphStore((s) => s.setSelectedNodes)
  const filteredNodes = useGraphStore((s) => s.filteredNodes)

  const handleCheckAll = useCallback(() => {
    setSelectedNodes(filteredNodes)
  }, [filteredNodes, setSelectedNodes])

  // useCreateOnPaste(sketchId)
  useShortcut('selectAll', handleCheckAll)
}
