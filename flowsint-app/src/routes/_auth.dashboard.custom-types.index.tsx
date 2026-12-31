import {
  CardGrid,
  CardsSkeleton,
  CARD_CLASS,
  FoldedCard,
  IconWatermark
} from '@/components/dashboard/investigation/section'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { ICONS } from '@/lib/icons'
import { EmptyState } from '@/components/shared/empty-state'
import { createFileRoute, Link } from '@tanstack/react-router'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { PlusIcon, Ellipsis } from 'lucide-react'
import { useNavigate } from '@tanstack/react-router'
import { customTypeService, CustomType } from '@/api/custom-type-service'
import ErrorState from '@/components/shared/error-state'
import { toast } from 'sonner'
import { useConfirm } from '@/components/use-confirm-dialog'
import { PageLayout } from '@/components/layout/page-layout'

export const Route = createFileRoute('/_auth/dashboard/custom-types/')({
  component: CustomTypesPage
})

function CustomTypesPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { confirm } = useConfirm()
  const {
    data: customTypes,
    isLoading,
    error,
    refetch
  } = useQuery<CustomType[]>({
    queryKey: ['custom-types'],
    queryFn: () => customTypeService.list()
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => customTypeService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['custom-types'] })
      queryClient.invalidateQueries({ queryKey: ['actionItems'] })
      toast.success('Custom type deleted successfully')
    },
    onError: (error: Error) => {
      toast.error(`Failed to delete custom type: ${error.message}`)
    }
  })

  const confirmDelete = (customType: CustomType) => {
    deleteMutation.mutate(customType.id)
  }
  const handleDelete = async (customType: CustomType) => {
    if (
      await confirm({
        title: 'Are you sure you want to delete this custom type ?',
        message: 'this action is irreversible.'
      })
    )
      confirmDelete(customType)
  }

  return (
    <PageLayout
      title="Custom types"
      description="Create and manage your custom data types."
      isLoading={isLoading}
      loadingComponent={<CardsSkeleton />}
      error={error}
      errorComponent={
        <ErrorState
          title="Couldn't load custom types"
          description="Something went wrong while fetching data. Please try again."
          error={error}
          onRetry={() => refetch()}
        />
      }
      actions={
        !!customTypes?.length && (
          <Button
            size="sm"
            // @ts-expect-error 'new' is a $typeId param value handled by that route, not a route path itself
            onClick={() => navigate({ to: '/dashboard/custom-types/new' })}
          >
            <PlusIcon className="w-4 h-4 mr-2" />
            New custom type
          </Button>
        )
      }
    >
      {!customTypes?.length ? (
        <EmptyState
          icon={ICONS.customType}
          title="No custom types yet"
          description="Define your own data structures for flows and investigations."
        >
          <Button
            size="sm"
            onClick={() =>
              navigate({
                // @ts-expect-error 'new' is a $typeId param value handled by that route, not a route path itself
                to: '/dashboard/custom-types/new'
              })
            }
          >
            <PlusIcon className="size-4" />
            Create your first custom type
          </Button>
        </EmptyState>
      ) : (
        <CustomTypesList types={customTypes} onDelete={handleDelete} />
      )}
    </PageLayout>
  )
}

const summaryOf = ({ schema, status }: CustomType) => {
  const fields = Object.keys(schema?.properties ?? {}).length
  const count = `${fields} ${fields === 1 ? 'field' : 'fields'}`
  return status === 'published' ? count : `${count} · ${status}`
}

function CustomTypesList({
  types,
  onDelete
}: {
  types: CustomType[]
  onDelete: (type: CustomType) => void
}) {
  return (
    <div className="-mx-4">
      <CardGrid>
        {types.map((customType) => (
          <div key={customType.id} className="group relative">
            <Link
              to="/dashboard/custom-types/$typeId"
              params={{ typeId: customType.id }}
              className={CARD_CLASS}
            >
              <FoldedCard
                title={customType.name}
                subtitle={summaryOf(customType)}
                watermark={<IconWatermark icon={ICONS.customType} />}
              />
            </Link>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute bottom-6 left-6 size-6 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 data-[state=open]:opacity-100"
                  aria-label={`Actions for ${customType.name}`}
                >
                  <Ellipsis className="size-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                <DropdownMenuItem variant="destructive" onSelect={() => onDelete(customType)}>
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ))}
      </CardGrid>
    </div>
  )
}
