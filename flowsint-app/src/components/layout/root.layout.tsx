import { type ReactNode, useMemo } from 'react'
import { Sidebar } from './sidebar'
import { Command } from '../command'
import FlowNavigation from '../flows/flow-navigation'
import { ConfirmContextProvider } from '@/components/use-confirm-dialog'
import { ResizablePanel, ResizablePanelGroup } from '../ui/resizable'
import { PersistentLogPanel } from './persistent-log-panel'
import { StatusBar } from './status-bar'
import { useLayoutStore } from '@/stores/layout-store'
import { useKeyboardShortcut } from '@/hooks/use-keyboard-shortcut'
import { useParams } from '@tanstack/react-router'
import { InspectorDrawer } from '../sketches/details-panel/inspector-drawer'

interface LayoutProps {
  children: ReactNode
}

export default function RootLayout({ children }: LayoutProps) {
  const isOpenConsole = useLayoutStore((s) => s.isOpenConsole)
  const toggleConsole = useLayoutStore((s) => s.toggleConsole)
  const toggleAnalysis = useLayoutStore((s) => s.toggleAnalysis)
  const togglePanel = useLayoutStore((s) => s.togglePanel)
  const { id, investigationId, type, flowId } = useParams({ strict: false })
  // sketch and investigation overview draw their own header
  const hasOwnHeader = type === 'graph' || (!!investigationId && !id)

  // Set up keyboard shortcut for chat panel
  useKeyboardShortcut({
    key: 'l',
    ctrlOrCmd: true,
    callback: toggleAnalysis
  })
  useKeyboardShortcut({
    key: 'b',
    ctrlOrCmd: true,
    callback: togglePanel
  })
  useKeyboardShortcut({
    key: 'd',
    ctrlOrCmd: true,
    callback: toggleConsole
  })

  // Memoize the entire layout content to prevent unnecessary re-renders
  const layoutContent = useMemo(
    () => (
      <div className="flex h-screen w-screen overflow-hidden bg-card">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="mt-2 mr-2 flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border bg-canvas">
            {/* no bar here, keeps ⌘J */}
            {!hasOwnHeader && <Command trigger="none" />}
            <ResizablePanelGroup
              autoSaveId="conditional"
              direction="vertical"
              className="flex-1 min-h-0"
            >
              {/* Main content area with optional console */}
              <ResizablePanel
                order={1}
                id="main"
                defaultSize={isOpenConsole ? 70 : 100}
                minSize={30}
              >
                <ResizablePanelGroup
                  autoSaveId="conditional2"
                  direction="vertical"
                  className="h-full"
                >
                  {/* Main content */}
                  <ResizablePanel id="content" order={1} defaultSize={100} minSize={30}>
                    <div className="flex h-full">
                      {flowId && (
                        <div className="flex w-64 shrink-0 flex-col overflow-hidden border-r bg-card">
                          <FlowNavigation />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">{children}</div>
                    </div>
                  </ResizablePanel>

                  {/* Console panel with status bar - uses PersistentLogPanel to maintain state */}
                  <PersistentLogPanel />
                </ResizablePanelGroup>
              </ResizablePanel>
            </ResizablePanelGroup>
          </div>
          <StatusBar />
        </div>
        <InspectorDrawer />
      </div>
    ),
    [isOpenConsole, flowId, hasOwnHeader, children]
  )

  return <ConfirmContextProvider>{layoutContent}</ConfirmContextProvider>
}
