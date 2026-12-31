import { Skeleton } from '../ui/skeleton'

const LINES = ['w-full', 'w-full', 'w-full', 'w-2/3', 'w-full', 'w-full', 'w-1/2']

const AnalysisSkeleton = () => {
  return (
    <div className="flex h-full w-full flex-col bg-card">
      <div className="flex h-10 shrink-0 items-center justify-between border-b px-3">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-6 w-20" />
      </div>
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-3 p-6">
        <Skeleton className="mb-2 h-8 w-1/2" />
        {LINES.map((width, i) => (
          <Skeleton key={i} className={`h-4 ${width}`} />
        ))}
      </div>
    </div>
  )
}

export default AnalysisSkeleton
