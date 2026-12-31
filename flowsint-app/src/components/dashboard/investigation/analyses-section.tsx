import { Analysis } from '@/types'
import NewAnalysis from '@/components/analyses/new-analysis'
import { EmptyAnalyses } from '../empty-states'
import { CardGrid, ItemCard, NewButton, Section } from './section'

interface AnalysesSectionProps {
  analyses: Analysis[]
  canCreate?: boolean
}

export function AnalysesSection({ analyses, canCreate = false }: AnalysesSectionProps) {
  return (
    <Section
      title="Analyses"
      count={analyses.length}
      action={
        canCreate &&
        analyses.length > 0 && (
          <NewAnalysis>
            <NewButton />
          </NewAnalysis>
        )
      }
    >
      {analyses.length === 0 ? (
        <EmptyAnalyses canCreate={canCreate} />
      ) : (
        <CardGrid>
          {analyses.map((analysis) => (
            <ItemCard
              key={analysis.id}
              investigationId={analysis.investigation_id as string}
              type="analysis"
              id={analysis.id}
              title={analysis.title}
              updatedAt={analysis.last_updated_at}
            />
          ))}
        </CardGrid>
      )}
    </Section>
  )
}
