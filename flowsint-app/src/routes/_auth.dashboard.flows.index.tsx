import { EmptyState } from '@/components/shared/empty-state'
import { ICONS } from '@/lib/icons'
import { createFileRoute, Link } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { PlusIcon } from 'lucide-react'
import {
  CardGrid,
  CardsSkeleton,
  CARD_CLASS,
  FoldedCard,
  IconWatermark
} from '@/components/dashboard/investigation/section'
import NewFlow from '@/components/flows/new-flow'
import { flowService } from '@/api/flow-service'
import ErrorState from '@/components/shared/error-state'
import { PageLayout } from '@/components/layout/page-layout'
import type { Flow } from '@/types/flow'

// the input type node is where the flow starts, not a step
const stepsOf = (flow: Flow) => {
  const steps = flow.flow_schema?.nodes?.filter((node) => node.data.type !== 'type').length ?? 0
  return `${steps} ${steps === 1 ? 'step' : 'steps'}`
}

export const Route = createFileRoute('/_auth/dashboard/flows/')({
  component: FlowPage
})

function FlowPage() {
  const {
    data: flows,
    isLoading,
    error,
    refetch
  } = useQuery<Flow[]>({
    queryKey: ['flow'],
    queryFn: () => flowService.get()
  })

  return (
    <PageLayout
      title="Flows"
      description="Create and manage your flow flows."
      isLoading={isLoading}
      loadingComponent={<CardsSkeleton />}
      error={error}
      errorComponent={
        <ErrorState
          title="Couldn't load flows"
          description="Something went wrong while fetching data. Please try again."
          error={error}
          onRetry={() => refetch()}
        />
      }
      actions={
        !!flows?.length && (
          <NewFlow>
            <Button size="sm" data-tour-id="create-flow">
              <PlusIcon className="w-4 h-4 mr-2" />
              New flow
            </Button>
          </NewFlow>
        )
      }
    >
      <div style={{ containerType: 'inline-size' }}>
        {!flows?.length ? (
          <EmptyState
            icon={ICONS.flow}
            title="No flow yet"
            description="Chain enrichers into a flow to process your data in one run."
          >
            <NewFlow>
              <Button size="sm">
                <PlusIcon className="size-4" />
                Create your first flow
              </Button>
            </NewFlow>
          </EmptyState>
        ) : (
          <div className="-mx-4" data-tour-id="flow-list">
            <CardGrid>
              {flows.map((flow) => (
                <Link
                  key={flow.id}
                  to="/dashboard/flows/$flowId"
                  params={{ flowId: flow.id }}
                  className={CARD_CLASS}
                >
                  <FoldedCard
                    title={flow.name || '(Unnamed flow)'}
                    subtitle={stepsOf(flow)}
                    watermark={<IconWatermark icon={ICONS.flow} />}
                  />
                </Link>
              ))}
            </CardGrid>
          </div>
        )}
      </div>
    </PageLayout>
  )
}
