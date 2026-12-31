import { useLayoutStore } from '@/stores/layout-store'
import { useParams } from '@tanstack/react-router'
import { LogPanel } from './log-panel'
import { ResizableHandle, ResizablePanel } from '../ui/resizable'
import { useMemo } from 'react'

/**
 * Wrapper component that keeps LogPanel mounted even when console is closed
 * to preserve terminal state. Uses a stable key to ensure React reuses the
 * same instance.
 */
export const PersistentLogPanel = () => {
  const isOpenConsole = useLayoutStore((s) => s.isOpenConsole)
  const { id } = useParams({ strict: false })

  // Create a memoized LogPanel that persists across re-renders
  // This ensures the same instance is used whether console is open or closed
  const logPanel = useMemo(() => {
    if (!id) return null
    return <LogPanel key={`persistent-log-panel-${id}`} />
  }, [id])

  if (!id) return null

  if (isOpenConsole) {
    return (
      <>
        <ResizableHandle />
        <ResizablePanel id="console" order={5} defaultSize={30} minSize={10} maxSize={50}>
          <div className="h-full overflow-hidden">{logPanel}</div>
        </ResizablePanel>
      </>
    )
  }

  // Keep LogPanel mounted off-screen to preserve terminal state
  return (
    <div
      style={{
        position: 'absolute',
        left: '-9999px',
        top: '-9999px',
        width: '500px',
        height: '500px',
        pointerEvents: 'none',
        visibility: 'hidden',
        overflow: 'hidden'
      }}
    >
      {logPanel}
    </div>
  )
}
