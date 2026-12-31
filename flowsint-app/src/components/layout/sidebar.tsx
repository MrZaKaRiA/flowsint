import { Link, useLocation } from '@tanstack/react-router'
import { memo } from 'react'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../ui/tooltip'
import { NavUser } from '../nav-user'
import { ModeToggle } from '../mode-toggle'
import InfoDialog from './info'
import { NAV_ITEMS } from './nav-items'

const ITEM_CLASS =
  'flex size-7.5 items-center justify-center rounded-md text-foreground/60 hover:bg-foreground/5 hover:text-foreground aria-[current=page]:bg-foreground/10 aria-[current=page]:text-foreground data-active:bg-foreground/10 data-active:text-foreground'

export const Sidebar = memo(() => {
  const onDashboard = useLocation({
    select: ({ pathname }) => /^\/dashboard(\/?$|\/investigations)/.test(pathname)
  })

  return (
    <TooltipProvider>
      <nav aria-label="Main" className="flex w-11 shrink-0 flex-col items-center pt-2.5 pb-1.5">
        <Link
          to="/dashboard"
          aria-label="Flowsint"
          activeOptions={{ exact: true }}
          className="mb-2 flex size-7.5 items-center justify-center"
        >
          <span className="h-5.25 w-5.5 bg-foreground [mask:url(/logo.svg)_center/contain_no-repeat]" />
        </Link>
        <div className="flex flex-col gap-1.5">
          {NAV_ITEMS.map(({ icon: Icon, label, href }) => {
            const isDashboard = href === '/dashboard/'
            return (
              <Tooltip key={href}>
                <TooltipTrigger asChild>
                  <Link
                    to={href}
                    aria-label={label}
                    className={ITEM_CLASS}
                    activeOptions={{ exact: isDashboard }}
                    data-active={(isDashboard && onDashboard) || undefined}
                  >
                    <Icon strokeWidth={1.5} className="size-4.5" />
                  </Link>
                </TooltipTrigger>
                <TooltipContent side="right">{label}</TooltipContent>
              </Tooltip>
            )
          })}
        </div>
        <div className="mt-auto flex flex-col items-center gap-1.5">
          <ModeToggle />
          <InfoDialog />
          <NavUser />
        </div>
      </nav>
    </TooltipProvider>
  )
})
