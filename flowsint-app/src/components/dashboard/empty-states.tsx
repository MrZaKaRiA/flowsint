import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/shared/empty-state'
import NewSketch from '../sketches/new-sketch'
import NewAnalysis from '../analyses/new-analysis'
import NewInvestigation from '../investigations/new-investigation'
import { ICONS } from '@/lib/icons'
import { NewButton } from './investigation/section'

export function EmptyInvestigations() {
  return (
    <EmptyState
      icon={ICONS.dashboard}
      title="Start your first investigation"
      description="Group the sketches and analyses of a case, and share it with your team."
    >
      <NewInvestigation noDropDown>
        <Button size="sm" className="gap-1.5">
          <Plus className="size-4" />
          Create investigation
        </Button>
      </NewInvestigation>
    </EmptyState>
  )
}

export function NoMatchingInvestigations() {
  return (
    <EmptyState
      icon={ICONS.dashboard}
      title="No matching investigations"
      description="Try another name."
    />
  )
}

// boxed: two of these share the investigation page, one per section
const SECTION_CLASS = 'mx-4.5 mt-1 w-auto rounded-lg border border-dashed py-8'

export function EmptySketches({ canCreate = false }: { canCreate?: boolean }) {
  return (
    <EmptyState
      className={SECTION_CLASS}
      icon={ICONS.sketch}
      title="No sketches"
      description="Visualize relationships between entities, infrastructure, and actors."
    >
      {canCreate && (
        <NewSketch>
          <NewButton>Create sketch</NewButton>
        </NewSketch>
      )}
    </EmptyState>
  )
}

export function EmptyAnalyses({ canCreate = false }: { canCreate?: boolean }) {
  return (
    <EmptyState
      className={SECTION_CLASS}
      icon={ICONS.analysis}
      title="No analyses"
      description="Document findings, patterns, and conclusions from your investigation."
    >
      {canCreate && (
        <NewAnalysis>
          <NewButton>Write analysis</NewButton>
        </NewAnalysis>
      )}
    </EmptyState>
  )
}
