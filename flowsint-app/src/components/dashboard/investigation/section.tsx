import { useId, type ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { formatDistanceToNow } from 'date-fns'
import { Plus, type LucideIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { LOGO } from './logo-path'

export const NewButton = ({ children = 'New', ...props }: React.ComponentProps<typeof Button>) => (
  <Button
    variant="outline"
    size="sm"
    className="h-7 gap-1.5 bg-card pr-2.5 pl-2 text-[13px] shadow-none"
    {...props}
  >
    <Plus className="size-3.5" />
    {children}
  </Button>
)

export function Section({
  title,
  count,
  action,
  children
}: {
  title: string
  count: number
  action?: ReactNode
  children: ReactNode
}) {
  return (
    <section>
      <header className="flex h-13 items-center gap-3 px-4.5 pt-2">
        <h2 className="text-sm font-medium">
          {title}
          {count > 0 && <span className="ml-2 font-normal text-muted-foreground">{count}</span>}
        </h2>
        {count > 0 && action}
      </header>
      {children}
    </section>
  )
}

export const CardGrid = ({ children }: { children: ReactNode }) => (
  <div className="grid grid-cols-[repeat(auto-fill,14.8rem)] gap-2 px-px pt-1">{children}</div>
)

export const LogoMark = () => (
  <span
    aria-hidden
    className="h-9.5 w-10 bg-muted-foreground opacity-55 [mask:url(/logo.svg)_center/contain_no-repeat]"
  />
)

const PAGE =
  'M13 .5H237.5L269.5 32.5V177Q269.5 189.5 256.5 189.5H13Q.5 189.5 .5 177V13Q.5 .5 13 .5Z'
const FOLD = 'M237.5 .5V23Q237.5 32.5 247.5 32.5H269.5Z'
const PILCROW =
  'M198.5 80H270V98.5H266V195H247.5V98.5H232.5V195H213.5V160.5H198.5A40.25 40.25 0 0 1 198.5 80Z'

// Shades are mixed from the theme tokens, so one drawing works in light and dark.
const tint = (percent: number) => `color-mix(in srgb, var(--foreground) ${percent}%, var(--card))`

export const CARD_CLASS =
  'block rounded-2xl border border-transparent p-4 transition-colors hover:border-border hover:bg-card'

/** The page with a folded corner: every item of the app that is not a folder. */
export function FoldedCard({
  title,
  subtitle,
  watermark
}: {
  title: string
  subtitle: string
  /** SVG drawn in the bottom right corner, clipped by the page */
  watermark: ReactNode
}) {
  const clip = useId()

  return (
    <div className="relative">
      <svg viewBox="0 0 270 190" className="block w-full" aria-hidden>
        <clipPath id={clip}>
          <path d={PAGE} />
        </clipPath>
        <path d={PAGE} fill={tint(12)} />
        <g clipPath={`url(#${clip})`} fill={tint(17)}>
          {watermark}
        </g>
        <path d={PAGE} fill="none" stroke={tint(23)} />
        <path d={FOLD} fill={tint(19)} stroke={tint(26)} />
      </svg>
      <div className="absolute inset-0 p-3">
        <h3 className="truncate pr-5 text-sm font-semibold">{title}</h3>
        <p className="mt-0.5 truncate text-[11px] text-muted-foreground">{subtitle}</p>
      </div>
    </div>
  )
}

/** A lucide icon as the watermark of a `FoldedCard`. */
export const IconWatermark = ({ icon: Icon }: { icon: LucideIcon }) => (
  <Icon x={137} y={74} size={140} strokeWidth={2.4} style={{ color: tint(17) }} />
)

export const CardsSkeleton = () => (
  <div className="-mx-4">
    <CardGrid>
      {Array.from({ length: 4 }, (_, i) => (
        <div key={i} className={CARD_CLASS}>
          <Skeleton className="aspect-[270/190] rounded-xl" />
        </div>
      ))}
    </CardGrid>
  </div>
)

export function ItemCard({
  investigationId,
  type,
  id,
  title,
  updatedAt
}: {
  investigationId: string
  type: 'graph' | 'analysis'
  id: string
  title: string
  updatedAt: string
}) {
  return (
    <Link
      to="/dashboard/investigations/$investigationId/$type/$id"
      params={{ investigationId, type, id }}
      className={CARD_CLASS}
    >
      <FoldedCard
        title={title}
        subtitle={`Edited ${formatDistanceToNow(new Date(updatedAt), { addSuffix: true })}`}
        watermark={
          type === 'graph' ? (
            <path d={LOGO} transform="translate(150 79) scale(0.8)" />
          ) : (
            <path d={PILCROW} />
          )
        }
      />
    </Link>
  )
}
