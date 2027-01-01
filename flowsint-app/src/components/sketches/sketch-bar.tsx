import { ICONS } from '@/lib/icons'
import { memo } from 'react'
import { Link, useParams } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { ChevronDown, ChevronLeft, Plus, Funnel } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { AvatarGroup } from '@/components/ui/avatar'
import { investigationService } from '@/api/investigation-service'
import { queryKeys } from '@/api/query-keys'
import { useLayoutStore } from '@/stores/layout-store'
import { useGraphControls } from '@/stores/graph-controls-store'
import { useGraphStore } from '@/stores/graph-store'
import { useGraphSettingsStore } from '@/stores/graph-settings-store'
import { usePermissions } from '@/hooks/use-can'
import { cn } from '@/lib/utils'
import type { Collaborator } from '@/types'
import { Command } from '../command'
import SketchSelector from '../layout/sketch-selector'
import { InvestigationMenu } from '../layout/top-navbar'
import NewInvestigation from '../investigations/new-investigation'
import { NetworkIcon } from '../icons/network'
import { PanelLeftIcon } from '../icons/panel-left'
import NewSketch from './new-sketch'
import { SaveStatusIndicator } from './save-status-indicator'
import { FLOAT_CLASS } from './float'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { ShortcutBadge } from '@/components/ui/shortcut-badge'

const VIEWS = [
  { value: 'graph', icon: NetworkIcon, label: 'Graph' },
  { value: 'table', icon: ICONS.nodes, label: 'Nodes' },
  { value: 'relationships', icon: ICONS.edges, label: 'Edges' },
  { value: 'map', icon: ICONS.map, label: 'Map' }
] as const

export const SketchBar = memo(() => {
  const { id: sketchId, investigationId } = useParams({ strict: false })
  const { canEdit } = usePermissions()
  const isOpenPanel = useLayoutStore((s) => s.isOpenPanel)
  const togglePanel = useLayoutStore((s) => s.togglePanel)
  const view = useGraphControls((s) => s.view)
  const setView = useGraphControls((s) => s.setView)
  const filters = useGraphStore((s) => s.filters)
  const toggleTypeFilter = useGraphStore((s) => s.toggleTypeFilter)
  const setOpenMainDialog = useGraphStore((s) => s.setOpenMainDialog)
  const setImportModalOpen = useGraphSettingsStore((s) => s.setImportModalOpen)

  const { data: collaborators = [] } = useQuery<Collaborator[]>({
    queryKey: queryKeys.investigations.collaborators(investigationId!),
    queryFn: () => investigationService.getCollaborators(investigationId!),
    enabled: !!investigationId
  })

  // the inspector drawer covers this corner: its own corner must not peek out behind it
  const isOpenAnalysis = useLayoutStore((s) => s.isOpenAnalysis)
  const isInspecting = useGraphStore((s) => !!s.getCurrentNode() || !!s.getCurrentEdge())

  const isFiltered = filters.types.some((t) => !t.checked)
  const ViewIcon = VIEWS.find((v) => v.value === view)?.icon ?? NetworkIcon
  return (
    <>
      <div
        role="toolbar"
        aria-label="Sketch"
        data-tour-id="navigation"
        className={cn(
          FLOAT_CLASS,
          'top-2 left-2 h-8 gap-0.5 px-1',
          // 24px buttons, 4px inside the 10px bar radius: concentric at 6px
          '[&_:is(a,button)]:h-6! [&_:is(a,button)]:rounded-lg! [&_.size-7]:w-6!'
        )}
      >
        {investigationId && (
          <Button asChild variant="ghost" size="icon" className="size-7" title="Back">
            <Link to="/dashboard/investigations/$investigationId" params={{ investigationId }}>
              <ChevronLeft className="size-4 opacity-50" strokeWidth={1.5} />
              <span className="sr-only">Back to investigation</span>
            </Link>
          </Button>
        )}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="size-7 aria-pressed:bg-foreground/10"
              onClick={togglePanel}
              aria-pressed={isOpenPanel}
            >
              <PanelLeftIcon className="size-5" />
              <span className="sr-only">Toggle entities</span>
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            Toggle entities
            <ShortcutBadge id="togglePanel" />
          </TooltipContent>
        </Tooltip>
        <div className="text-[13px] [&_button]:font-semibold [&_button>svg]:hidden">
          <SketchSelector />
        </div>
        <SaveStatusIndicator className="border-0 bg-transparent dark:bg-transparent" />
        {sketchId && <InvestigationMenu investigationId={investigationId} sketchId={sketchId} />}
        <Separator orientation="vertical" className="mx-1 h-4.5!" />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-7 gap-0.5 px-1.5" title="View">
              <ViewIcon className="size-4 opacity-70" />
              <ChevronDown className="size-3.5 opacity-50" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="min-w-40">
            <DropdownMenuRadioGroup value={view} onValueChange={(v) => setView(v as typeof view)}>
              {VIEWS.map(({ value, icon: Icon, label }) => (
                <DropdownMenuRadioItem key={value} value={value} className="px-2.5">
                  <Icon className="size-4 opacity-70" />
                  {label}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="size-7" title="Filters">
              <Funnel
                className={cn('size-4 opacity-70', isFiltered && 'fill-current opacity-100')}
                strokeWidth={1.5}
              />
              <span className="sr-only">Filters</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="max-h-[50vh] min-w-40 overflow-y-auto">
            {filters.types.length === 0 && (
              <DropdownMenuItem disabled>No filter to display.</DropdownMenuItem>
            )}
            {filters.types.map((filter) => (
              <DropdownMenuCheckboxItem
                key={filter.type}
                checked={filter.checked}
                onCheckedChange={() => toggleTypeFilter(filter)}
                onSelect={(e) => e.preventDefault()}
              >
                {filter.type}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        <Separator orientation="vertical" className="mx-1 h-4.5!" />
        {canEdit && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-7 gap-1 px-1.5 text-[13px] font-semibold">
                <Plus className="size-4 opacity-70" />
                Add
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="min-w-48">
              <DropdownMenuItem onSelect={() => setOpenMainDialog(true)}>
                Add entity
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => setImportModalOpen(true)}>
                Import entities
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <NewSketch>
                <DropdownMenuItem onSelect={(e) => e.preventDefault()}>New sketch</DropdownMenuItem>
              </NewSketch>
              <NewInvestigation noDropDown>
                <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                  New investigation
                </DropdownMenuItem>
              </NewInvestigation>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
        <Command trigger="icon" />
      </div>

      {collaborators.length > 0 && !isOpenAnalysis && !isInspecting && (
        <div
          className={cn(FLOAT_CLASS, 'top-2 right-2 h-9.5 px-1')}
          aria-label="Collaborators on this investigation"
        >
          <AvatarGroup users={collaborators.map((c) => c.user)} size="lg" max={5} />
        </div>
      )}
    </>
  )
})
