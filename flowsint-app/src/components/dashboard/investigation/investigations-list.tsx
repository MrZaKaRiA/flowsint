import { Link } from '@tanstack/react-router'
import { Investigation } from '@/types'
import { EmptyInvestigations, NoMatchingInvestigations } from '../empty-states'
import { Folder } from './folder'

export const FOLDER_GRID = 'grid grid-cols-[repeat(auto-fill,minmax(13rem,1fr))] gap-2'
export const FOLDER_CELL = 'rounded-2xl border border-transparent p-4'

interface InvestigationsListProps {
  investigations: Investigation[]
  search: string
}

export function InvestigationsList({ investigations, search }: InvestigationsListProps) {
  const matches = investigations.filter((inv) =>
    inv.name.toLowerCase().includes(search.toLowerCase())
  )

  if (investigations.length === 0) return <EmptyInvestigations />
  if (matches.length === 0) return <NoMatchingInvestigations />

  return (
    <div className={FOLDER_GRID}>
      {matches.map((inv) => (
        <Link
          key={inv.id}
          to="/dashboard/investigations/$investigationId"
          params={{ investigationId: inv.id }}
          className={`${FOLDER_CELL} group block transition-colors hover:border-border hover:bg-card`}
        >
          <Folder investigation={inv} />
        </Link>
      ))}
    </div>
  )
}
