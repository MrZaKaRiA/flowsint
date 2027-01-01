import { useState } from 'react'
import { DashboardHeader } from './dashboard-header'
// import { DashboardStats } from "./dashboard-stats"
import { InvestigationsList } from '../investigation/investigations-list'
// import { RecentActivity } from "./recent-activity"
import { queryKeys } from '@/api/query-keys'
import { useQuery } from '@tanstack/react-query'
import { investigationService } from '@/api/investigation-service'
import { InvestigationSkeleton } from '../investigation/investigation-skeleton'

export function DashboardPage() {
  const [search, setSearch] = useState<string>('')

  const {
    data: investigations = [],
    isLoading
    // error,
    // refetch
  } = useQuery({
    queryKey: queryKeys.investigations.dashboard,
    queryFn: investigationService.get
  })

  if (isLoading) {
    return <InvestigationSkeleton />
  }

  return (
    <main className="flex-1 h-full overflow-auto">
      <div className="max-w-7xl mx-auto px-8 py-8">
        <DashboardHeader
          search={search}
          setSearch={setSearch}
          showCreate={investigations.length > 0}
        />
        {/* <DashboardStats casesCount={casesCount} activeCasesCount={activeCasesCount} /> */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-3">
            <InvestigationsList search={search} investigations={investigations} />
          </div>
          {/* <div>
            <RecentActivity />
          </div> */}
        </div>
      </div>
    </main>
  )
}
