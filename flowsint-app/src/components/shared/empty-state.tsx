import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

/**
 * The one empty state of the app: same spacing on every page.
 * A view that owns the whole canvas adds `h-full justify-center`.
 */
export function EmptyState({
  icon: Icon,
  title,
  description,
  children,
  className
}: {
  /** The icon of the page, from `ICONS` */
  icon: LucideIcon
  title: string
  description: string
  /** The action, if the user is allowed one */
  children?: ReactNode
  className?: string
}) {
  return (
    <div className={cn('flex w-full flex-col items-center px-6 py-16 text-center', className)}>
      <Icon className="size-8 text-muted-foreground/60" strokeWidth={1.5} />
      <h3 className="mt-3 text-sm font-medium">{title}</h3>
      <p className="mt-1 max-w-96 text-[13px] text-muted-foreground">{description}</p>
      {children && <div className="mt-4 flex items-center gap-2">{children}</div>}
    </div>
  )
}
