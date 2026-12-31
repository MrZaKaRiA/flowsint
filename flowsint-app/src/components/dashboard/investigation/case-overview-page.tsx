import { CaseHeader } from './case-header'
import { SketchesSection } from './sketches-section'
import { AnalysesSection } from './analyses-section'
import { Investigation } from '@/types'
import { usePermissions } from '@/hooks/use-can'

type CaseOverviewPageProps = {
  investigation: Investigation
}
export function CaseOverviewPage({ investigation }: CaseOverviewPageProps) {
  const { canCreate } = usePermissions()

  return (
    <div className="flex h-full flex-col bg-canvas">
      <CaseHeader investigation={investigation} />
      <main className="min-h-0 flex-1 overflow-auto pb-8">
        <div className="px-8 pt-4">
          <div className="px-4.5 pt-4 pb-3">
            <h1 className="text-2xl font-semibold [overflow-wrap:anywhere]">
              {investigation.name}
            </h1>
            {investigation.description && (
              <p className="mt-1 max-w-prose text-sm text-muted-foreground">
                {investigation.description}
              </p>
            )}
          </div>
          <SketchesSection sketches={investigation.sketches} canCreate={canCreate} />
          <AnalysesSection analyses={investigation.analyses} canCreate={canCreate} />
        </div>
      </main>
    </div>
  )
}
