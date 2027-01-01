import { createFileRoute, Outlet, useParams } from '@tanstack/react-router'
import { CaseOverviewSkeleton } from '@/components/dashboard/investigation/investigation-skeleton'
import Loader from '@/components/loader'
import AnalysisSkeleton from '@/components/analyses/analysis-skeleton'
import { investigationService } from '@/api/investigation-service'

// this route also pends for its sketches and analyses, which are not the overview
function Pending() {
  const { type } = useParams({ strict: false })
  if (!type) return <CaseOverviewSkeleton />
  if (type === 'analysis') return <AnalysisSkeleton />
  return (
    <div className="flex h-full w-full items-center justify-center">
      <Loader />
    </div>
  )
}

export const Route = createFileRoute('/_auth/dashboard/investigations/$investigationId')({
  loader: async ({ params: { investigationId } }) => {
    const investigation = await investigationService.getById(investigationId)
    return { investigation }
  },
  component: () => <Outlet />,
  pendingComponent: Pending
})
