import { Plus, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import NewInvestigation from '@/components/investigations/new-investigation'
import { Input } from '@/components/ui/input'

interface DashboardHeaderProps {
  search: string
  setSearch: (val: string) => void
  /** false while the empty state carries the only create button */
  showCreate: boolean
}

export function DashboardHeader({ search, setSearch, showCreate }: DashboardHeaderProps) {
  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Investigations</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage and track your OSINT investigations
          </p>
        </div>
        {showCreate && (
          <NewInvestigation noDropDown>
            <Button size="sm" className="gap-1.5">
              <Plus className="w-4 h-4" />
              New Investigation
            </Button>
          </NewInvestigation>
        )}
      </div>

      <div className="relative w-72">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          type="text"
          placeholder="Search investigations..."
          className="w-72 h-9 pl-9 pr-3 text-sm bg-muted/50 border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-ring placeholder:text-muted-foreground/60"
        />
      </div>
    </div>
  )
}
