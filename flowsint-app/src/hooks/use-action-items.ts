import { sketchService } from '@/api/sketch-service'
import { ActionItem } from '@/lib/action-items'
import { useQuery } from '@tanstack/react-query'

export const useActionItems = (flat = false) => {
  const { data: actionItems, isLoading } = useQuery<ActionItem[]>({
    queryKey: ['actionItems', flat],
    queryFn: () => sketchService.types(flat),
    // Only an invalidation makes it stale. Not refetchOnMount: false, which would also
    // ignore the invalidation sent while no consumer was mounted (custom type saved).
    staleTime: Infinity
  })
  return {
    actionItems,
    isLoading
  }
}
