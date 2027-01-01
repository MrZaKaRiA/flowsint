import { Sketch } from '@/types'
import NewSketch from '@/components/sketches/new-sketch'
import { EmptySketches } from '../empty-states'
import { CardGrid, ItemCard, NewButton, Section } from './section'

interface SketchesSectionProps {
  sketches: Sketch[]
  canCreate?: boolean
}

export function SketchesSection({ sketches, canCreate = false }: SketchesSectionProps) {
  return (
    <Section
      title="Sketches"
      count={sketches.length}
      action={
        canCreate &&
        sketches.length > 0 && (
          <NewSketch>
            <NewButton />
          </NewSketch>
        )
      }
    >
      {sketches.length === 0 ? (
        <EmptySketches canCreate={canCreate} />
      ) : (
        <CardGrid>
          {sketches.map((sketch) => (
            <ItemCard
              key={sketch.id}
              investigationId={sketch.investigation_id as string}
              type="graph"
              id={sketch.id}
              title={sketch.title}
              updatedAt={sketch.last_updated_at}
            />
          ))}
        </CardGrid>
      )}
    </Section>
  )
}
