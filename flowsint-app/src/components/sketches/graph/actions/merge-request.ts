import type { GraphNode } from '@/types'

export function mergeRequest(
  selected: Pick<GraphNode, 'id'>[],
  preview: Pick<GraphNode, 'id' | 'nodeLabel' | 'nodeType'>
) {
  return {
    oldNodes: selected.map((node) => node.id),
    newNode: {
      id: preview.id,
      data: { label: preview.nodeLabel, type: preview.nodeType }
    }
  }
}

export function mergeErrorMessage(error: unknown) {
  if (error instanceof Error) {
    switch (error.message) {
      case 'Forbidden':
        return 'You do not have permission to merge entities in this sketch.'
      case 'Sketch not found':
        return 'Sketch not found. Reopen the sketch and try again.'
    }
  }
  return 'Could not merge entities. Refresh the sketch to check its current state.'
}

export function mergePriority<T extends Pick<GraphNode, 'id'>>(
  nodes: T[],
  id?: string
): T | undefined {
  return nodes.find((node) => node.id === id) ?? nodes[0]
}
