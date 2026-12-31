import { Skeleton } from '@/components/ui/skeleton'
import { FOLDER_CELL, FOLDER_GRID } from './investigations-list'
import { CardGrid } from './section'

/** Dashboard: title, search and the folders. */
export function InvestigationSkeleton() {
  return (
    <div className="h-full w-full overflow-auto">
      <div className="mx-auto max-w-7xl px-8 py-8">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <Skeleton className="h-7 w-40" />
            <Skeleton className="h-4 w-72" />
          </div>
          <Skeleton className="h-7 w-36" />
        </div>
        <Skeleton className="mt-8 h-9 w-72" />
        <div className={`${FOLDER_GRID} mt-10`}>
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className={FOLDER_CELL}>
              <div className="relative aspect-[326/254]">
                <Skeleton className="absolute top-[10%] left-0 h-[12%] w-[38%]" />
                <Skeleton className="absolute inset-x-0 top-[19%] bottom-0 rounded-xl" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

/** One investigation: its header bar, title, sketches and analyses. */
export function CaseOverviewSkeleton() {
  return (
    <div className="flex h-full flex-col bg-canvas">
      <div className="flex h-10 shrink-0 items-center gap-6 border-b bg-card pr-2.5 pl-4.5">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-4 w-36" />
        <Skeleton className="ml-auto h-7 w-24 rounded-full" />
      </div>
      <div className="px-8 pt-4">
        <div className="px-4.5 pt-4 pb-3">
          <Skeleton className="h-8 w-56" />
        </div>
        {['Sketches', 'Analyses'].map((section) => (
          <div key={section}>
            <div className="flex h-13 items-center px-4.5 pt-2">
              <Skeleton className="h-4 w-20" />
            </div>
            <CardGrid>
              {Array.from({ length: 2 }, (_, i) => (
                <div key={i} className={FOLDER_CELL}>
                  <Skeleton className="aspect-[270/190] rounded-xl" />
                </div>
              ))}
            </CardGrid>
          </div>
        ))}
      </div>
    </div>
  )
}
