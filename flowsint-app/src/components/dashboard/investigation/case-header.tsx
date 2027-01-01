import { Link, useRouter } from '@tanstack/react-router'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { ChevronsUpDown, Ellipsis, Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { AvatarGroup } from '@/components/ui/avatar'
import { investigationService } from '@/api/investigation-service'
import { queryKeys } from '@/api/query-keys'
import { useConfirm } from '@/components/use-confirm-dialog'
import { usePermissions } from '@/hooks/use-can'
import { Command } from '@/components/command'
import InvestigationSelector from '@/components/layout/investigation-selector'
import { NAV_ITEMS } from '@/components/layout/nav-items'
import type { Collaborator, Investigation } from '@/types'
import { ShareDialog } from './share-dialog'

export function CaseHeader({ investigation }: { investigation: Investigation }) {
  const router = useRouter()
  const { canDelete, canManage } = usePermissions()
  const { confirm } = useConfirm()
  const queryClient = useQueryClient()

  const { data: collaborators = [] } = useQuery<Collaborator[]>({
    queryKey: queryKeys.investigations.collaborators(investigation.id),
    queryFn: () => investigationService.getCollaborators(investigation.id)
  })

  const handleDeleteInvestigation = async () => {
    const confirmed = await confirm({
      title: 'Delete Investigation',
      message: `Are you sure you want to delete "${investigation.name}"? This will also delete all sketches within it. This action cannot be undone.`
    })

    if (confirmed) {
      const deletePromise = () =>
        investigationService.delete(investigation.id).then(() => {
          queryClient.invalidateQueries({
            queryKey: queryKeys.investigations.list
          })
          queryClient.removeQueries({
            queryKey: queryKeys.investigations.detail(investigation.id)
          })
          queryClient.removeQueries({
            queryKey: queryKeys.investigations.sketches(investigation.id)
          })
          queryClient.removeQueries({
            queryKey: queryKeys.investigations.analyses(investigation.id)
          })
          queryClient.removeQueries({
            queryKey: queryKeys.investigations.flows(investigation.id)
          })
          router.navigate({ to: '/dashboard' })
        })

      toast.promise(deletePromise, {
        loading: 'Deleting investigation...',
        success: () => `Investigation "${investigation.name}" has been deleted`,
        error: 'Failed to delete investigation'
      })
    }
  }

  return (
    <header
      className="flex h-10 shrink-0 items-center gap-0.5 border-b bg-card pr-2.5 pl-4.5"
      data-tour-id="navigation"
    >
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-7 gap-2 px-0 text-sm font-medium">
            Investigations
            <ChevronsUpDown className="size-4 opacity-50" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="min-w-40">
          {NAV_ITEMS.map(({ icon: Icon, label, href }) => (
            <DropdownMenuItem key={href} asChild>
              <Link to={href}>
                <Icon /> {label}
              </Link>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      <span className="mx-3 text-base text-muted-foreground/45">/</span>
      <InvestigationSelector />

      <div className="flex-1" />

      <div className="mr-2 flex items-center" aria-label="Collaborators on this investigation">
        <AvatarGroup
          users={collaborators.map((c) => c.user)}
          size="md"
          max={5}
          cutLast={canManage}
        />
        {canManage && (
          <ShareDialog investigationId={investigation.id}>
            <button
              type="button"
              title="Invite"
              aria-label="Invite"
              className="-ml-1.5 flex size-7 items-center justify-center rounded-full border border-dashed text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <Plus className="size-3.5" />
            </button>
          </ShareDialog>
        )}
      </div>
      {canDelete && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="size-7 text-muted-foreground"
              title="Investigation settings"
            >
              <Ellipsis className="size-4" />
              <span className="sr-only">Investigation settings</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem onClick={handleDeleteInvestigation} variant="destructive">
              <Trash2 />
              Delete investigation
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
      <Command trigger="none" />
    </header>
  )
}
