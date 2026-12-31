import { useId } from 'react'
import type { LucideIcon } from 'lucide-react'
import { AvatarGroup } from '@/components/ui/avatar'
import { ICONS } from '@/lib/icons'
import type { Investigation } from '@/types'

// only the slanted tab of the back shows above the cover
const BACK =
  'M1 17Q1 1 17 1H116Q124 1 131 5L170 24H309Q325 24 325 40V212Q325 228 309 228H17Q1 228 1 212Z'
const FRONT =
  'M1 44C1 31 8 24 21 24H305C318 24 325 31 325 44V208C325 221 318 228 305 228H21C8 228 1 221 1 208Z'

/** Where each sheet sticks out of the folder: x, y, rotation. */
const SHEETS = [
  [30, 12, -4],
  [152, 14, 8],
  [196, 34, 3]
]

// Shades are mixed from the theme tokens, so one drawing works in light and dark.
const tint = (percent: number) => `color-mix(in srgb, var(--foreground) ${percent}%, var(--card))`

const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

export function Folder({ investigation }: { investigation: Investigation }) {
  const id = useId()
  const sheets: LucideIcon[] = [
    ...investigation.sketches.map(() => ICONS.sketch),
    ...investigation.analyses.map(() => ICONS.analysis)
  ].slice(0, SHEETS.length)

  const gradient = (name: string, from: number, to: number) => (
    <linearGradient id={id + name} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" style={{ stopColor: tint(from) }} />
      <stop offset="1" style={{ stopColor: tint(to) }} />
    </linearGradient>
  )
  const fill = (name: string) => `url(#${id + name})`

  return (
    <div className="relative">
      <svg viewBox="0 -24 326 254" className="block w-full" aria-hidden>
        <defs>
          {gradient('back', 9, 3)}
          {gradient('front', 15, 10)}
          {gradient('edge', 26, 17)}
        </defs>
        {/* on hover the back rises and the sheets come out, over the parent `group` */}
        <path
          d={BACK}
          fill={fill('back')}
          stroke={fill('edge')}
          className="transition-[translate] duration-200 group-hover:-translate-y-[22px]"
        />
        {sheets.map((Icon, i) => {
          const [x, y, angle] = SHEETS[i]
          return (
            <g
              key={i}
              className="translate-y-[42px] transition-[translate] duration-200 group-hover:-translate-y-[14px]"
            >
              <g transform={`translate(${x} ${y}) rotate(${angle} 60 50)`}>
                <rect width="124" height="120" rx="14" fill="#f4f4f5" stroke="#d4d4d8" />
                <Icon x={50} y={8} width={22} height={22} color="#a1a1aa" strokeWidth={1.5} />
              </g>
            </g>
          )
        })}
        <path
          d={FRONT}
          fill={fill('front')}
          stroke={fill('edge')}
          className="drop-shadow-[0_-1px_2px_rgb(0_0_0/0.06)] dark:drop-shadow-[0_-2px_5px_rgb(0_0_0/0.2)]"
        />
      </svg>
      <div className="absolute inset-x-0 top-[19%] bottom-0 flex flex-col p-3 text-left">
        <Cover investigation={investigation} />
      </div>
    </div>
  )
}

function Cover({ investigation }: { investigation: Investigation }) {
  // an API older than `collaborators` only sends the owner
  const members = investigation.collaborators?.length
    ? investigation.collaborators
    : investigation.owner
      ? [investigation.owner]
      : []

  return (
    <>
      <h3 className="truncate text-sm font-semibold text-foreground">{investigation.name}</h3>
      <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-muted-foreground">
        {investigation.description}
      </p>
      <div className="mt-auto flex items-center justify-between text-[11px] text-muted-foreground">
        <span className="whitespace-nowrap">
          {count(investigation.sketches.length, 'sketch', 'sketches')} ·{' '}
          {count(investigation.analyses.length, 'analysis', 'analyses')}
        </span>
        {/* three circles at most, or the counts wrap */}
        <AvatarGroup users={members} max={members.length > 3 ? 2 : 3} />
      </div>
    </>
  )
}
