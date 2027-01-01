import { ICONS } from '@/lib/icons'
import { Button } from '@/components/ui/button'
import { Terminal, Zap, ZapOff } from 'lucide-react'
import { useLayoutStore } from '@/stores/layout-store'
import { useGraphSettingsStore } from '@/stores/graph-settings-store'
import { useParams } from '@tanstack/react-router'
import { memo } from 'react'
import { formatShortcut, type ShortcutId } from '@/lib/shortcuts'
import { useQuery } from '@tanstack/react-query'
import { scanService } from '@/api/scan-service'
import { CONFIG } from '@/config'

const ITEM_CLASS =
  'h-6 gap-1.5 px-2 text-xs font-normal aria-pressed:bg-foreground/10 aria-pressed:text-foreground'

function Shortcut({ id }: { id: ShortcutId }) {
  return <span className="text-[.7rem] opacity-60">{formatShortcut(id)}</span>
}

export const StatusBar = memo(() => {
  const { id: sketch_id, type } = useParams({ strict: false })
  const isOpenConsole = useLayoutStore((s) => s.isOpenConsole)
  const toggleConsole = useLayoutStore((s) => s.toggleConsole)
  const isOpenAnalysis = useLayoutStore((s) => s.isOpenAnalysis)
  const toggleAnalysis = useLayoutStore((s) => s.toggleAnalysis)
  const isOpenChat = useLayoutStore((s) => s.isOpenChat)
  const toggleChat = useLayoutStore((s) => s.toggleChat)
  const hasAssistant = useGraphSettingsStore((s) => Boolean(s.settings?.general?.showFlow?.value))

  const { data: scans, isLoading } = useQuery({
    queryKey: ['scans', 'list'],
    queryFn: () => scanService.getSketchScans(sketch_id as string),
    enabled: !!sketch_id,
    refetchInterval: 2500
  })

  const pending =
    (Array.isArray(scans) && scans?.some((scan) => scan.status === 'PENDING')) || false

  return (
    <footer className="flex h-8 shrink-0 items-center gap-1 pr-2 text-muted-foreground">
      {sketch_id && (
        <>
          <Button
            variant="ghost"
            size="sm"
            className={ITEM_CLASS}
            onClick={toggleConsole}
            aria-pressed={isOpenConsole}
          >
            <Terminal className="size-3.5" strokeWidth={1.5} />
            Console <Shortcut id="toggleConsole" />
          </Button>
          {CONFIG.SCANS_LIST_FEATURE_FLAG && (
            <Button variant="ghost" size="sm" className={ITEM_CLASS} onClick={toggleConsole}>
              {pending ? (
                <Zap className="size-3.5 text-primary" strokeWidth={1.5} />
              ) : (
                <ZapOff className="size-3.5" strokeWidth={1.5} />
              )}
              Scans ({isLoading ? '-' : (scans?.length ?? 0)})
              {pending && <span className="size-2.5 animate-pulse rounded-full bg-primary" />}
            </Button>
          )}
        </>
      )}
      <div className="flex-1" />
      {type === 'graph' && (
        <Button
          variant="ghost"
          size="sm"
          className={ITEM_CLASS}
          onClick={toggleAnalysis}
          aria-pressed={isOpenAnalysis}
        >
          <ICONS.notes className="size-3.5" strokeWidth={1.5} />
          Notes <Shortcut id="toggleAnalysis" />
        </Button>
      )}
      {hasAssistant && (
        <Button
          variant="ghost"
          size="sm"
          className={ITEM_CLASS}
          onClick={toggleChat}
          aria-pressed={isOpenChat}
        >
          <ICONS.assistant className="size-3.5" strokeWidth={1.5} />
          Assistant
        </Button>
      )}
    </footer>
  )
})
