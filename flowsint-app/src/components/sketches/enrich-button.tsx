import type { ComponentProps } from 'react'
import { Button } from '@/components/ui/button'
import { ICONS } from '@/lib/icons'
import LaunchFlow from './launch-enricher'

export function EnrichButton(props: Omit<ComponentProps<typeof LaunchFlow>, 'children'>) {
  return (
    <LaunchFlow {...props}>
      <Button variant="primary" disabled={props.disabled} className="h-8 rounded-full">
        <ICONS.enricher /> Enrich
      </Button>
    </LaunchFlow>
  )
}
